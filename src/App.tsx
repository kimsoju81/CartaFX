import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  BookOpen,
  Calendar,
  CandlestickChart,
  ChevronDown,
  ChevronRight,
  KeyRound,
  List,
  PanelRightClose,
  PanelRightOpen,
  Settings,
  SlidersHorizontal,
  Sun,
  Wifi,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import {
  ApiConfig,
  CalendarEvent,
  CalendarImpact,
  Candle,
  ConnectionState,
  CoreIndicatorSettings,
  DrawingObject,
  DrawingToolType,
  Language,
  MarketQuote,
  SignalInvalidationCode,
  SignalOutcomeHistoryByTf,
  SignalOutcomeRecord,
  SignalSelectionConfig,
  SignalTradingMode,
  Timeframe,
  TrackedSignalState,
  WatchlistSymbolId,
} from './types/market';
import { getTranslations } from './i18n/translations';
import {
  TIMEFRAMES,
  WATCHLIST_ITEMS,
  fetchHistoricalKlines,
  fetchServerStatus,
  fetchWatchlistSnapshot,
  getSymbolMeta,
  subscribeLiveMarketStream,
  subscribeWatchlistStream,
  ServerEnvStatus,
} from './services/marketFeed';
import {
  fetchEconomicCalendar,
  formatCountdownLabel,
  getHighImpactMarkersForSymbol,
  getImpactRank,
  getPreNewsChartMarkers,
} from './services/calendarFeed';
import { DEFAULT_CORE_INDICATOR_SETTINGS } from './indicators/core';
import {
  CORE_SIGNAL_OPTIONS,
  DEFAULT_SIGNAL_SELECTION,
  SCB_SIGNAL_OPTIONS,
  appendSignalOutcomeFifo,
  doesDirectionQualifyForMode,
  evaluateConfluenceSignals,
  evaluateNewsGuard,
  evaluateSignalGuardCheck,
  formatElapsedDuration,
  getLossCooldownDurationMs,
  getSignalValidityDurationMs,
  getTimeframeDurationMs,
} from './indicators/signals/confluenceEngine';
import {
  CustomIndicatorPlugin,
  CustomIndicatorRegistry,
} from './indicators/custom/CustomIndicatorRegistry';
import { TradingChart } from './components/chart/TradingChart';
import { TimeframeSelectorModal } from './components/chart/TimeframeSelectorModal';
import {
  SPREAD_OPTIONS_PIPS,
  SpreadSelectorModal,
} from './components/chart/SpreadSelectorModal';
import { DrawingToolbar } from './components/chart/drawings/DrawingToolbar';
import { WatchlistPanel } from './components/watchlist/WatchlistPanel';
import { PairSelectorModal } from './components/watchlist/PairSelectorModal';
import { EconomicCalendarPanel } from './components/calendar/EconomicCalendarPanel';
import { SignalEnginePanel } from './components/signals/SignalEnginePanel';
import {
  SignalSimulatorModal,
  SimulatedPosition,
  STARTING_BALANCE_USD,
  computeSimulatedPnl,
  formatSignedSimPips,
  formatSignedSimUsd,
} from './components/signals/SignalSimulatorModal';
import { BukuScbPanel } from './components/book/BukuScbPanel';
import { IndicatorsModal } from './components/indicators/IndicatorsModal';
import { SettingsModal } from './components/settings/SettingsModal';
import {
  DEFAULT_DEVICE_ALERT_PREFS,
  DeviceAlertPrefs,
  DeviceNotificationPermissionState,
  getDeviceNotificationPermission,
  initAndroidNotificationChannels,
  playDingSound,
  registerNotificationServiceWorker,
  requestDeviceNotificationPermission,
  sendDeviceNotification,
  unlockAlertAudio,
} from './services/deviceAlerts';
import {
  parseLaunchAction,
  registerBackgroundSync,
  registerPeriodicSync,
} from './services/pwaManager';
import { PWAInstallButton } from './components/pwa/PWAInstallButton';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { OfflineAlertDialog } from './components/pwa/OfflineAlertDialog';

const STORAGE_LANG_KEY = 'cartafx_lang_v1';
const STORAGE_API_KEY = 'cartafx_api_config_v1';
const STORAGE_CORE_IND_KEY = 'cartafx_core_indicators_v1';
const STORAGE_LAYOUT_KEY = 'cartafx_layout_v1';
const STORAGE_SIGNAL_SELECTION_KEY = 'cartafx_signal_selection_v1';
const STORAGE_SIGNAL_OUTCOMES_KEY = 'cartafx_signal_outcomes_v1';
const STORAGE_LOSS_COOLDOWNS_KEY = 'cartafx_loss_cooldowns_v1';
const STORAGE_TRADING_MODE_KEY = 'cartafx_trading_mode_v1';
const STORAGE_DEVICE_ALERTS_KEY = 'cartafx_device_alerts_v1';
const STORAGE_SPREAD_KEY = 'cartafx_spread_v1';
const STORAGE_SIM_POSITION_KEY = 'cartafx_sim_position_v1';

function readSimPositionStorage(): SimulatedPosition | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_SIM_POSITION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SimulatedPosition> | null;
    if (!parsed || typeof parsed !== 'object' || parsed.isOpen !== true) return null;
    if (!parsed.pair || !WATCHLIST_ITEMS.some((item) => item.id === parsed.pair)) return null;
    if (parsed.direction !== 'BUY' && parsed.direction !== 'SELL') return null;
    if (typeof parsed.entryPrice !== 'number' || !Number.isFinite(parsed.entryPrice)) return null;
    if (typeof parsed.openedAtMs !== 'number' || !Number.isFinite(parsed.openedAtMs)) return null;
    if (typeof parsed.leverage !== 'number' || !Number.isFinite(parsed.leverage)) return null;
    const spread =
      typeof parsed.spread === 'number' && Number.isFinite(parsed.spread) && parsed.spread >= 0
        ? parsed.spread
        : 0;
    const balance =
      typeof parsed.balance === 'number' && Number.isFinite(parsed.balance) && parsed.balance > 0
        ? parsed.balance
        : STARTING_BALANCE_USD;
    return {
      pair: parsed.pair,
      direction: parsed.direction,
      entryPrice: parsed.entryPrice,
      openedAtMs: parsed.openedAtMs,
      leverage: parsed.leverage,
      spread,
      balance,
      isOpen: true,
    };
  } catch {
    return null;
  }
}

function readLossCooldownsStorage(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_LOSS_COOLDOWNS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const now = Date.now();
    const cleaned: Record<string, number> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'number' && Number.isFinite(value) && value > now) {
        cleaned[key] = value;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

function readSignalOutcomesStorage(): SignalOutcomeHistoryByTf {
  try {
    const raw = window.localStorage.getItem(STORAGE_SIGNAL_OUTCOMES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: SignalOutcomeHistoryByTf = {};
    for (const [tf, list] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(list)) {
        result[tf] = list.filter(
          (item): item is SignalOutcomeRecord =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as SignalOutcomeRecord).id === 'string' &&
            ((item as SignalOutcomeRecord).result === 'PROFIT' ||
              (item as SignalOutcomeRecord).result === 'LOSS')
        );
      }
    }
    return result;
  } catch {
    return {};
  }
}

const DEFAULT_API_CONFIG: ApiConfig = {
  marketProvider: 'auto',
  twelvedataKey: '',
  polygonKey: '',
  calendarProvider: 'public',
  finnhubKey: '',
  customCalendarUrl: '',
  customCalendarKey: '',
  preNewsLeadMinutes: 15,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function readCoreIndicatorsStorage(): CoreIndicatorSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_CORE_IND_KEY);
    if (!raw) return DEFAULT_CORE_INDICATOR_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<CoreIndicatorSettings>;
    const merged: CoreIndicatorSettings = { ...DEFAULT_CORE_INDICATOR_SETTINGS };
    (Object.keys(DEFAULT_CORE_INDICATOR_SETTINGS) as Array<keyof CoreIndicatorSettings>).forEach(
      (k) => {
        if (parsed[k] && typeof parsed[k] === 'object') {
          (merged as unknown as Record<string, unknown>)[k] = {
            ...DEFAULT_CORE_INDICATOR_SETTINGS[k],
            ...parsed[k],
          };
        }
      }
    );
    // Migrate untouched disabled legacy MACD (12, 26, 9) default to new SCB default (5, 13, 2)
    if (
      parsed.macd &&
      !parsed.macd.enabled &&
      parsed.macd.fastPeriod === 12 &&
      parsed.macd.slowPeriod === 26 &&
      parsed.macd.signalPeriod === 9
    ) {
      merged.macd = { ...DEFAULT_CORE_INDICATOR_SETTINGS.macd };
    }
    return merged;
  } catch {
    return DEFAULT_CORE_INDICATOR_SETTINGS;
  }
}

const VALID_CORE_SIGNAL_IDS = new Set(CORE_SIGNAL_OPTIONS.map((o) => o.id));
const VALID_SCB_SIGNAL_IDS = new Set(SCB_SIGNAL_OPTIONS.map((o) => o.id));

function readSignalSelectionStorage(): SignalSelectionConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_SIGNAL_SELECTION_KEY);
    if (!raw) return DEFAULT_SIGNAL_SELECTION;
    const parsed = JSON.parse(raw) as Partial<SignalSelectionConfig>;
    const core = Array.isArray(parsed.core)
      ? parsed.core.filter((id) => VALID_CORE_SIGNAL_IDS.has(id)).slice(0, 5)
      : DEFAULT_SIGNAL_SELECTION.core;
    const scb = Array.isArray(parsed.scb)
      ? parsed.scb.filter((id) => VALID_SCB_SIGNAL_IDS.has(id)).slice(0, 3)
      : DEFAULT_SIGNAL_SELECTION.scb;
    return {
      core: core.length > 0 ? core : DEFAULT_SIGNAL_SELECTION.core,
      scb: scb.length > 0 ? scb : DEFAULT_SIGNAL_SELECTION.scb,
    };
  } catch {
    return DEFAULT_SIGNAL_SELECTION;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'en' ? 'en' : 'ms';
    } catch {
      return 'ms';
    }
  });

  const [symbol, setSymbol] = useState<WatchlistSymbolId>(() => {
    const layout = readStorage(STORAGE_LAYOUT_KEY, {
      symbol: 'BTCUSDT' as WatchlistSymbolId,
      timeframe: '15m' as Timeframe,
      showCalendarDesktop: true,
    });
    return WATCHLIST_ITEMS.some((i) => i.id === layout.symbol) ? layout.symbol : 'BTCUSDT';
  });

  const [timeframe, setTimeframe] = useState<Timeframe>(() => {
    const layout = readStorage(STORAGE_LAYOUT_KEY, {
      symbol: 'BTCUSDT' as WatchlistSymbolId,
      timeframe: '15m' as Timeframe,
      showCalendarDesktop: true,
    });
    return TIMEFRAMES.includes(layout.timeframe) ? layout.timeframe : '15m';
  });

  const [showCalendarDesktop, setShowCalendarDesktop] = useState<boolean>(() => {
    const layout = readStorage(STORAGE_LAYOUT_KEY, {
      symbol: 'BTCUSDT' as WatchlistSymbolId,
      timeframe: '15m' as Timeframe,
      showCalendarDesktop: true,
    });
    return layout.showCalendarDesktop;
  });

  const [mobileTab, setMobileTab] = useState<'chart' | 'watchlist' | 'calendar' | 'signals' | 'book'>(
    'chart'
  );
  const [centerView, setCenterView] = useState<'chart' | 'signals' | 'book'>('chart');
  const [signalSelection, setSignalSelection] = useState<SignalSelectionConfig>(() =>
    readSignalSelectionStorage()
  );

  const [apiConfig, setApiConfig] = useState<ApiConfig>(() =>
    readStorage(STORAGE_API_KEY, DEFAULT_API_CONFIG)
  );
  const [serverStatus, setServerStatus] = useState<ServerEnvStatus>({
    envKeys: { twelvedata: false, polygon: false, finnhub: false, customCalendar: false },
  });

  const [candles, setCandles] = useState<Candle[]>([]);
  const [feedMeta, setFeedMeta] = useState<{
    provider: string;
    streamSymbol: string;
    isProxy: boolean;
  }>({ provider: 'public', streamSymbol: 'BTCUSDT', isProxy: false });
  const [connectionState, setConnectionState] = useState<ConnectionState>('CONNECTING');
  const [feedError, setFeedError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [quotes, setQuotes] = useState<Record<string, MarketQuote>>({});

  // Drawings persisted per symbol + timeframe
  const drawingStorageKey = `cartafx_drawings_${symbol}_${timeframe}`;
  const [drawings, setDrawings] = useState<DrawingObject[]>([]);
  const [activeTool, setActiveTool] = useState<DrawingToolType>('select');
  const [selectedDrawingId, setSelectedDrawingId] = useState<string | null>(null);

  // Indicators
  const [coreIndicators, setCoreIndicators] = useState<CoreIndicatorSettings>(() =>
    readCoreIndicatorsStorage()
  );
  const [customPlugins, setCustomPlugins] = useState<CustomIndicatorPlugin[]>(() =>
    CustomIndicatorRegistry.getAll()
  );

  // Economic Calendar & Pre-News Alert Monitor
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [calendarLoading, setCalendarLoading] = useState<boolean>(true);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [alertPopoverOpen, setAlertPopoverOpen] = useState<boolean>(false);
  const [highlightedEventId, setHighlightedEventId] = useState<string | null>(null);
  const alertAnchorRef = useRef<HTMLDivElement | null>(null);

  // Global active signal lifecycle (persists across all tabs so blinking nav stays accurate)
  const [candlesContextKey, setCandlesContextKey] = useState<string>('');
  const [trackedSignal, setTrackedSignal] = useState<TrackedSignalState | null>(null);
  const trackedSignalRef = useRef<TrackedSignalState | null>(null);
  const [signalOutcomes, setSignalOutcomes] = useState<SignalOutcomeHistoryByTf>(() =>
    readSignalOutcomesStorage()
  );
  const signalOutcomesRef = useRef<SignalOutcomeHistoryByTf>(signalOutcomes);
  const [lossCooldowns, setLossCooldowns] = useState<Record<string, number>>(() =>
    readLossCooldownsStorage()
  );
  const lossCooldownsRef = useRef<Record<string, number>>(lossCooldowns);
  const [tradingMode, setTradingMode] = useState<SignalTradingMode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_TRADING_MODE_KEY);
      if (saved === 'scalper' || saved === 'risky' || saved === 'intraday') {
        return saved;
      }
      return 'scalper';
    } catch {
      return 'scalper';
    }
  });
  const prevTradingModeRef = useRef<SignalTradingMode>(tradingMode);
  const blockedCandleTimeRef = useRef<number | null>(null);
  const lastObservedClosedCandleTimeRef = useRef<number | null>(null);
  const initialEvalCandleKeyRef = useRef<string>('');
  const prevSignalContextRef = useRef<string>('');
  const recordedSignalIdsRef = useRef<Set<string>>(new Set());

  // Modals
  const [indicatorsOpen, setIndicatorsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pairSelectorOpen, setPairSelectorOpen] = useState(false);
  const [timeframeSelectorOpen, setTimeframeSelectorOpen] = useState(false);
  const [spreadSelectorOpen, setSpreadSelectorOpen] = useState(false);
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [simPosition, setSimPosition] = useState<SimulatedPosition | null>(() =>
    readSimPositionStorage()
  );
  const [simPairLivePrice, setSimPairLivePrice] = useState<number | null>(null);
  const [spreadPips, setSpreadPips] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_SPREAD_KEY);
      if (saved === null) return 0;
      const parsed = Number(saved);
      return Number.isFinite(parsed) && SPREAD_OPTIONS_PIPS.some((v) => Math.abs(v - parsed) < 1e-9)
        ? parsed
        : 0;
    } catch {
      return 0;
    }
  });

  const handleChangeSimPosition = useCallback((next: SimulatedPosition | null) => {
    setSimPosition(next);
    try {
      if (next && next.isOpen) {
        window.localStorage.setItem(STORAGE_SIM_POSITION_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(STORAGE_SIM_POSITION_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  // Always-On Display, Single "Ding" Bell & AndroidNotifier Device Notifications
  const [deviceAlertPrefs, setDeviceAlertPrefs] = useState<DeviceAlertPrefs>(() =>
    readStorage<DeviceAlertPrefs>(STORAGE_DEVICE_ALERTS_KEY, DEFAULT_DEVICE_ALERT_PREFS)
  );
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [notifPermission, setNotifPermission] = useState<DeviceNotificationPermissionState>(() =>
    getDeviceNotificationPermission()
  );
  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);
  const alertedSignalIdsRef = useRef<Set<string>>(new Set());
  const closedNotifiedSignalIdsRef = useRef<Set<string>>(new Set());
  const alertedCalendarIdsRef = useRef<Set<string>>(new Set());

  const t = getTranslations(lang);
  const meta = getSymbolMeta(symbol);

  // Persist user preferences & layout
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage errors cleanly
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_LAYOUT_KEY,
        JSON.stringify({ symbol, timeframe, showCalendarDesktop })
      );
    } catch {
      // Ignore storage errors cleanly
    }
  }, [symbol, timeframe, showCalendarDesktop]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SPREAD_KEY, String(spreadPips));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [spreadPips]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_TRADING_MODE_KEY, tradingMode);
    } catch {
      // Ignore quota errors cleanly
    }
  }, [tradingMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CORE_IND_KEY, JSON.stringify(coreIndicators));
    } catch {
      // Ignore storage errors cleanly
    }
  }, [coreIndicators]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SIGNAL_SELECTION_KEY, JSON.stringify(signalSelection));
    } catch {
      // Ignore storage errors cleanly
    }
  }, [signalSelection]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SIGNAL_OUTCOMES_KEY, JSON.stringify(signalOutcomes));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [signalOutcomes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_DEVICE_ALERTS_KEY, JSON.stringify(deviceAlertPrefs));
    } catch {
      // Ignore storage errors cleanly
    }
  }, [deviceAlertPrefs]);

  // Fade out branded splash screen after initial React mount (zero blocking wait offline)
  useEffect(() => {
    const splash = document.getElementById('scb-splash');
    if (!splash) return;
    splash.classList.add('opacity-0', 'pointer-events-none');
    const timer = window.setTimeout(() => {
      splash.remove();
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);

  // Handle PWA launch params (shortcuts, protocol_handlers, share_target, note_taking, widgets)
  useEffect(() => {
    const action = parseLaunchAction();
    if (!action.tab) return;
    setMobileTab(action.tab);
    if (action.tab === 'chart' || action.tab === 'signals' || action.tab === 'book') {
      setCenterView(action.tab);
    } else if (action.tab === 'calendar') {
      setShowCalendarDesktop(true);
    }
  }, []);

  // Register AndroidNotifier NotificationChannels + unified offline SW + Sync APIs + Audio unlock
  useEffect(() => {
    initAndroidNotificationChannels(lang);
    void registerNotificationServiceWorker().then(() => {
      void registerBackgroundSync();
      void registerPeriodicSync();
    });
    setNotifPermission(getDeviceNotificationPermission());

    const handleFirstGesture = () => {
      unlockAlertAudio();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [lang]);

  // Always-On Display (Screen Wake Lock API with automatic visibilitychange re-acquire)
  useEffect(() => {
    let cancelled = false;

    const releaseWakeLock = async () => {
      const sentinel = wakeLockSentinelRef.current;
      wakeLockSentinelRef.current = null;
      if (sentinel) {
        try {
          await sentinel.release();
        } catch {
          // Ignore release errors
        }
      }
      if (!cancelled) setWakeLockActive(false);
    };

    const requestWakeLock = async () => {
      if (
        cancelled ||
        !deviceAlertPrefs.alwaysOnDisplay ||
        typeof navigator === 'undefined' ||
        !('wakeLock' in navigator) ||
        document.visibilityState !== 'visible'
      ) {
        return;
      }
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release().catch(() => {});
          return;
        }
        wakeLockSentinelRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener('release', () => {
          if (wakeLockSentinelRef.current === sentinel) {
            wakeLockSentinelRef.current = null;
            if (!cancelled) setWakeLockActive(false);
          }
        });
      } catch {
        if (!cancelled) setWakeLockActive(false);
      }
    };

    if (deviceAlertPrefs.alwaysOnDisplay) {
      void requestWakeLock();
    } else {
      void releaseWakeLock();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && deviceAlertPrefs.alwaysOnDisplay) {
        void requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void releaseWakeLock();
    };
  }, [deviceAlertPrefs.alwaysOnDisplay]);

  const handleRequestNotifPermission = useCallback(async () => {
    unlockAlertAudio();
    const next = await requestDeviceNotificationPermission(lang);
    setNotifPermission(next);
  }, [lang]);

  const handleResetTimeframeOutcomes = useCallback((tf: string) => {
    const prev = signalOutcomesRef.current;
    if (prev[tf]?.length) {
      const next = { ...prev };
      delete next[tf];
      signalOutcomesRef.current = next;
      try {
        window.localStorage.setItem(STORAGE_SIGNAL_OUTCOMES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      setSignalOutcomes(next);
    }

    // Clear any active post-LOSS cooldown for this timeframe so UI never shows cooldown with 0 LOSS
    const prevCooldowns = lossCooldownsRef.current;
    const tfSuffix = `|${tf}`;
    let cooldownChanged = false;
    const nextCooldowns: Record<string, number> = {};
    for (const [k, v] of Object.entries(prevCooldowns)) {
      if (k.endsWith(tfSuffix)) {
        cooldownChanged = true;
      } else {
        nextCooldowns[k] = v;
      }
    }
    if (cooldownChanged) {
      lossCooldownsRef.current = nextCooldowns;
      setLossCooldowns(nextCooldowns);
      try {
        window.localStorage.setItem(STORAGE_LOSS_COOLDOWNS_KEY, JSON.stringify(nextCooldowns));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, []);

  // Load drawings for active symbol + timeframe
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(drawingStorageKey);
      setDrawings(raw ? (JSON.parse(raw) as DrawingObject[]) : []);
    } catch {
      setDrawings([]);
    }
    setSelectedDrawingId(null);
    setActiveTool('select');
  }, [drawingStorageKey]);

  const handleDrawingsChange = useCallback(
    (next: DrawingObject[]) => {
      setDrawings(next);
      try {
        window.localStorage.setItem(drawingStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage errors cleanly
      }
    },
    [drawingStorageKey]
  );

  // Check server .env capabilities once
  useEffect(() => {
    fetchServerStatus().then(setServerStatus).catch(() => {});
  }, []);

  // Watchlist snapshot + live WebSocket ticker updates
  useEffect(() => {
    let active = true;
    fetchWatchlistSnapshot()
      .then((q) => {
        if (active) setQuotes((prev) => ({ ...prev, ...q }));
      })
      .catch(() => {});

    const unsub = subscribeWatchlistStream((sym, data) => {
      if (!active) return;
      setQuotes((prev) => {
        const existing = prev[sym];
        return {
          ...prev,
          [sym]: {
            symbol: sym,
            price: data.price,
            bid: existing?.bid ?? data.price,
            ask: existing?.ask ?? data.price,
            changePct: data.changePct ?? existing?.changePct ?? null,
            source: existing?.source || (sym === 'BTCUSDT' ? 'Spot Stream' : 'Proxy Stream'),
            isLiveStream: true,
          },
        };
      });
    });

    const interval = setInterval(() => {
      fetchWatchlistSnapshot()
        .then((q) => {
          if (active) setQuotes((prev) => ({ ...prev, ...q }));
        })
        .catch(() => {});
    }, 15_000);

    return () => {
      active = false;
      unsub();
      clearInterval(interval);
    };
  }, []);

  // Background live price feed specifically for an open simulated trade when browsing another pair
  const activeSimPair = simPosition?.isOpen ? simPosition.pair : null;
  useEffect(() => {
    if (!activeSimPair || activeSimPair === symbol) {
      setSimPairLivePrice(null);
      return;
    }

    let disposed = false;
    let cleanupStream: (() => void) | null = null;

    fetchHistoricalKlines(activeSimPair, '1m', apiConfig, 5)
      .then((res) => {
        if (disposed || res.errorCode || res.candles.length === 0) return;
        const last = res.candles[res.candles.length - 1];
        if (last && Number.isFinite(last.close)) {
          setSimPairLivePrice(last.close);
        }
        cleanupStream = subscribeLiveMarketStream(
          activeSimPair,
          '1m',
          res.provider,
          res.streamSymbol,
          apiConfig,
          last,
          {
            onStatusChange: () => {},
            onCandleUpdate: (updated) => {
              if (!disposed && Number.isFinite(updated.close)) {
                setSimPairLivePrice(updated.close);
              }
            },
            onQuoteTick: (q) => {
              if (!disposed && q.price !== null && Number.isFinite(q.price)) {
                setSimPairLivePrice(q.price);
              }
            },
          }
        );
      })
      .catch(() => {});

    return () => {
      disposed = true;
      if (cleanupStream) cleanupStream();
    };
  }, [activeSimPair, symbol, apiConfig]);

  // Fetch historical candles & connect live WebSocket stream (NO MOCK DATA EVER)
  useEffect(() => {
    let disposed = false;
    let cleanupStream: (() => void) | null = null;

    setConnectionState('CONNECTING');
    setFeedError(null);
    setCandlesContextKey('');

    fetchHistoricalKlines(symbol, timeframe, apiConfig, 300)
      .then((res) => {
        if (disposed) return;

        if (res.errorCode === 'API_KEY_REQUIRED') {
          setCandles([]);
          setCandlesContextKey('');
          setConnectionState('API_KEY_REQUIRED');
          setFeedError(res.errorMessage || t.noDataApiRequired);
          return;
        }

        if (res.errorCode || res.candles.length === 0) {
          setCandles([]);
          setCandlesContextKey('');
          setConnectionState('DISCONNECTED');
          setFeedError(res.errorMessage || t.noDataDisconnected);
          return;
        }

        setCandles(res.candles);
        setCandlesContextKey(`${symbol}|${timeframe}`);
        setFeedMeta({
          provider: res.provider,
          streamSymbol: res.streamSymbol,
          isProxy: res.isProxy,
        });

        const lastCandle = res.candles[res.candles.length - 1];
        cleanupStream = subscribeLiveMarketStream(
          symbol,
          timeframe,
          res.provider,
          res.streamSymbol,
          apiConfig,
          lastCandle,
          {
            onStatusChange: (status) => {
              if (!disposed) setConnectionState(status);
            },
            onCandleUpdate: (updated) => {
              if (disposed) return;
              setCandles((prev) => {
                if (!prev.length) return [updated];
                const last = prev[prev.length - 1];
                if (updated.time === last.time) {
                  const copy = prev.slice();
                  copy[copy.length - 1] = updated;
                  return copy;
                }
                if (updated.time > last.time) {
                  return [...prev, updated];
                }
                return prev;
              });
            },
            onQuoteTick: (tick) => {
              if (disposed) return;
              setQuotes((prev) => {
                const ex = prev[tick.symbol];
                return {
                  ...prev,
                  [tick.symbol]: {
                    symbol: tick.symbol,
                    price: tick.price,
                    bid: tick.bid ?? tick.price,
                    ask: tick.ask ?? tick.price,
                    changePct: ex?.changePct ?? null,
                    source: ex?.source || res.provider,
                    isLiveStream: true,
                  },
                };
              });
            },
          }
        );
      })
      .catch((err) => {
        if (disposed) return;
        setCandles([]);
        setConnectionState('DISCONNECTED');
        setFeedError(err instanceof Error ? err.message : t.noDataDisconnected);
      });

    return () => {
      disposed = true;
      if (cleanupStream) cleanupStream();
    };
  }, [symbol, timeframe, apiConfig, reloadNonce]);

  // Fetch Economic Calendar
  const loadCalendar = useCallback(() => {
    setCalendarLoading(true);
    setCalendarError(null);
    fetchEconomicCalendar(apiConfig)
      .then((res) => {
        if (res.errorCode) {
          setCalendarEvents([]);
          setCalendarError(res.errorMessage || 'Calendar API Error');
        } else {
          setCalendarEvents(res.events);
        }
      })
      .catch((err) => {
        setCalendarEvents([]);
        setCalendarError(err instanceof Error ? err.message : 'Calendar Network Error');
      })
      .finally(() => setCalendarLoading(false));
  }, [apiConfig]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  // Real-time 1-second clock for Pre-News alert countdown
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Close Pre-News popover on outside click
  useEffect(() => {
    if (!alertPopoverOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (alertAnchorRef.current && !alertAnchorRef.current.contains(e.target as Node)) {
        setAlertPopoverOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [alertPopoverOpen]);

  const leadMinutes = Math.max(1, apiConfig.preNewsLeadMinutes ?? 15);

  const activePreNewsAlerts = useMemo(() => {
    const leadMs = leadMinutes * 60_000;
    const postMs = 5 * 60_000;
    return calendarEvents
      .filter((ev) => {
        const diff = ev.time - nowMs;
        return diff <= leadMs && diff >= -postMs;
      })
      .sort((a, b) => {
        const rDiff = getImpactRank(a.impact) - getImpactRank(b.impact);
        if (rDiff !== 0) return rDiff;
        const aUp = a.time > nowMs ? 0 : 1;
        const bUp = b.time > nowMs ? 0 : 1;
        if (aUp !== bUp) return aUp - bUp;
        return a.time - b.time;
      });
  }, [calendarEvents, nowMs, leadMinutes]);

  const primaryPreNews = activePreNewsAlerts[0] || null;

  useEffect(() => {
    if (!primaryPreNews && alertPopoverOpen) {
      setAlertPopoverOpen(false);
    }
  }, [primaryPreNews, alertPopoverOpen]);

  const newsMarkers = useMemo(
    () => getHighImpactMarkersForSymbol(calendarEvents, symbol, candles),
    [calendarEvents, symbol, candles]
  );

  const preNewsChartMarkers = useMemo(
    () => getPreNewsChartMarkers(calendarEvents, symbol, nowMs, leadMinutes),
    [calendarEvents, symbol, nowMs, leadMinutes]
  );

  const activeNewsGuard = useMemo(
    () => evaluateNewsGuard(calendarEvents, symbol, nowMs),
    [calendarEvents, symbol, nowMs]
  );

  const currentFeedKey = `${symbol}|${timeframe}`;
  const hasFreshCandles = candles.length > 0 && candlesContextKey === currentFeedKey;
  const selectionKey = useMemo(
    () => `${signalSelection.core.slice().sort().join(',')}|${signalSelection.scb.slice().sort().join(',')}`,
    [signalSelection]
  );
  const signalContextKey = `${currentFeedKey}|${selectionKey}`;

  // Confirmed CLOSED candles exclude the currently forming live bar to avoid intrabar fakeouts/wicks
  const closedCandles = useMemo(
    () => (hasFreshCandles && candles.length >= 2 ? candles.slice(0, -1) : []),
    [hasFreshCandles, candles]
  );

  // Used strictly to evaluate and trigger NEW signals at candle close (and render stable votes)
  const confluenceResult = useMemo(
    () =>
      evaluateConfluenceSignals({
        candles: closedCandles,
        symbol,
        settings: coreIndicators,
        selection: signalSelection,
        calendarEvents,
        spreadPips,
        tradingMode,
        nowMs,
      }),
    [closedCandles, symbol, coreIndicators, signalSelection, calendarEvents, spreadPips, tradingMode, nowMs]
  );

  // Strict lifecycle engine: candle-close entry + >=80% confluence + 1.5x R:R + 75% validity
  // + synchronous LOSS recording + persistent per-pair/timeframe LOSS cooldown
  useEffect(() => {
    const updateTrackedSignal = (next: TrackedSignalState | null) => {
      trackedSignalRef.current = next;
      setTrackedSignal(next);
    };

    const startCooldown = (feedKey: string, expiresAtMs: number) => {
      const now = Date.now();
      const next: Record<string, number> = {};
      for (const [k, v] of Object.entries(lossCooldownsRef.current)) {
        if (v > now) next[k] = v;
      }
      next[feedKey] = expiresAtMs;
      lossCooldownsRef.current = next;
      setLossCooldowns(next);
      try {
        window.localStorage.setItem(STORAGE_LOSS_COOLDOWNS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
    };

    /**
     * Unified atomic outcome resolver (single source of truth).
     * Strictly enforces:
     * 1. Check hasRecordedOutcome (and dedup ID set) -> return immediately if already recorded.
     * 2. Set hasRecordedOutcome = true.
     * 3. Push record into rolling FIFO history & persist synchronously to localStorage.
     * 4. Immediately call setSignalOutcomes(nextHistory) so the %PL table re-renders on the same frame.
     * 5. ONLY if outcome === 'LOSS', start the post-LOSS cooldown timer.
     * 6. Clear the active signal back to NEUTRAL / MENUNGGU ISYARAT BARU.
     */
    const resolveActiveSignal = (
      prevSignal: TrackedSignalState,
      outcome: 'PROFIT' | 'LOSS',
      reasonMs: string,
      reasonEn: string,
      invalidationCode: SignalInvalidationCode,
      exitPrice: number,
      candleTimeToBlock: number
    ): boolean => {
      if (!prevSignal.direction) return false;
      const sigId =
        prevSignal.signalId || `${symbol}_${timeframe}_${prevSignal.signalTimestamp ?? nowMs}`;

      // 1. Strict double-count guard
      if (prevSignal.hasRecordedOutcome || recordedSignalIdsRef.current.has(sigId)) {
        return false;
      }

      // 2. Mark recorded immediately
      prevSignal.hasRecordedOutcome = true;
      recordedSignalIdsRef.current.add(sigId);

      // 3. Synchronously append FIFO record & write to localStorage
      const record: SignalOutcomeRecord = {
        id: sigId,
        pair: symbol,
        timeframe,
        direction: prevSignal.direction,
        entry: prevSignal.entryPrice ?? exitPrice,
        tp: prevSignal.tpPrice ?? exitPrice,
        sl: prevSignal.slPrice ?? exitPrice,
        result: outcome,
        reason: reasonMs,
        timestamp: nowMs,
      };
      const nextHistory = appendSignalOutcomeFifo(signalOutcomesRef.current, record);
      signalOutcomesRef.current = nextHistory;
      try {
        window.localStorage.setItem(STORAGE_SIGNAL_OUTCOMES_KEY, JSON.stringify(nextHistory));
      } catch {
        // Ignore storage quota errors
      }

      // 4. Immediately update React state from the updated FIFO history
      setSignalOutcomes(nextHistory);
      console.info('[CartaFX Isyarat]', reasonMs, {
        id: sigId,
        pair: symbol,
        timeframe,
        direction: prevSignal.direction,
        result: outcome,
        reason: reasonMs,
        code: invalidationCode,
      });

      // 5. ONLY if outcome === 'LOSS' (after LOSS was just incremented above), start cooldown
      if (outcome === 'LOSS') {
        const cooldownMs = getLossCooldownDurationMs(timeframe);
        startCooldown(currentFeedKey, nowMs + cooldownMs);
      }

      // 6. Clear active signal back to NEUTRAL / MENUNGGU ISYARAT BARU while locking last closed summary
      const resolvedPipSize = getSymbolMeta(symbol).pipSize;
      const closedPips =
        prevSignal.entryPrice !== null && resolvedPipSize > 0
          ? prevSignal.direction === 'BUY'
            ? (exitPrice - prevSignal.entryPrice) / resolvedPipSize
            : (prevSignal.entryPrice - exitPrice) / resolvedPipSize
          : null;
      const closedReasonTagMs =
        invalidationCode === 'TP_HIT'
          ? 'TP'
          : invalidationCode === 'SL_BREACH'
          ? 'SL'
          : invalidationCode === 'MIN_5_PROFIT' ||
            invalidationCode === 'MIN_5_LOSS' ||
            invalidationCode === 'EXPIRED'
          ? 'Tamat 75%'
          : 'Guard';
      const closedReasonTagEn =
        invalidationCode === 'TP_HIT'
          ? 'TP'
          : invalidationCode === 'SL_BREACH'
          ? 'SL'
          : invalidationCode === 'MIN_5_PROFIT' ||
            invalidationCode === 'MIN_5_LOSS' ||
            invalidationCode === 'EXPIRED'
          ? '75% Exp'
          : 'Guard';

      blockedCandleTimeRef.current = candleTimeToBlock;
      updateTrackedSignal({
        ...prevSignal,
        status: outcome === 'LOSS' ? 'INVALIDATED' : 'EXPIRED',
        direction: null,
        entryDirection: prevSignal.entryDirection ?? prevSignal.direction,
        tpPrice: null,
        slPrice: null,
        tpPips: null,
        slPips: null,
        isLateChasing: false,
        progressToTpPct: outcome === 'PROFIT' ? 100 : 0,
        invalidationCode,
        invalidationReasonMs: reasonMs,
        invalidationReasonEn: reasonEn,
        closedOutcome: outcome,
        closedPrice: exitPrice,
        closedPips,
        closedReasonTagMs,
        closedReasonTagEn,
        closedAt: nowMs,
        hasRecordedOutcome: true,
        updatedAt: nowMs,
      });

      return true;
    };

    // Switching symbol, timeframe, or selection clears the displayed active signal
    // (NOT counted as LOSS), while preserving persisted post-LOSS cooldown timers!
    if (prevSignalContextRef.current !== signalContextKey) {
      prevSignalContextRef.current = signalContextKey;
      prevTradingModeRef.current = tradingMode;
      blockedCandleTimeRef.current = null;
      lastObservedClosedCandleTimeRef.current = null;
      initialEvalCandleKeyRef.current = '';
      updateTrackedSignal(null);
      return;
    }

    // Switching Trading Mode immediately re-evaluates any active signal against the new threshold;
    // if agreement count no longer meets the new threshold, revert cleanly to NEUTRAL (NOT counted as LOSS).
    if (prevTradingModeRef.current !== tradingMode) {
      prevTradingModeRef.current = tradingMode;
      initialEvalCandleKeyRef.current = '';
      const activePrev = trackedSignalRef.current;
      if (activePrev && activePrev.status === 'ACTIVE' && activePrev.direction) {
        const stillQualifies =
          confluenceResult.isValidSelection &&
          doesDirectionQualifyForMode(
            activePrev.direction,
            confluenceResult.buyCount,
            confluenceResult.sellCount,
            tradingMode,
            confluenceResult.coreBuyCount,
            confluenceResult.coreSellCount
          );
        if (!stillQualifies) {
          updateTrackedSignal(null);
          return;
        }
      }
    }

    if (!hasFreshCandles || candles.length < 2) {
      return;
    }

    const lastCandle = candles[candles.length - 1];
    const closedCandle = candles[candles.length - 2];
    if (!lastCandle || !closedCandle) return;

    // Detect strictly when a candle finishes closing
    let isFreshCandleClose = false;
    if (lastObservedClosedCandleTimeRef.current === null) {
      // Initial baseline on mount / pair switch: wait for the next candle close before triggering
      lastObservedClosedCandleTimeRef.current = closedCandle.time;
    } else if (closedCandle.time > lastObservedClosedCandleTimeRef.current) {
      lastObservedClosedCandleTimeRef.current = closedCandle.time;
      isFreshCandleClose = true;
    }

    const pipSize = getSymbolMeta(symbol).pipSize;
    const halfSpread = spreadPips > 0 ? (spreadPips * pipSize) / 2 : 0;
    const liveBid = lastCandle.close - halfSpread;
    const liveAsk = lastCandle.close + halfSpread;
    const atrPrice =
      confluenceResult.atrPips !== null && Number.isFinite(confluenceResult.atrPips)
        ? confluenceResult.atrPips * pipSize
        : null;
    const validityDurationMs = getSignalValidityDurationMs(timeframe);
    const prev = trackedSignalRef.current;

    // Case 1: Active signal -> check TP, SL, 75% expiry, Early Invalidation Guard, & Min ±5 pip
    if (prev && prev.status === 'ACTIVE' && prev.direction && prev.expiresAt !== null) {
      // Strict broker spread accounting: BUY closes at Bid (liveBid); SELL closes at Ask (liveAsk).
      const exitPrice = prev.direction === 'BUY' ? liveBid : liveAsk;
      const elapsedSec = Math.max(0, Math.round((nowMs - (prev.signalTimestamp ?? nowMs)) / 1000));
      const elapsedLabel = formatElapsedDuration(elapsedSec);

      // 1a. Continuous live TP hit check (BUY: liveBid >= tpPrice; SELL: liveAsk <= tpPrice)
      if (prev.tpPrice !== null) {
        const tpHit = prev.direction === 'BUY' ? liveBid >= prev.tpPrice : liveAsk <= prev.tpPrice;
        if (tpHit) {
          resolveActiveSignal(
            prev,
            'PROFIT',
            `PROFIT: Cadangan TP terkena selepas ${elapsedLabel}`,
            `PROFIT: Target TP hit after ${elapsedLabel}`,
            'TP_HIT',
            exitPrice,
            lastCandle.time
          );
          return;
        }
      }

      // 1b. Continuous live SL hit check (BUY: liveBid <= slPrice; SELL: liveAsk >= slPrice)
      // Checked directly BEFORE Min ±5 pip so legitimate SL breaches ALWAYS resolve as LOSS.
      if (prev.slPrice !== null) {
        const slHit = prev.direction === 'BUY' ? liveBid <= prev.slPrice : liveAsk >= prev.slPrice;
        if (slHit) {
          resolveActiveSignal(
            prev,
            'LOSS',
            `LOSS: Cadangan SL terkena selepas ${elapsedLabel}`,
            `LOSS: Stop Loss hit after ${elapsedLabel}`,
            'SL_BREACH',
            exitPrice,
            lastCandle.time
          );
          return;
        }
      }

      // 1c. Strict 75% expiry: evaluate final floating P/L (±5 pip rule) ONLY when the timer reaches 00:00
      if (nowMs >= prev.expiresAt) {
        const expireBlockCandle = prev.candleTime ?? lastCandle.time;
        if (prev.entryPrice !== null && pipSize > 0) {
          const EXPIRY_THRESHOLD_PIPS = 5;
          const floatingPips =
            prev.direction === 'BUY'
              ? (liveBid - prev.entryPrice) / pipSize
              : (prev.entryPrice - liveAsk) / pipSize;

          if (floatingPips >= EXPIRY_THRESHOLD_PIPS) {
            resolveActiveSignal(
              prev,
              'PROFIT',
              `PROFIT: Tamat tempoh (untung ≥ +5 pip · +${floatingPips.toFixed(1)} pip)`,
              `PROFIT: Expired (floating ≥ +5 pips · +${floatingPips.toFixed(1)} pips)`,
              'MIN_5_PROFIT',
              exitPrice,
              expireBlockCandle
            );
            return;
          }

          if (floatingPips <= -EXPIRY_THRESHOLD_PIPS) {
            resolveActiveSignal(
              prev,
              'LOSS',
              `LOSS: Tamat tempoh (rugi ≤ -5 pip · ${floatingPips.toFixed(1)} pip)`,
              `LOSS: Expired (floating ≤ -5 pips · ${floatingPips.toFixed(1)} pips)`,
              'MIN_5_LOSS',
              exitPrice,
              expireBlockCandle
            );
            return;
          }
        }

        // Floating P/L strictly between -4.9 and +4.9 pips -> clear as neutral/expired (no Profit/Loss, no cooldown)
        const neutralClosedPips =
          prev.entryPrice !== null && pipSize > 0
            ? prev.direction === 'BUY'
              ? (liveBid - prev.entryPrice) / pipSize
              : (prev.entryPrice - liveAsk) / pipSize
            : null;
        blockedCandleTimeRef.current = expireBlockCandle;
        updateTrackedSignal({
          ...prev,
          status: 'EXPIRED',
          direction: null,
          entryDirection: prev.entryDirection ?? prev.direction,
          tpPrice: null,
          slPrice: null,
          tpPips: null,
          slPips: null,
          isLateChasing: false,
          progressToTpPct: 0,
          invalidationCode: 'EXPIRED',
          invalidationReasonMs: 'Tamat tempoh (75% rangka masa selesai) — Menunggu isyarat baru',
          invalidationReasonEn: 'Expired (75% timeframe elapsed) — Waiting for new signal',
          closedOutcome: 'NEUTRAL',
          closedPrice: exitPrice,
          closedPips: neutralClosedPips,
          closedReasonTagMs: 'Tamat 75%',
          closedReasonTagEn: '75% Exp',
          closedAt: nowMs,
          updatedAt: nowMs,
        });
        return;
      }

      // 1d. Early invalidation guard (abnormal opposite ATR spike live; confluence drop on candle close)
      const guard = evaluateSignalGuardCheck({
        direction: prev.direction,
        entryPrice: prev.entryPrice ?? exitPrice,
        tpPrice: prev.tpPrice ?? exitPrice,
        slPrice: prev.slPrice ?? exitPrice,
        livePrice: exitPrice,
        confluenceResult,
        currentCandle: lastCandle,
        atrPrice,
        tradingMode,
        checkConfluence: isFreshCandleClose,
      });

      if (guard.invalidated) {
        resolveActiveSignal(
          prev,
          'LOSS',
          `LOSS: Dibatalkan selepas ${elapsedLabel} — ${guard.shortReasonMs ?? 'Isyarat dibatalkan'}`,
          `LOSS: Cancelled after ${elapsedLabel} — ${guard.shortReasonEn ?? 'Signal cancelled'}`,
          guard.code ?? 'CONFLUENCE_DROP',
          exitPrice,
          lastCandle.time
        );
        return;
      }

      if (
        prev.isLateChasing !== guard.isLateChasing ||
        prev.progressToTpPct !== guard.progressToTpPct
      ) {
        updateTrackedSignal({
          ...prev,
          isLateChasing: guard.isLateChasing,
          progressToTpPct: guard.progressToTpPct,
          updatedAt: nowMs,
        });
      }
      return;
    }

    // Case 2: No active signal -> evaluate & trigger at fresh candle close, OR once on initial load /
    // Trading Mode switch if the latest confirmed closed candle is still within its first 50% window.
    const tfMs = getTimeframeDurationMs(timeframe);
    const candleStartMs = lastCandle.time * 1000;
    const elapsedInCandleMs = nowMs - candleStartMs;
    const evalKey = `${signalContextKey}|${tradingMode}|${closedCandle.time}`;
    const isFreshInitialWindow =
      initialEvalCandleKeyRef.current !== evalKey &&
      blockedCandleTimeRef.current !== closedCandle.time &&
      elapsedInCandleMs >= -5_000 &&
      elapsedInCandleMs < tfMs * 0.5;

    if (initialEvalCandleKeyRef.current !== evalKey) {
      initialEvalCandleKeyRef.current = evalKey;
    }

    if (!isFreshCandleClose && !isFreshInitialWindow) {
      return;
    }

    const cooldownExpiresAt = lossCooldownsRef.current[currentFeedKey] ?? 0;
    if (nowMs < cooldownExpiresAt) {
      return;
    }

    const hasActionableDirection =
      confluenceResult.isValidSelection &&
      (confluenceResult.direction === 'BUY' || confluenceResult.direction === 'SELL') &&
      confluenceResult.entryPrice !== null &&
      confluenceResult.tpPrice !== null &&
      confluenceResult.slPrice !== null &&
      confluenceResult.tpPips !== null &&
      confluenceResult.slPips !== null;

    if (!hasActionableDirection) {
      return;
    }

    if (blockedCandleTimeRef.current === closedCandle.time) {
      return;
    }

    blockedCandleTimeRef.current = null;
    const triggeredAt =
      isFreshCandleClose || elapsedInCandleMs < 0 ? nowMs : candleStartMs;
    const expiresAt = triggeredAt + validityDurationMs;
    if (nowMs >= expiresAt) {
      return;
    }

    const signalId = `${symbol}_${timeframe}_${closedCandle.time}_${triggeredAt}`;
    updateTrackedSignal({
      signalId,
      status: 'ACTIVE',
      direction: confluenceResult.direction as 'BUY' | 'SELL',
      entryDirection: confluenceResult.direction as 'BUY' | 'SELL',
      entryPrice: confluenceResult.entryPrice,
      tpPrice: confluenceResult.tpPrice,
      slPrice: confluenceResult.slPrice,
      tpPips: confluenceResult.tpPips,
      slPips: confluenceResult.slPips,
      signalTimestamp: triggeredAt,
      expiresAt,
      durationMs: validityDurationMs,
      candleTime: closedCandle.time,
      isLateChasing: false,
      progressToTpPct: 0,
      invalidationCode: null,
      invalidationReasonMs: null,
      invalidationReasonEn: null,
      closedOutcome: null,
      closedPrice: null,
      closedPips: null,
      closedReasonTagMs: null,
      closedReasonTagEn: null,
      closedAt: null,
      hasRecordedOutcome: false,
      updatedAt: nowMs,
    });
  }, [
    signalContextKey,
    currentFeedKey,
    hasFreshCandles,
    candles,
    confluenceResult,
    symbol,
    timeframe,
    spreadPips,
    tradingMode,
    nowMs,
  ]);

  const lossCooldownRemainingMs = Math.max(0, (lossCooldowns[currentFeedKey] ?? 0) - nowMs);
  const isLossCooldownActive = lossCooldownRemainingMs > 0;

  const nextCandleCloseRemainingMs = useMemo(() => {
    if (!hasFreshCandles || candles.length === 0) return null;
    const lastCandle = candles[candles.length - 1];
    if (!lastCandle) return null;
    const closeAtMs = lastCandle.time * 1000 + getTimeframeDurationMs(timeframe);
    return Math.max(0, closeAtMs - nowMs);
  }, [hasFreshCandles, candles, timeframe, nowMs]);

  const activeSignalDirection: 'BUY' | 'SELL' | null =
    trackedSignal?.status === 'ACTIVE' &&
    trackedSignal.expiresAt !== null &&
    nowMs < trackedSignal.expiresAt
      ? trackedSignal.direction
      : null;

  // Single bell "ding" + AndroidNotifier / Web notification ONLY on NEW active signal (Candle Close)
  useEffect(() => {
    if (
      !trackedSignal ||
      trackedSignal.status !== 'ACTIVE' ||
      !trackedSignal.signalId ||
      !trackedSignal.direction ||
      trackedSignal.entryPrice === null ||
      trackedSignal.tpPrice === null ||
      trackedSignal.slPrice === null
    ) {
      return;
    }

    if (alertedSignalIdsRef.current.has(trackedSignal.signalId)) return;
    alertedSignalIdsRef.current.add(trackedSignal.signalId);

    const symMeta = getSymbolMeta(symbol);
    const entryTxt = trackedSignal.entryPrice.toFixed(symMeta.decimals);
    const tpTxt = trackedSignal.tpPips !== null ? `+${trackedSignal.tpPips}p` : '—';
    const slTxt = trackedSignal.slPips !== null ? `-${trackedSignal.slPips}p` : '—';
    const title =
      lang === 'ms'
        ? `Isyarat ${trackedSignal.direction}: ${symMeta.displaySymbol} (${timeframe})`
        : `${trackedSignal.direction} Signal: ${symMeta.displaySymbol} (${timeframe})`;
    const message =
      lang === 'ms'
        ? `Masuk: ${entryTxt} | TP: ${tpTxt} | SL: ${slTxt}`
        : `Entry: ${entryTxt} | TP: ${tpTxt} | SL: ${slTxt}`;

    void sendDeviceNotification(title, message, {
      channel: 'signals',
      tag: trackedSignal.signalId,
      lang,
      playSound: deviceAlertPrefs.dingSound,
      sendNotification: deviceAlertPrefs.deviceNotifications,
    });
  }, [trackedSignal, deviceAlertPrefs.dingSound, deviceAlertPrefs.deviceNotifications, symbol, timeframe, lang]);

  // Single bell "ding" + AndroidNotifier / Web notification ONLY when a signal closes (TP Hit / SL Hit / Expiry / Guard)
  useEffect(() => {
    if (
      !trackedSignal ||
      !trackedSignal.signalId ||
      !trackedSignal.closedOutcome ||
      !trackedSignal.closedAt ||
      (trackedSignal.status !== 'EXPIRED' && trackedSignal.status !== 'INVALIDATED')
    ) {
      return;
    }

    if (closedNotifiedSignalIdsRef.current.has(trackedSignal.signalId)) return;
    closedNotifiedSignalIdsRef.current.add(trackedSignal.signalId);

    const symMeta = getSymbolMeta(symbol);
    const spreadNote = spreadPips > 0 ? ` (Spread: ${spreadPips}p)` : '';
    const closedPips = trackedSignal.closedPips;
    const absPipsTxt =
      closedPips !== null && closedPips !== undefined && Number.isFinite(closedPips)
        ? Math.abs(closedPips).toFixed(1)
        : '0.0';
    const signedPipsTxt =
      closedPips !== null && closedPips !== undefined && Number.isFinite(closedPips)
        ? `${closedPips > 0 ? '+' : ''}${closedPips.toFixed(1)}`
        : '0.0';

    let title: string;
    let message: string;

    if (trackedSignal.invalidationCode === 'TP_HIT') {
      title =
        lang === 'ms'
          ? `TP Tercapai: ${symMeta.displaySymbol}`
          : `TP Hit: ${symMeta.displaySymbol}`;
      message = `PROFIT +${absPipsTxt} pip${spreadNote}`;
    } else if (trackedSignal.invalidationCode === 'SL_BREACH') {
      title =
        lang === 'ms'
          ? `SL Tercapai: ${symMeta.displaySymbol}`
          : `SL Hit: ${symMeta.displaySymbol}`;
      message = `${lang === 'ms' ? 'SL Tercapai' : 'SL Hit'}: LOSS -${absPipsTxt} pip${spreadNote}`;
    } else if (
      trackedSignal.invalidationCode === 'CONFLUENCE_DROP' ||
      trackedSignal.invalidationCode === 'ABNORMAL_SPIKE'
    ) {
      title =
        lang === 'ms'
          ? `Isyarat Dibatalkan: ${symMeta.displaySymbol}`
          : `Signal Cancelled: ${symMeta.displaySymbol}`;
      message = `LOSS ${signedPipsTxt} pip${spreadNote}`;
    } else {
      title =
        lang === 'ms'
          ? `Isyarat Tamat (75%): ${symMeta.displaySymbol}`
          : `Signal Expired (75%): ${symMeta.displaySymbol}`;
      message = `${trackedSignal.closedOutcome} ${signedPipsTxt} pip${spreadNote}`;
    }

    void sendDeviceNotification(title, message, {
      channel: 'signals',
      tag: `${trackedSignal.signalId}_closed`,
      lang,
      playSound: deviceAlertPrefs.dingSound,
      sendNotification: deviceAlertPrefs.deviceNotifications,
    });
  }, [trackedSignal, deviceAlertPrefs.dingSound, deviceAlertPrefs.deviceNotifications, symbol, spreadPips, lang]);

  // Single bell "ding" + AndroidNotifier shade notification on EVERY NEW Kalendar Ekonomi alert
  useEffect(() => {
    if (!activePreNewsAlerts.length) return;
    const newlyEntered = activePreNewsAlerts.filter(
      (ev) => !alertedCalendarIdsRef.current.has(ev.id)
    );
    if (!newlyEntered.length) return;

    newlyEntered.forEach((ev) => alertedCalendarIdsRef.current.add(ev.id));

    // Play a single bell "ding" once even if multiple events enter at the same moment
    if (deviceAlertPrefs.dingSound) {
      playDingSound();
    }

    if (deviceAlertPrefs.deviceNotifications) {
      const primary = newlyEntered[0];
      const countdown = formatCountdownLabel(primary.time - nowMs);
      const impactText =
        primary.impact === 'High'
          ? t.impactHigh
          : primary.impact === 'Medium'
          ? t.impactMedium
          : primary.impact === 'Low'
          ? t.impactLow
          : t.impactHoliday;
      void sendDeviceNotification({
        channel: 'calendar',
        tag: `cal_${primary.id}`,
        title: `${t.notifNewCalendarTitle}: ${primary.currency} [${impactText.toUpperCase()}]`,
        body: `${primary.event} (${countdown})`,
        lang,
      });
    }
  }, [activePreNewsAlerts, deviceAlertPrefs.dingSound, deviceAlertPrefs.deviceNotifications, nowMs, t, lang]);

  const selectedDrawing = useMemo(
    () => drawings.find((d) => d.id === selectedDrawingId) || null,
    [drawings, selectedDrawingId]
  );

  const activeQuote = quotes[symbol];

  const handleSelectCenterTab = useCallback((tab: 'chart' | 'signals' | 'book') => {
    setCenterView(tab);
    setMobileTab(tab);
  }, []);

  const handleOpenIndicatorFromBook = useCallback(
    (indicatorKey: keyof CoreIndicatorSettings) => {
      setCoreIndicators((prev) => ({
        ...prev,
        [indicatorKey]: {
          ...prev[indicatorKey],
          enabled: true,
        },
      }));
      handleSelectCenterTab('chart');
    },
    [handleSelectCenterTab]
  );

  const getImpactLabel = (impact: CalendarImpact) => {
    switch (impact) {
      case 'High':
        return t.impactHigh;
      case 'Medium':
        return t.impactMedium;
      case 'Low':
        return t.impactLow;
      case 'Holiday':
      default:
        return t.impactHoliday;
    }
  };

  const getImpactBadgeClasses = (impact: CalendarImpact) => {
    switch (impact) {
      case 'High':
        return {
          pill: 'border-red-500/75 bg-red-500/15 text-red-200 shadow-[0_0_12px_rgba(239,68,68,0.38)]',
          dot: 'bg-[#ef4444]',
          ping: 'bg-[#ef4444]',
          text: 'text-red-400',
          pulse: true,
        };
      case 'Medium':
        return {
          pill: 'border-orange-500/75 bg-orange-500/15 text-orange-200 shadow-[0_0_12px_rgba(249,115,22,0.32)]',
          dot: 'bg-[#f97316]',
          ping: 'bg-[#f97316]',
          text: 'text-orange-400',
          pulse: true,
        };
      case 'Low':
        return {
          pill: 'border-yellow-500/75 bg-yellow-500/15 text-yellow-200 shadow-[0_0_10px_rgba(234,179,8,0.28)]',
          dot: 'bg-[#eab308]',
          ping: 'bg-[#eab308]',
          text: 'text-yellow-400',
          pulse: true,
        };
      case 'Holiday':
      default:
        return {
          pill: 'border-slate-500/50 bg-slate-500/15 text-slate-300',
          dot: 'bg-[#64748b]',
          ping: 'bg-[#64748b]',
          text: 'text-slate-400',
          pulse: false,
        };
    }
  };

  const handleJumpToCalendarEvent = (eventId: string) => {
    setAlertPopoverOpen(false);
    setHighlightedEventId(eventId);
    setMobileTab('calendar');
    setShowCalendarDesktop(true);
  };

  const renderConnectionBadge = () => {
    if (connectionState === 'LIVE') {
      const label = lang === 'ms' ? 'Langsung' : 'Live';
      return (
        <span
          role="status"
          title={label}
          aria-label={label}
          className="inline-flex items-center justify-center shrink-0"
        >
          <Wifi className="w-[18px] h-[18px] text-emerald-400 animate-pulse" aria-hidden="true" />
        </span>
      );
    }
    if (connectionState === 'CONNECTING') {
      const label = lang === 'ms' ? 'Menyambung...' : 'Connecting...';
      return (
        <span
          role="status"
          title={label}
          aria-label={label}
          className="inline-flex items-center justify-center shrink-0"
        >
          <Wifi className="w-[18px] h-[18px] text-amber-400 animate-pulse" aria-hidden="true" />
        </span>
      );
    }
    const disconnectedLabel =
      connectionState === 'API_KEY_REQUIRED'
        ? t.apiKeyRequired
        : lang === 'ms'
        ? 'Terputus'
        : 'Disconnected';
    return (
      <span
        role="status"
        title={disconnectedLabel}
        aria-label={disconnectedLabel}
        className="inline-flex items-center justify-center shrink-0"
      >
        <WifiOff className="w-[18px] h-[18px] text-rose-500 animate-pulse" aria-hidden="true" />
      </span>
    );
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-[#0B0E14] text-slate-100 overflow-hidden">
      {/* Compact Top Bar (<= 52px) */}
      <header className="relative h-[52px] shrink-0 px-2.5 sm:px-4 border-b border-[#1E2638] bg-[#111622] flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0">
            <CandlestickChart className="w-5 h-5 text-blue-500" />
            <span className="text-sm sm:text-base font-bold tracking-tight text-white">
              {t.appName}
            </span>
          </div>

          {/* Real-Time Pre-News Blinking Alert Badge beside CartaFX */}
          {primaryPreNews && (() => {
            const style = getImpactBadgeClasses(primaryPreNews.impact);
            const impactText = getImpactLabel(primaryPreNews.impact).toUpperCase();
            const countdown = formatCountdownLabel(primaryPreNews.time - nowMs);
            const extraCount = activePreNewsAlerts.length - 1;

            return (
              <div ref={alertAnchorRef} className="relative min-w-0 flex items-center">
                <button
                  type="button"
                  onClick={() => setAlertPopoverOpen((o) => !o)}
                  aria-label={t.preNewsAlertTitle}
                  className={`min-h-[30px] max-w-full px-2 sm:px-2.5 py-1 rounded-full border text-[10px] sm:text-[11px] font-mono-tabular font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${style.pill}`}
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    {style.pulse && (
                      <span
                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-80 ${style.ping}`}
                      />
                    )}
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${style.dot}`} />
                  </span>
                  <span className="truncate">
                    {impactText} • {primaryPreNews.currency} • {countdown}
                  </span>
                  {extraCount > 0 && (
                    <span className="shrink-0 px-1 py-0.2 rounded bg-white/15 text-[9px] font-bold text-white">
                      +{extraCount}
                    </span>
                  )}
                </button>

                {alertPopoverOpen && (
                  <div className="fixed sm:absolute top-[56px] sm:top-[38px] left-2.5 right-2.5 sm:left-0 sm:right-auto sm:w-96 z-50 rounded-xl bg-[#111622] border border-[#2A354D] shadow-2xl overflow-hidden">
                    <div className="px-3.5 py-2.5 border-b border-[#1E2638] bg-[#0F141F] flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">
                        {t.preNewsAlertTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAlertPopoverOpen(false)}
                        className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1A2234]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto terminal-scroll divide-y divide-[#1E2638]/70">
                      {activePreNewsAlerts.map((ev) => {
                        const evStyle = getImpactBadgeClasses(ev.impact);
                        const evTime = new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(ev.time));
                        const evCd = formatCountdownLabel(ev.time - nowMs);
                        return (
                          <div key={ev.id} className="p-3 space-y-2 hover:bg-[#141B29]">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                              <div className="flex items-center gap-1.5">
                                <span className={`w-2 h-2 rounded-full ${evStyle.dot}`} />
                                <span className={`font-semibold ${evStyle.text}`}>
                                  {getImpactLabel(ev.impact).toUpperCase()}
                                </span>
                                <span className="text-slate-500">•</span>
                                <span className="font-bold text-white">{ev.currency}</span>
                                <span className="text-slate-500">•</span>
                                <span className="text-slate-300">{evTime}</span>
                              </div>
                              <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] border border-[#1E2638] text-slate-200 font-semibold">
                                {ev.time <= nowMs ? `${t.releasedLabel} ${evCd}` : evCd}
                              </span>
                            </div>

                            <div className="text-xs font-medium text-slate-100 leading-snug">
                              {ev.event}
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-[11px] font-mono-tabular">
                              <div>
                                <span className="text-slate-500 block text-[10px]">
                                  {t.forecast}
                                </span>
                                <span className="text-slate-200">{ev.forecast || '—'}</span>
                              </div>
                              <div>
                                <span className="text-slate-500 block text-[10px]">
                                  {t.previous}
                                </span>
                                <span className="text-slate-300">{ev.previous || '—'}</span>
                              </div>
                              <div>
                                <span className="text-slate-500 block text-[10px]">
                                  {t.actual}
                                </span>
                                <span className="text-slate-100 font-semibold">
                                  {ev.actual || '—'}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleJumpToCalendarEvent(ev.id)}
                              className="w-full min-h-[34px] px-2.5 py-1.5 rounded-md bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
                            >
                              <span>{t.viewInCalendar}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          <span className="text-slate-600 hidden md:inline" aria-hidden="true">
            /
          </span>
          <div className="hidden md:flex items-center gap-2.5 min-w-0 shrink-0">
            <span className="text-xs font-semibold text-slate-200 whitespace-nowrap">
              {meta.displaySymbol}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            {renderConnectionBadge()}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Quick Always-On Display (Screen Wake Lock) Toggle */}
          <button
            type="button"
            onClick={() => {
              unlockAlertAudio();
              setDeviceAlertPrefs((prev) => ({
                ...prev,
                alwaysOnDisplay: !prev.alwaysOnDisplay,
              }));
            }}
            title={t.alwaysOnDisplayLabel}
            aria-label={t.alwaysOnDisplayLabel}
            className={`min-w-[36px] min-h-[38px] px-2 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
              deviceAlertPrefs.alwaysOnDisplay
                ? wakeLockActive
                  ? 'bg-amber-500/15 border-amber-400/60 text-amber-300'
                  : 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                : 'bg-[#161C2C] border-[#1E2638] text-slate-400 hover:text-white hover:border-slate-600'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
          </button>

          {/* One-tap Allow Device Notifications button when permission not yet granted */}
          {deviceAlertPrefs.deviceNotifications && notifPermission === 'default' && (
            <button
              type="button"
              onClick={handleRequestNotifPermission}
              title={t.allowNotificationsBtn}
              aria-label={t.allowNotificationsBtn}
              className="min-w-[36px] min-h-[38px] px-2 rounded-md bg-emerald-600/20 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30 flex items-center justify-center transition-colors shrink-0 animate-pulse"
            >
              <Bell className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setLang((l) => (l === 'ms' ? 'en' : 'ms'))}
            className="min-h-[38px] px-2.5 rounded-md bg-[#161C2C] border border-[#1E2638] text-xs font-mono-tabular font-semibold text-slate-200 hover:text-white hover:border-slate-600 whitespace-nowrap shrink-0"
          >
            {lang === 'ms' ? 'MS / EN' : 'EN / MS'}
          </button>

          <button
            type="button"
            onClick={() => setIndicatorsOpen(true)}
            className="min-h-[38px] px-2.5 sm:px-3 rounded-md bg-[#161C2C] border border-[#1E2638] text-xs font-medium text-slate-200 hover:text-white hover:border-slate-600 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">{t.indicators}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCalendarDesktop((v) => !v)}
            title={showCalendarDesktop ? t.hideCalendarPanel : t.showCalendarPanel}
            className="hidden lg:flex min-h-[38px] px-3 rounded-md bg-[#161C2C] border border-[#1E2638] text-xs font-medium text-slate-200 hover:text-white hover:border-slate-600 items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {showCalendarDesktop ? (
              <PanelRightClose className="w-3.5 h-3.5 text-slate-300" />
            ) : (
              <PanelRightOpen className="w-3.5 h-3.5 text-blue-400" />
            )}
            <span>{t.calendar}</span>
          </button>

          <PWAInstallButton lang={lang} compact />

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title={t.settings}
            className="min-w-[38px] min-h-[38px] px-2.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.settings}</span>
          </button>
        </div>
      </header>

      {/* Non-intrusive offline status notice when disconnected */}
      <OfflineIndicator lang={lang} />

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Desktop Left Watchlist */}
        <aside className="hidden lg:block w-64 xl:w-72 shrink-0 h-full">
          <WatchlistPanel
            lang={lang}
            activeSymbol={symbol}
            quotes={quotes}
            onSelectSymbol={(s) => setSymbol(s)}
          />
        </aside>

        {/* Center Workspace Area (Carta | Isyarat | Buku SCB) */}
        <main
          className={`flex-1 min-w-0 min-h-0 flex flex-col ${
            mobileTab === 'chart' || mobileTab === 'signals' || mobileTab === 'book'
              ? 'flex'
              : 'hidden lg:flex'
          }`}
        >
          {/* Desktop Workspace View Switcher */}
          <div className="hidden lg:flex items-center justify-between px-3 py-1.5 border-b border-[#1E2638] bg-[#111622] shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectCenterTab('chart')}
                className={`min-h-[34px] px-3 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  centerView === 'chart'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-[#161C2C]'
                }`}
              >
                <CandlestickChart className="w-3.5 h-3.5" />
                <span>{t.chart}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectCenterTab('signals')}
                className={`min-h-[34px] px-3 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  activeSignalDirection === 'BUY'
                    ? centerView === 'signals'
                      ? 'bg-[#22c55e]/20 border border-[#22c55e]/60 text-[#22c55e] animate-pulse'
                      : 'text-[#22c55e] hover:bg-[#22c55e]/15 animate-pulse'
                    : activeSignalDirection === 'SELL'
                    ? centerView === 'signals'
                      ? 'bg-[#ef4444]/20 border border-[#ef4444]/60 text-[#ef4444] animate-pulse'
                      : 'text-[#ef4444] hover:bg-[#ef4444]/15 animate-pulse'
                    : centerView === 'signals'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-[#161C2C]'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{t.signalsTab}</span>
                {activeSignalDirection ? (
                  <span
                    className={`w-2 h-2 rounded-full ${
                      activeSignalDirection === 'BUY' ? 'bg-[#22c55e]' : 'bg-[#ef4444]'
                    }`}
                  />
                ) : activeNewsGuard.active ? (
                  <span
                    className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"
                    title={t.newsGuardTitle}
                  />
                ) : null}
              </button>
              <button
                type="button"
                onClick={() => handleSelectCenterTab('book')}
                className={`min-h-[34px] px-3 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  centerView === 'book'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-[#161C2C]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.bookTab}</span>
              </button>
            </div>

          </div>

          {centerView === 'chart' && (
            <>
              {/* Minimalist Pair & Timeframe Dropdown Sub-bar */}
              <div className="px-3 py-1.5 border-b border-[#1E2638] bg-[#0F141F] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shrink-0">
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPairSelectorOpen(true)}
                    aria-label={t.selectPairTitle}
                    className="min-h-[36px] px-2.5 rounded-md bg-[#161C2C] border border-[#2A354D] hover:border-blue-500/70 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>{meta.displaySymbol}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setTimeframeSelectorOpen(true)}
                    aria-label={t.selectTimeframeTitle}
                    className="min-h-[36px] px-2.5 rounded-md bg-[#161C2C] border border-[#2A354D] hover:border-blue-500/70 text-xs font-mono-tabular font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>{timeframe}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSpreadSelectorOpen(true)}
                    aria-label={t.selectSpreadTitle}
                    className={`min-h-[36px] px-2.5 rounded-md border text-xs font-mono-tabular font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                      spreadPips > 0
                        ? 'bg-[#161C2C] border-white/40 hover:border-white/70 text-white'
                        : 'bg-[#161C2C] border-[#2A354D] hover:border-blue-500/70 text-slate-300'
                    }`}
                  >
                    <span>{spreadPips > 0 ? `${spreadPips}p` : t.spreadLabel}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono-tabular shrink-0">
                  <div className="lg:hidden">{renderConnectionBadge()}</div>
                  {feedMeta.isProxy && connectionState === 'LIVE' && (
                    <span className="text-[11px] text-slate-400 hidden sm:inline">
                      {t.proxyNotice} ({feedMeta.streamSymbol})
                    </span>
                  )}
                  {activeQuote?.price !== null && activeQuote?.price !== undefined && (
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 hidden sm:inline">
                        {t.bid}:{' '}
                        <span className="text-slate-200">
                          {(spreadPips > 0
                            ? activeQuote.price - (spreadPips * meta.pipSize) / 2
                            : activeQuote.bid ?? activeQuote.price
                          ).toFixed(meta.decimals)}
                        </span>
                      </span>
                      <span className="text-slate-400 hidden sm:inline">
                        {t.ask}:{' '}
                        <span className="text-slate-200">
                          {(spreadPips > 0
                            ? activeQuote.price + (spreadPips * meta.pipSize) / 2
                            : activeQuote.ask ?? activeQuote.price
                          ).toFixed(meta.decimals)}
                        </span>
                      </span>
                      <span
                        className={`font-semibold ${
                          (activeQuote.changePct ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {activeQuote.price.toFixed(meta.decimals)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Drawing Tools Strip */}
              <DrawingToolbar
                lang={lang}
                activeTool={activeTool}
                onSelectTool={setActiveTool}
                selectedDrawing={selectedDrawing}
                onUpdateSelected={(patch) => {
                  if (!selectedDrawingId) return;
                  handleDrawingsChange(
                    drawings.map((d) => (d.id === selectedDrawingId ? { ...d, ...patch } : d))
                  );
                }}
                onDeleteSelected={() => {
                  if (!selectedDrawingId) return;
                  handleDrawingsChange(drawings.filter((d) => d.id !== selectedDrawingId));
                  setSelectedDrawingId(null);
                }}
                onClearAll={() => {
                  handleDrawingsChange([]);
                  setSelectedDrawingId(null);
                }}
                drawingsCount={drawings.length}
              />

              {/* Interactive Chart Viewport */}
              <div className="relative flex-1 min-h-0">
                {candles.length > 0 ? (
                  <TradingChart
                    lang={lang}
                    symbol={symbol}
                    candles={candles}
                    coreIndicators={coreIndicators}
                    customPlugins={customPlugins}
                    activeTool={activeTool}
                    onToolComplete={() => setActiveTool('select')}
                    drawings={drawings}
                    onDrawingsChange={handleDrawingsChange}
                    selectedDrawingId={selectedDrawingId}
                    onSelectDrawing={setSelectedDrawingId}
                    newsMarkers={newsMarkers}
                    preNewsMarkers={preNewsChartMarkers}
                    spreadPips={spreadPips}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 bg-[#0B0E14]">
                    <div className="max-w-md w-full p-6 rounded-xl bg-[#111622] border border-[#1E2638] text-center space-y-4">
                      {connectionState === 'CONNECTING' ? (
                        <>
                          <Activity className="w-8 h-8 text-blue-400 mx-auto animate-pulse" />
                          <p className="text-sm font-medium text-slate-200">{t.connecting}...</p>
                        </>
                      ) : (
                        <>
                          <KeyRound className="w-8 h-8 text-amber-400 mx-auto" />
                          <div className="space-y-1.5">
                            <h3 className="text-base font-semibold text-white">{t.noDataTitle}</h3>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              {feedError ||
                                (connectionState === 'API_KEY_REQUIRED'
                                  ? t.noDataApiRequired
                                  : t.noDataDisconnected)}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setSettingsOpen(true)}
                              className="min-h-[42px] px-4 py-2 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-500"
                            >
                              {t.configureApi}
                            </button>
                            <button
                              type="button"
                              onClick={() => setReloadNonce((n) => n + 1)}
                              className="min-h-[42px] px-4 py-2 rounded-md bg-[#161C2C] border border-[#1E2638] text-slate-200 text-xs font-medium hover:bg-[#1E2638]"
                            >
                              {t.retry}
                            </button>
                            {symbol !== 'BTCUSDT' && (
                              <button
                                type="button"
                                onClick={() => setSymbol('BTCUSDT')}
                                className="min-h-[42px] px-4 py-2 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-medium hover:bg-emerald-600/30"
                              >
                                {t.switchLivePair}
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {centerView === 'signals' && (
            <div className="flex-1 min-h-0 flex flex-col">
              {/* Minimalist Pair & Timeframe Dropdown Quick Bar for Signal Engine */}
              <div className="px-3 py-1.5 border-b border-[#1E2638] bg-[#0F141F] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shrink-0">
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPairSelectorOpen(true)}
                    aria-label={t.selectPairTitle}
                    className="min-h-[36px] px-2.5 rounded-md bg-[#161C2C] border border-[#2A354D] hover:border-blue-500/70 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>{meta.displaySymbol}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setTimeframeSelectorOpen(true)}
                    aria-label={t.selectTimeframeTitle}
                    className="min-h-[36px] px-2.5 rounded-md bg-[#161C2C] border border-[#2A354D] hover:border-blue-500/70 text-xs font-mono-tabular font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>{timeframe}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSpreadSelectorOpen(true)}
                    aria-label={t.selectSpreadTitle}
                    className={`min-h-[36px] px-2.5 rounded-md border text-xs font-mono-tabular font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                      spreadPips > 0
                        ? 'bg-[#161C2C] border-white/40 hover:border-white/70 text-white'
                        : 'bg-[#161C2C] border-[#2A354D] hover:border-blue-500/70 text-slate-300'
                    }`}
                  >
                    <span>{spreadPips > 0 ? `${spreadPips}p` : t.spreadLabel}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
                <div className="lg:hidden shrink-0">{renderConnectionBadge()}</div>
              </div>

              <div className="flex-1 min-h-0">
                <SignalEnginePanel
                  lang={lang}
                  symbol={symbol}
                  timeframe={timeframe}
                  hasCandles={hasFreshCandles}
                  confluenceResult={confluenceResult}
                  trackedSignal={trackedSignal}
                  nowMs={nowMs}
                  selection={signalSelection}
                  onChangeSelection={setSignalSelection}
                  outcomeRecords={signalOutcomes[timeframe] || []}
                  onResetOutcomes={() => handleResetTimeframeOutcomes(timeframe)}
                  tradingMode={tradingMode}
                  onChangeTradingMode={setTradingMode}
                  isLossCooldownActive={isLossCooldownActive}
                  lossCooldownRemainingMs={lossCooldownRemainingMs}
                  nextCandleCloseRemainingMs={nextCandleCloseRemainingMs}
                  spreadPips={spreadPips}
                  liveMidPrice={
                    hasFreshCandles && candles.length > 0
                      ? candles[candles.length - 1].close
                      : null
                  }
                  activeSimPosition={simPosition}
                  onOpenSimulator={() => setSimulatorOpen(true)}
                />
              </div>
            </div>
          )}

          {centerView === 'book' && (
            <div className="flex-1 min-h-0">
              <BukuScbPanel lang={lang} onOpenIndicator={handleOpenIndicatorFromBook} />
            </div>
          )}
        </main>

        {/* Mobile Watchlist Tab View */}
        {mobileTab === 'watchlist' && (
          <div className="flex-1 min-h-0 lg:hidden">
            <WatchlistPanel
              lang={lang}
              activeSymbol={symbol}
              quotes={quotes}
              onSelectSymbol={(s) => {
                setSymbol(s);
                handleSelectCenterTab('chart');
              }}
            />
          </div>
        )}

        {/* Mobile Calendar Tab View */}
        {mobileTab === 'calendar' && (
          <div className="flex-1 min-h-0 lg:hidden">
            <EconomicCalendarPanel
              lang={lang}
              events={calendarEvents}
              loading={calendarLoading}
              error={calendarError}
              onRefresh={loadCalendar}
              onOpenSettings={() => setSettingsOpen(true)}
              highlightedEventId={highlightedEventId}
            />
          </div>
        )}

        {/* Desktop Right Economic Calendar Drawer */}
        {showCalendarDesktop && (
          <aside className="hidden lg:block w-80 xl:w-96 shrink-0 h-full">
            <EconomicCalendarPanel
              lang={lang}
              events={calendarEvents}
              loading={calendarLoading}
              error={calendarError}
              onRefresh={loadCalendar}
              onOpenSettings={() => setSettingsOpen(true)}
              highlightedEventId={highlightedEventId}
            />
          </aside>
        )}
      </div>

      {/* Mobile Bottom Tab Navigation (5 equal-width tabs so Buku SCB never clips) */}
      <nav className="lg:hidden min-h-[58px] shrink-0 border-t border-[#1E2638] bg-[#111622] grid grid-cols-5 items-stretch px-0.5">
        <button
          type="button"
          onClick={() => handleSelectCenterTab('chart')}
          className={`min-w-0 min-h-[54px] px-0.5 py-1 flex flex-col items-center justify-center gap-0.5 text-[9.5px] sm:text-[11px] leading-[1.1] font-medium text-center ${
            mobileTab === 'chart' ? 'text-blue-400' : 'text-slate-400'
          }`}
        >
          <CandlestickChart className="w-[18px] h-[18px] shrink-0" />
          <span className="max-w-full break-words">{t.chart}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('watchlist')}
          className={`min-w-0 min-h-[54px] px-0.5 py-1 flex flex-col items-center justify-center gap-0.5 text-[9.5px] sm:text-[11px] leading-[1.1] font-medium text-center ${
            mobileTab === 'watchlist' ? 'text-blue-400' : 'text-slate-400'
          }`}
        >
          <List className="w-[18px] h-[18px] shrink-0" />
          <span className="max-w-full break-words">{t.watchlist}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('calendar')}
          className={`min-w-0 min-h-[54px] px-0.5 py-1 flex flex-col items-center justify-center gap-0.5 text-[9.5px] sm:text-[11px] leading-[1.1] font-medium text-center ${
            mobileTab === 'calendar' ? 'text-blue-400' : 'text-slate-400'
          }`}
        >
          <Calendar className="w-[18px] h-[18px] shrink-0" />
          <span className="max-w-full break-words">{t.calendar}</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectCenterTab('signals')}
          className={`relative min-w-0 min-h-[54px] px-0.5 py-1 flex flex-col items-center justify-center gap-0.5 text-[9.5px] sm:text-[11px] leading-[1.1] font-medium text-center transition-colors ${
            activeSignalDirection === 'BUY'
              ? 'text-[#22c55e] animate-pulse'
              : activeSignalDirection === 'SELL'
              ? 'text-[#ef4444] animate-pulse'
              : mobileTab === 'signals'
              ? 'text-blue-400'
              : 'text-slate-400'
          }`}
        >
          <div className="relative">
            <Zap className="w-[18px] h-[18px] shrink-0" />
            {activeSignalDirection ? (
              <span
                className={`absolute -top-0.5 -right-1.5 w-2 h-2 rounded-full ${
                  activeSignalDirection === 'BUY' ? 'bg-[#22c55e]' : 'bg-[#ef4444]'
                }`}
              />
            ) : activeNewsGuard.active ? (
              <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            ) : null}
          </div>
          <span className="max-w-full break-words font-semibold">{t.signalsTab}</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectCenterTab('book')}
          className={`min-w-0 min-h-[54px] px-0.5 py-1 flex flex-col items-center justify-center gap-0.5 text-[9.5px] sm:text-[11px] leading-[1.1] font-medium text-center ${
            mobileTab === 'book' ? 'text-blue-400' : 'text-slate-400'
          }`}
        >
          <BookOpen className="w-[18px] h-[18px] shrink-0" />
          <span className="max-w-full break-words">{t.bookTab}</span>
        </button>
      </nav>

      {/* Modals */}
      <IndicatorsModal
        lang={lang}
        isOpen={indicatorsOpen}
        onClose={() => setIndicatorsOpen(false)}
        settings={coreIndicators}
        onChangeSettings={setCoreIndicators}
        customPlugins={customPlugins}
        onCustomPluginsChange={() => setCustomPlugins([...CustomIndicatorRegistry.getAll()])}
        candles={candles}
      />

      <SettingsModal
        lang={lang}
        onChangeLang={setLang}
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        config={apiConfig}
        serverStatus={serverStatus}
        onSaveConfig={(next) => {
          const normalized: ApiConfig = {
            ...next,
            twelvedataKey: next.twelvedataKey.trim(),
            polygonKey: next.polygonKey.trim(),
            finnhubKey: next.finnhubKey.trim(),
            customCalendarUrl: next.customCalendarUrl.trim(),
            customCalendarKey: next.customCalendarKey.trim(),
          };
          setApiConfig(normalized);
          try {
            window.localStorage.setItem(STORAGE_API_KEY, JSON.stringify(normalized));
          } catch {
            // Ignore storage errors cleanly
          }
          setReloadNonce((n) => n + 1);
        }}
        deviceAlertPrefs={deviceAlertPrefs}
        onChangeDeviceAlertPrefs={setDeviceAlertPrefs}
        wakeLockActive={wakeLockActive}
        notifPermission={notifPermission}
        onRequestNotifPermission={handleRequestNotifPermission}
      />

      <PairSelectorModal
        lang={lang}
        isOpen={pairSelectorOpen}
        activeSymbol={symbol}
        quotes={quotes}
        onSelectSymbol={(nextSymbol) => setSymbol(nextSymbol)}
        onClose={() => setPairSelectorOpen(false)}
      />

      <TimeframeSelectorModal
        lang={lang}
        isOpen={timeframeSelectorOpen}
        activeTimeframe={timeframe}
        onSelectTimeframe={(nextTf) => setTimeframe(nextTf)}
        onClose={() => setTimeframeSelectorOpen(false)}
      />

      <SpreadSelectorModal
        lang={lang}
        isOpen={spreadSelectorOpen}
        activeSymbol={symbol}
        activeSpreadPips={spreadPips}
        onSelectSpread={(nextSpread) => setSpreadPips(nextSpread)}
        onClose={() => setSpreadSelectorOpen(false)}
      />

      {/* Compact Floating Simulator Mini-Pill (Visible across all tabs when drawer is minimized) */}
      {simPosition?.isOpen && !simulatorOpen && (() => {
        const simMeta = getSymbolMeta(simPosition.pair);
        const bgMidPrice =
          simPosition.pair === symbol
            ? hasFreshCandles && candles.length > 0
              ? candles[candles.length - 1].close
              : quotes[simPosition.pair]?.price ?? null
            : simPairLivePrice ?? quotes[simPosition.pair]?.price ?? null;
        const simPnl = computeSimulatedPnl(simPosition, bgMidPrice);
        const isProfit = simPnl.floatingUsd >= 0;

        return (
          <button
            type="button"
            onClick={() => setSimulatorOpen(true)}
            aria-label={
              lang === 'ms'
                ? 'Buka semula tetingkap Uji Isyarat (Simulasi)'
                : 'Re-open Signal Simulator drawer'
            }
            className={`fixed bottom-[66px] lg:bottom-4 right-3 z-40 max-w-[calc(100vw-1.5rem)] px-3 py-1.5 rounded-full border shadow-2xl backdrop-blur-md flex items-center gap-1.5 text-[11px] font-mono-tabular font-semibold transition-all active:scale-95 ${
              isProfit
                ? 'bg-[#0C1D17]/95 border-emerald-500/70 text-emerald-200 hover:border-emerald-400'
                : 'bg-[#211017]/95 border-rose-500/70 text-rose-200 hover:border-rose-400'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 animate-pulse ${
                isProfit ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            />
            <span className="truncate">
              {lang === 'ms' ? 'Uji' : 'Sim'}: {simMeta.displaySymbol} {simPosition.direction} ·{' '}
              {formatSignedSimUsd(simPnl.floatingUsd)} ({formatSignedSimPips(simPnl.floatingPips)})
            </span>
          </button>
        );
      })()}

      {/* Global Persistent Trade Simulator Drawer */}
      <SignalSimulatorModal
        lang={lang}
        isOpen={simulatorOpen}
        symbol={symbol}
        headerSpreadPips={spreadPips}
        liveMidPrice={
          simPosition?.isOpen
            ? simPosition.pair === symbol
              ? hasFreshCandles && candles.length > 0
                ? candles[candles.length - 1].close
                : quotes[simPosition.pair]?.price ?? null
              : simPairLivePrice ?? quotes[simPosition.pair]?.price ?? null
            : hasFreshCandles && candles.length > 0
            ? candles[candles.length - 1].close
            : quotes[symbol]?.price ?? null
        }
        activePosition={simPosition}
        onChangePosition={handleChangeSimPosition}
        onClose={() => setSimulatorOpen(false)}
      />

      <OfflineAlertDialog
        lang={lang}
        dingEnabled={deviceAlertPrefs.dingSound}
        notificationsEnabled={deviceAlertPrefs.deviceNotifications}
      />
    </div>
  );
}
