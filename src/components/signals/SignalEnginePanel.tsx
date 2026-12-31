import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Minus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Zap,
} from 'lucide-react';
import {
  ConfluenceSignalResult,
  CoreSignalId,
  Language,
  ScbSignalId,
  SignalOutcomeRecord,
  SignalSelectionConfig,
  SignalTradingMode,
  Timeframe,
  TrackedSignalState,
  WatchlistSymbolId,
} from '../../types/market';
import { getTranslations } from '../../i18n/translations';
import { getSymbolMeta } from '../../services/marketFeed';
import {
  calculateSignalAccuracyStats,
  CORE_SIGNAL_OPTIONS,
  DEFAULT_SIGNAL_SELECTION,
  formatValidityCountdown,
  getSignalValidityDurationMs,
  getTradingModeRequirementLabel,
  SCB_SIGNAL_OPTIONS,
  SIGNAL_TRADING_MODES,
} from '../../indicators/signals/confluenceEngine';
import {
  SignalSimulatorModal,
  SimulatedPosition,
} from './SignalSimulatorModal';

interface SignalEnginePanelProps {
  lang: Language;
  symbol: WatchlistSymbolId;
  timeframe: Timeframe;
  hasCandles: boolean;
  confluenceResult: ConfluenceSignalResult;
  trackedSignal: TrackedSignalState | null;
  nowMs: number;
  selection: SignalSelectionConfig;
  onChangeSelection: (next: SignalSelectionConfig) => void;
  outcomeRecords: SignalOutcomeRecord[];
  onResetOutcomes: () => void;
  tradingMode: SignalTradingMode;
  onChangeTradingMode: (next: SignalTradingMode) => void;
  isLossCooldownActive?: boolean;
  lossCooldownRemainingMs?: number;
  nextCandleCloseRemainingMs?: number | null;
  spreadPips?: number;
  liveMidPrice?: number | null;
}

const SHORT_INDICATOR_LABELS: Record<CoreSignalId | ScbSignalId, string> = {
  ma: 'MA',
  rsi: 'RSI',
  macd: 'MACD',
  bb: 'BB',
  stoch: 'Stoch',
  atr: 'ATR',
  ichimoku: 'Ichimoku',
  alligator: 'Alligator',
  autoFib: 'Auto Fib',
  andrewsPitchfork: 'AML',
  gapTrading: 'Gap',
  sundayBar: 'Bar Ahad',
  pivotH1: 'Pivot H1',
  tripleBreakout: 'TBO',
  asianBreakout: 'ABO',
  londonBreakout: 'LBO',
  usBreakout: 'USBO',
  senandungSemalam: 'Senandung',
  kaedah150: 'Kaedah 150',
  subuhIsnin: 'Subuh Isnin',
  sehariSemalam: 'Sehari Sem.',
  caReS: 'CaReS',
  kaedah00ke12: '5ke17',
  kaedah00ke08: '5ke3',
  separuhSemalam: 'Separuh Sem.',
  lilinJepun4: '4L Jepun',
  lilinBritish4: '4L British',
  lilinAmerika3: '3L Amerika',
  kaedahMalas: 'Malas',
  xlitangMalas: 'Xlitang',
  rugi1000: 'Rugi 1000',
  licik15: 'Licik 15',
};

const CARD_INDICATOR_LABELS: Record<CoreSignalId | ScbSignalId, { ms: string; en: string }> = {
  ma: { ms: 'MA (SMA/EMA)', en: 'MA (SMA/EMA)' },
  rsi: { ms: 'RSI', en: 'RSI' },
  macd: { ms: 'MACD', en: 'MACD' },
  bb: { ms: 'Bollinger Bands', en: 'Bollinger Bands' },
  stoch: { ms: 'Stochastic', en: 'Stochastic' },
  atr: { ms: 'ATR', en: 'ATR' },
  ichimoku: { ms: 'Ichimoku Cloud', en: 'Ichimoku Cloud' },
  alligator: { ms: 'Alligator', en: 'Alligator' },
  autoFib: { ms: 'Auto Fibonacci', en: 'Auto Fibonacci' },
  andrewsPitchfork: { ms: 'Andrews AML', en: 'Andrews AML' },
  gapTrading: { ms: 'Asas Jurang', en: 'Gap Trading' },
  sundayBar: { ms: 'Bar Ahad', en: 'Sunday Bar' },
  pivotH1: { ms: 'Pivot H1', en: 'Pivot H1' },
  tripleBreakout: { ms: 'TBO', en: 'TBO' },
  asianBreakout: { ms: 'ABO', en: 'ABO' },
  londonBreakout: { ms: 'LBO', en: 'LBO' },
  usBreakout: { ms: 'USBO', en: 'USBO' },
  senandungSemalam: { ms: 'Senandung Semalam', en: 'Senandung' },
  kaedah150: { ms: 'Kaedah 150', en: 'Method 150' },
  subuhIsnin: { ms: 'Subuh Isnin (SIS)', en: 'Monday Dawn (SIS)' },
  sehariSemalam: { ms: 'Sehari Semalam', en: 'Sehari Semalam' },
  caReS: { ms: 'CaReS (Pin Bar)', en: 'CaReS (Pin Bar)' },
  kaedah00ke12: { ms: '00–12 (5ke17)', en: '00–12 (5ke17)' },
  kaedah00ke08: { ms: '00–08 (5ke3)', en: '00–08 (5ke3)' },
  separuhSemalam: { ms: 'Separuh Semalam', en: 'Half Median' },
  lilinJepun4: { ms: '4 Lilin Jepun', en: '4 JP Candles' },
  lilinBritish4: { ms: '4 Lilin British', en: '4 UK Candles' },
  lilinAmerika3: { ms: '3 Lilin Amerika', en: '3 US Candles' },
  kaedahMalas: { ms: 'Kaedah Malas', en: 'Lazy Method' },
  xlitangMalas: { ms: 'Xlitang Malas', en: 'Xlitang Malas' },
  rugi1000: { ms: 'Rugi 1000 (SoNaR)', en: 'Rugi 1000 (SoNaR)' },
  licik15: { ms: 'Kaedah Licik 15', en: 'Licik 15 (M15)' },
};

function formatClockTime(timestampMs: number | null, lang: Language): string {
  if (timestampMs === null || !Number.isFinite(timestampMs)) return '—';
  return new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(timestampMs));
}

export const SignalEnginePanel: React.FC<SignalEnginePanelProps> = ({
  lang,
  symbol,
  timeframe,
  hasCandles,
  confluenceResult: result,
  trackedSignal,
  nowMs,
  selection,
  onChangeSelection,
  outcomeRecords,
  onResetOutcomes,
  tradingMode,
  onChangeTradingMode,
  isLossCooldownActive = false,
  lossCooldownRemainingMs = 0,
  nextCandleCloseRemainingMs = null,
  spreadPips = 0,
  liveMidPrice = null,
}) => {
  const t = getTranslations(lang);
  const meta = getSymbolMeta(symbol);
  const accuracy = calculateSignalAccuracyStats(outcomeRecords, timeframe);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const modeMenuRef = useRef<HTMLDivElement | null>(null);
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [simPosition, setSimPosition] = useState<SimulatedPosition | null>(null);

  useEffect(() => {
    setSimPosition(null);
  }, [symbol]);

  useEffect(() => {
    if (!modeMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (modeMenuRef.current && !modeMenuRef.current.contains(e.target as Node)) {
        setModeMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModeMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modeMenuOpen]);

  const activeModeMeta =
    SIGNAL_TRADING_MODES.find((m) => m.id === tradingMode) || SIGNAL_TRADING_MODES[0];
  const modeRequirementLabel = getTradingModeRequirementLabel(tradingMode, lang);

  const toggleCore = (id: CoreSignalId) => {
    const exists = selection.core.includes(id);
    if (exists) {
      onChangeSelection({
        ...selection,
        core: selection.core.filter((item) => item !== id),
      });
    } else if (selection.core.length < 5) {
      onChangeSelection({
        ...selection,
        core: [...selection.core, id],
      });
    }
  };

  const toggleScb = (id: ScbSignalId) => {
    const exists = selection.scb.includes(id);
    if (exists) {
      onChangeSelection({
        ...selection,
        scb: selection.scb.filter((item) => item !== id),
      });
    } else if (selection.scb.length < 3) {
      onChangeSelection({
        ...selection,
        scb: [...selection.scb, id],
      });
    }
  };

  const coreCount = selection.core.length;
  const scbCount = selection.scb.length;
  const coreValid = coreCount >= 3 && coreCount <= 5;
  const scbValid = scbCount >= 2 && scbCount <= 3;

  const isSignalActive =
    trackedSignal?.status === 'ACTIVE' &&
    (trackedSignal.direction === 'BUY' || trackedSignal.direction === 'SELL') &&
    trackedSignal.expiresAt !== null &&
    nowMs < trackedSignal.expiresAt;

  const displayDirection: 'BUY' | 'SELL' | 'NEUTRAL' = isSignalActive
    ? trackedSignal.direction!
    : 'NEUTRAL';

  const durationMs = trackedSignal?.durationMs || getSignalValidityDurationMs(timeframe);
  const remainingMs =
    isSignalActive && trackedSignal?.expiresAt !== null
      ? Math.max(0, trackedSignal.expiresAt - nowMs)
      : 0;
  const progressPct =
    isSignalActive && durationMs > 0
      ? Math.max(0, Math.min(100, (remainingMs / durationMs) * 100))
      : 0;

  // TP/SL cleared to null whenever signal is NOT actively valid
  const displayTpPrice = isSignalActive ? trackedSignal.tpPrice : null;
  const displaySlPrice = isSignalActive ? trackedSignal.slPrice : null;
  const displayTpPips = isSignalActive ? trackedSignal.tpPips : null;
  const displaySlPips = isSignalActive ? trackedSignal.slPips : null;

  // 3-Column Live Tracking Row (Entry Price | Live Spread-Adjusted Price | Closed Result)
  const isShowingLastClosed =
    !isSignalActive &&
    trackedSignal !== null &&
    trackedSignal.closedOutcome !== null &&
    trackedSignal.closedOutcome !== undefined;
  const trackedEntryDir: 'BUY' | 'SELL' | null = isSignalActive
    ? trackedSignal.direction
    : isShowingLastClosed
    ? trackedSignal.entryDirection ?? null
    : null;
  const trackedEntryPrice: number | null =
    isSignalActive || isShowingLastClosed ? trackedSignal?.entryPrice ?? null : null;
  const halfSpreadPrice = spreadPips > 0 ? (spreadPips * meta.pipSize) / 2 : 0;
  const halfSpreadPipsLabel = Number((spreadPips / 2).toFixed(3)).toString();
  const liveExitPrice: number | null =
    liveMidPrice !== null && Number.isFinite(liveMidPrice)
      ? trackedEntryDir === 'BUY'
        ? liveMidPrice - halfSpreadPrice
        : trackedEntryDir === 'SELL'
        ? liveMidPrice + halfSpreadPrice
        : liveMidPrice
      : null;
  const liveFloatingPips: number | null =
    isSignalActive &&
    trackedEntryDir !== null &&
    trackedEntryPrice !== null &&
    liveExitPrice !== null &&
    meta.pipSize > 0
      ? trackedEntryDir === 'BUY'
        ? (liveExitPrice - trackedEntryPrice) / meta.pipSize
        : (trackedEntryPrice - liveExitPrice) / meta.pipSize
      : null;
  const formatSignedPips = (pips: number | null): string => {
    if (pips === null || !Number.isFinite(pips)) return '—';
    const rounded = Number(pips.toFixed(1));
    const sign = rounded > 0 ? '+' : '';
    return `${sign}${rounded.toFixed(1)}p`;
  };

  const directionColorClass =
    displayDirection === 'BUY'
      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
      : displayDirection === 'SELL'
      ? 'border-rose-500/50 bg-rose-500/10 text-rose-300'
      : trackedSignal?.status === 'INVALIDATED'
      ? 'border-amber-500/40 bg-[#141A28] text-slate-300'
      : 'border-[#253047] bg-[#141A28] text-slate-300';

  const progressBarColor =
    displayDirection === 'BUY'
      ? progressPct < 20
        ? 'bg-amber-400'
        : 'bg-[#22c55e]'
      : displayDirection === 'SELL'
      ? progressPct < 20
        ? 'bg-amber-400'
        : 'bg-[#ef4444]'
      : 'bg-slate-600';

  const cooldownActive = isLossCooldownActive || lossCooldownRemainingMs > 0;
  const cooldownCountdownText = formatValidityCountdown(lossCooldownRemainingMs);
  const candleCloseCountdownText =
    nextCandleCloseRemainingMs !== null && nextCandleCloseRemainingMs > 0
      ? formatValidityCountdown(nextCandleCloseRemainingMs)
      : null;

  // Live real-time diagnostic reason whenever waiting so "Arah Isyarat" is NEVER silently stuck
  const waitingDiagnostic = (() => {
    if (isSignalActive) {
      return { text: t.signalStatusActive, tone: 'text-emerald-300', kind: 'active' as const };
    }
    if (!hasCandles) {
      return {
        text: lang === 'ms' ? 'Menunggu suapan data carta...' : 'Waiting for chart data...',
        tone: 'text-slate-400',
        kind: 'idle' as const,
      };
    }
    if (!result.isValidSelection) {
      return {
        text:
          (lang === 'ms' ? result.validationErrorMs : result.validationErrorEn) ||
          t.validationIncompleteMsg,
        tone: 'text-rose-300',
        kind: 'blocked' as const,
      };
    }
    if (cooldownActive) {
      return {
        text:
          lang === 'ms'
            ? `Cooldown aktif: ${cooldownCountdownText}`
            : `Cooldown active: ${cooldownCountdownText}`,
        tone: 'text-amber-300',
        kind: 'cooldown' as const,
      };
    }
    if (result.filterReasonCode) {
      const reason = lang === 'ms' ? result.filterReasonMs : result.filterReasonEn;
      return {
        text: reason || t.signalStatusIdle,
        tone:
          result.filterReasonCode === 'LOW_RR' || result.filterReasonCode === 'OPPOSING_VOTE'
            ? 'text-amber-300'
            : 'text-slate-300',
        kind: 'filtered' as const,
      };
    }
    if (result.direction === 'BUY' || result.direction === 'SELL') {
      const dirReadyMs = `${result.direction} siap`;
      const dirReadyEn = `${result.direction} ready`;
      return {
        text:
          lang === 'ms'
            ? candleCloseCountdownText
              ? `Menunggu lilin tutup (${candleCloseCountdownText} · ${dirReadyMs})`
              : `Menunggu lilin tutup (${dirReadyMs})`
            : candleCloseCountdownText
            ? `Waiting for candle close (${candleCloseCountdownText} · ${dirReadyEn})`
            : `Waiting for candle close (${dirReadyEn})`,
        tone: 'text-blue-300',
        kind: 'waiting_close' as const,
      };
    }
    return {
      text:
        lang === 'ms'
          ? candleCloseCountdownText
            ? `Menunggu lilin tutup (${candleCloseCountdownText})`
            : 'Menunggu lilin tutup'
          : candleCloseCountdownText
          ? `Waiting for candle close (${candleCloseCountdownText})`
          : 'Waiting for candle close',
      tone: 'text-slate-300',
      kind: 'waiting_close' as const,
    };
  })();

  const validityStatusText = waitingDiagnostic.text;
  const validityStatusTone = waitingDiagnostic.tone;

  const lastOutcomeSummary =
    !isSignalActive &&
    trackedSignal &&
    (trackedSignal.status === 'INVALIDATED' ||
      trackedSignal.invalidationCode === 'TP_HIT' ||
      trackedSignal.invalidationCode === 'MIN_5_PROFIT' ||
      trackedSignal.status === 'EXPIRED')
      ? (lang === 'ms' ? trackedSignal.invalidationReasonMs : trackedSignal.invalidationReasonEn)
      : null;

  const plBadgeClass =
    accuracy.tone === 'green'
      ? 'bg-[#22c55e]/15 border-[#22c55e]/50 text-[#22c55e]'
      : accuracy.tone === 'amber'
      ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
      : accuracy.tone === 'red'
      ? 'bg-[#ef4444]/15 border-[#ef4444]/50 text-[#ef4444]'
      : 'bg-[#161C2C] border-[#253047] text-slate-300';

  const formatPrice = (price: number | null) =>
    price !== null && Number.isFinite(price) ? price.toFixed(meta.decimals) : '—';

  return (
    <div className="h-full overflow-y-auto terminal-scroll bg-[#0B0E14] p-3 sm:p-5 space-y-4">
      {/* Header Context Bar */}
      <div className="rounded-xl bg-[#111622] border border-[#1E2638] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Activity className="w-4 h-4 text-blue-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
              {t.signalEngineTitle}
            </h2>
            <span className="px-2 py-0.5 rounded bg-[#161C2C] border border-[#253047] text-[11px] font-mono-tabular font-semibold text-blue-300 whitespace-nowrap">
              {meta.displaySymbol} · {timeframe}
            </span>
            {result.currentPrice !== null && (
              <span className="px-2 py-0.5 rounded bg-[#0B0E14] border border-[#1E2638] text-[11px] font-mono-tabular font-semibold text-slate-200 whitespace-nowrap">
                {formatPrice(result.currentPrice)}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">{t.signalEngineSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeSelection(DEFAULT_SIGNAL_SELECTION)}
            className="min-h-[38px] px-3 rounded-lg bg-[#161C2C] hover:bg-[#1E2638] border border-[#253047] text-xs font-medium text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>{t.resetSelectionBtn}</span>
          </button>

          {/* Trading Mode Dropdown Selector (Scalper | Risky | Intraday) */}
          <div ref={modeMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setModeMenuOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={modeMenuOpen}
              aria-label={lang === 'ms' ? 'Mod Dagangan' : 'Trading Mode'}
              className="min-h-[38px] px-3 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/60 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <span>{activeModeMeta.label}</span>
              <span className="text-[10px] font-mono-tabular text-blue-300">
                {activeModeMeta.thresholdExpr}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-blue-300 transition-transform ${
                  modeMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {modeMenuOpen && (
              <div
                role="listbox"
                aria-label={lang === 'ms' ? 'Pilih Mod Dagangan' : 'Select Trading Mode'}
                className="absolute right-0 mt-1.5 w-56 sm:w-60 max-w-[calc(100vw-2rem)] rounded-xl bg-[#111622] border border-[#253047] shadow-2xl overflow-hidden z-30 divide-y divide-[#1E2638]/70"
              >
                {SIGNAL_TRADING_MODES.map((modeOption) => {
                  const isSelected = modeOption.id === tradingMode;
                  return (
                    <button
                      key={modeOption.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChangeTradingMode(modeOption.id);
                        setModeMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2.5 text-left flex items-start justify-between gap-2.5 transition-colors ${
                        isSelected
                          ? 'bg-blue-600/20 hover:bg-blue-600/25'
                          : 'hover:bg-[#161C2C]'
                      }`}
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <span
                          className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                            isSelected
                              ? 'bg-blue-600 border-blue-400 text-white'
                              : 'bg-[#0B0E14] border-[#2A354D] text-transparent'
                          }`}
                        >
                          <Check className="w-2.5 h-2.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-xs font-semibold ${
                                isSelected ? 'text-white' : 'text-slate-100'
                              }`}
                            >
                              {modeOption.label}
                            </span>
                            {modeOption.id === 'scalper' && (
                              <span className="px-1.5 py-0.2 rounded bg-blue-500/20 border border-blue-400/40 text-[9px] font-semibold text-blue-300">
                                {lang === 'ms' ? 'Lalai' : 'Default'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 leading-snug mt-0.5">
                            {lang === 'ms' ? modeOption.descMs : modeOption.descEn}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono-tabular font-semibold text-blue-300 shrink-0 mt-0.5">
                        {modeOption.thresholdExpr}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Compact Simulator Trigger Button */}
          <button
            type="button"
            onClick={() => setSimulatorOpen(true)}
            className="min-h-[38px] px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-xs font-semibold text-amber-200 flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>{lang === 'ms' ? 'Simulasi' : 'Simulate'}</span>
            {simPosition && (
              <span
                className={`w-2 h-2 rounded-full animate-pulse ${
                  simPosition.direction === 'BUY' ? 'bg-emerald-400' : 'bg-rose-400'
                }`}
              />
            )}
          </button>
        </div>
      </div>

      {/* Minimalist Signal Accuracy (%PL) Performance Table (Rolling FIFO per Timeframe) */}
      <div className="rounded-xl bg-[#111622] border border-[#1E2638] overflow-hidden">
        <div className="px-3.5 py-2 border-b border-[#1E2638] bg-[#0F141F] flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 truncate">
              {t.plTableTitle}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#161C2C] border border-[#253047] text-[10px] font-mono-tabular font-semibold text-blue-300 shrink-0">
              {timeframe}
            </span>
            <span
              className="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/35 text-[10px] font-mono-tabular font-semibold text-emerald-300 whitespace-nowrap shrink-0"
              title={
                lang === 'ms'
                  ? 'Tutup pada sasaran TP/SL penuh semasa aktif; apabila tempoh 75% tamat, untung ≥ +5 pip dikira PROFIT & rugi ≤ -5 pip dikira LOSS'
                  : 'Closes on full TP/SL while active; at 75% expiry, floating ≥ +5 pips counts as PROFIT & ≤ -5 pips counts as LOSS'
              }
            >
              {lang === 'ms' ? 'TP/SL Penuh (Tamat: ±5 pip)' : 'Full TP/SL (Expiry: ±5 pip)'}
            </span>
            <span
              className={`px-1.5 py-0.5 rounded border text-[10px] font-mono-tabular font-semibold whitespace-nowrap shrink-0 ${
                spreadPips > 0
                  ? 'bg-white/10 border-white/25 text-white'
                  : 'bg-[#161C2C] border-[#253047] text-slate-400'
              }`}
            >
              {spreadPips > 0 ? `${t.spreadActiveBadge}: ${spreadPips} pip` : t.spreadOffBadge}
            </span>
          </div>
          <button
            type="button"
            onClick={onResetOutcomes}
            disabled={accuracy.total === 0}
            title={t.plResetTitle}
            aria-label={t.plResetTitle}
            className="min-h-[26px] px-2 rounded border border-[#253047] bg-[#161C2C] hover:bg-[#1E2638] text-[10px] font-medium text-slate-400 hover:text-white flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t.plResetBtn}</span>
          </button>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="border-b border-[#1E2638]/70 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-1.5 px-2 font-medium">{t.plColProfit}</th>
                <th className="py-1.5 px-2 font-medium">{t.plColLoss}</th>
                <th className="py-1.5 px-2 font-medium">{t.plColAccuracy}</th>
                <th className="py-1.5 px-2 font-medium">{t.plColRecord}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="font-mono-tabular text-sm sm:text-base">
                <td className="py-2 px-2 font-bold text-[#22c55e]">{accuracy.profitCount}</td>
                <td className="py-2 px-2 font-bold text-[#ef4444]">{accuracy.lossCount}</td>
                <td className="py-2 px-2">
                  <span
                    className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded border text-xs sm:text-sm font-bold ${plBadgeClass}`}
                  >
                    {accuracy.winRateLabel}
                  </span>
                </td>
                <td className="py-2 px-2 text-xs sm:text-sm font-semibold text-slate-200 whitespace-nowrap">
                  {accuracy.total} / {accuracy.maxLimit}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Thin dual-color horizontal progress bar (Green = Profit %, Red = Loss %) */}
        <div className="px-3.5 pb-2.5 pt-0.5">
          <div className="h-1.5 w-full rounded-full bg-[#1E2638] overflow-hidden flex">
            {accuracy.total > 0 && (
              <>
                <div
                  className="h-full bg-[#22c55e] transition-[width] duration-300"
                  style={{ width: `${accuracy.winRatePct}%` }}
                />
                <div
                  className="h-full bg-[#ef4444] transition-[width] duration-300"
                  style={{ width: `${accuracy.lossRatePct}%` }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Automatic News Guard Banner */}
      {result.newsGuard.active && result.newsGuard.event && (
        <div className="rounded-xl border border-amber-500/60 bg-amber-500/10 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-amber-200">
                  {t.newsGuardTitle}: {result.newsGuard.event.currency} —{' '}
                  {result.newsGuard.event.event}
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[10px] font-mono-tabular font-bold text-amber-200 uppercase whitespace-nowrap">
                  {t.cautiousNewsBadge}
                </span>
              </div>
              <p className="text-xs text-amber-100/90 font-mono-tabular">
                {result.newsGuard.phase === 'PRE_NEWS'
                  ? `${t.newsGuardPreBody} ${result.newsGuard.countdownLabel}`
                  : `${t.newsGuardPostBody} (${result.newsGuard.countdownLabel})`}{' '}
                — {t.newsGuardRiskNote}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Strict 2–3 Validation Blocker Alert */}
      {!result.isValidSelection && (
        <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-3.5 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <p className="font-semibold text-rose-200">
              {lang === 'ms' ? result.validationErrorMs : result.validationErrorEn}
            </p>
            <p className="text-rose-200/80">{t.validationIncompleteMsg}</p>
          </div>
        </div>
      )}

      {/* Main Signal Output Card */}
      <div className="space-y-2.5">
        {/* Direction, Strict 75% Validity Timer & Invalidation Guard Log */}
        <div
          className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${directionColorClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold opacity-80">
              {t.signalDirectionLabel}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {isSignalActive && trackedSignal?.isLateChasing && (
                <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-[10px] font-semibold text-amber-200 flex items-center gap-1 whitespace-nowrap">
                  <AlertTriangle className="w-3 h-3 text-amber-300 shrink-0" />
                  <span>{t.signalLateWarningBadge}</span>
                </span>
              )}
              {result.newsGuard.cautiousMode && (
                <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[10px] font-semibold text-amber-200 whitespace-nowrap">
                  {t.cautiousNewsBadge}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {displayDirection === 'BUY' ? (
              <ArrowUpRight className="w-7 h-7 text-[#22c55e] shrink-0" />
            ) : displayDirection === 'SELL' ? (
              <ArrowDownRight className="w-7 h-7 text-[#ef4444] shrink-0" />
            ) : (
              <Minus className="w-7 h-7 text-slate-400 shrink-0" />
            )}
            <div className="text-lg sm:text-xl font-bold tracking-tight font-mono-tabular leading-tight">
              {!hasCandles
                ? '—'
                : displayDirection === 'NEUTRAL'
                ? t.signalWaitingNew
                : displayDirection}
            </div>
          </div>

          {/* 75% Validity Timestamps & Live Countdown */}
          <div className="rounded-lg bg-[#0B0E14]/60 border border-white/10 p-2.5 space-y-2">
            <div className="grid grid-cols-3 gap-2 text-[10px] font-mono-tabular">
              <div>
                <span className="block text-slate-400">{t.signalGeneratedAtLabel}</span>
                <span className="font-semibold text-slate-100">
                  {isSignalActive ? formatClockTime(trackedSignal.signalTimestamp, lang) : '—'}
                </span>
              </div>
              <div>
                <span className="block text-slate-400">{t.signalExpiresAtLabel}</span>
                <span className="font-semibold text-slate-100">
                  {isSignalActive ? formatClockTime(trackedSignal.expiresAt, lang) : '—'}
                </span>
              </div>
              <div className="text-right">
                <span className="block text-slate-400">{t.signalRemainingLabel}</span>
                <span
                  className={`font-bold ${
                    isSignalActive
                      ? progressPct < 20
                        ? 'text-amber-300'
                        : displayDirection === 'BUY'
                        ? 'text-[#22c55e]'
                        : 'text-[#ef4444]'
                      : 'text-slate-400'
                  }`}
                >
                  {isSignalActive ? formatValidityCountdown(remainingMs) : '00:00'}
                </span>
              </div>
            </div>

            {/* Shrinking Horizontal Progress Bar */}
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${progressBarColor}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Live Diagnostic / Validity Status Line */}
            <div className="flex items-start gap-1.5 text-[11px] leading-snug pt-0.5">
              {isSignalActive ? (
                <ShieldCheck className="w-3.5 h-3.5 text-[#22c55e] shrink-0 mt-0.5" />
              ) : waitingDiagnostic.kind === 'blocked' ? (
                <ShieldX className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              ) : waitingDiagnostic.kind === 'cooldown' ||
                result.filterReasonCode === 'LOW_RR' ||
                result.filterReasonCode === 'OPPOSING_VOTE' ? (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              ) : waitingDiagnostic.kind === 'waiting_close' ? (
                <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
              ) : (
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              )}
              <span className="min-w-0">
                <span className="text-slate-400 font-medium">{t.signalValidityStatusLabel}: </span>
                <span className={`font-semibold ${validityStatusTone}`}>{validityStatusText}</span>
              </span>
            </div>

            {lastOutcomeSummary && (
              <div
                className={`flex items-start gap-1.5 px-2 py-1 rounded border text-[10px] leading-snug ${
                  trackedSignal?.invalidationCode === 'TP_HIT' ||
                  trackedSignal?.invalidationCode === 'MIN_5_PROFIT'
                    ? 'bg-[#22c55e]/10 border-[#22c55e]/35 text-[#22c55e]'
                    : trackedSignal?.status === 'INVALIDATED'
                    ? 'bg-rose-500/10 border-rose-500/35 text-rose-300'
                    : 'bg-[#161C2C]/80 border-[#253047] text-slate-400'
                }`}
              >
                {trackedSignal?.invalidationCode === 'TP_HIT' ||
                trackedSignal?.invalidationCode === 'MIN_5_PROFIT' ? (
                  <ShieldCheck className="w-3 h-3 shrink-0 mt-0.5" />
                ) : trackedSignal?.status === 'INVALIDATED' ? (
                  <ShieldX className="w-3 h-3 shrink-0 mt-0.5" />
                ) : (
                  <Clock className="w-3 h-3 shrink-0 mt-0.5" />
                )}
                <span className="min-w-0">{lastOutcomeSummary}</span>
              </div>
            )}

            {cooldownActive && !isSignalActive && (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-amber-500/15 border border-amber-400/50 text-[11px] font-mono-tabular font-semibold text-amber-200">
                <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  {lang === 'ms'
                    ? `Menyejuk (Cooldown): ${cooldownCountdownText} selepas LOSS`
                    : `Cooldown: ${cooldownCountdownText} after LOSS`}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs font-mono-tabular">
            <span className="font-semibold">
              {!hasCandles
                ? t.signalWaitingData
                : `${result.agreeCount} / ${result.totalSelected} ${t.signalAgreeSuffix}`}
            </span>
            {hasCandles && (
              <span className="text-[11px] opacity-85">
                B:{result.buyCount} · S:{result.sellCount} · N:{result.neutralCount} ·{' '}
                <span className="text-blue-300 font-semibold">{modeRequirementLabel}</span>
              </span>
            )}
          </div>
          {hasCandles && !isSignalActive && (
            <div className="text-[10px] text-slate-400 flex items-center justify-between gap-2">
              <span>
                {cooldownActive
                  ? lang === 'ms'
                    ? `Rehat ${timeframe === '1m' || timeframe === '5m' ? 2 : 1} lilin selepas LOSS`
                    : `${timeframe === '1m' || timeframe === '5m' ? 2 : 1}-candle cooldown after LOSS`
                  : lang === 'ms'
                  ? 'Disahkan pada penutupan lilin · Min R:R 1:1.5'
                  : 'Confirmed on candle close · Min R:R 1:1.5'}
              </span>
              {result.filterReasonCode === 'LOW_RR' && result.rrRatio !== null && (
                <span className="text-amber-300 font-mono-tabular shrink-0">
                  1:{result.rrRatio.toFixed(2)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* 3-Column Live Tracking Row: Entry Price | Live Price (Spread) | Closed Result */}
        <div className="grid grid-cols-3 gap-2">
          {/* Box 1: HARGA MASUK */}
          <div
            className={`rounded-lg bg-[#111622] border border-[#1E2638] p-2.5 text-center flex flex-col justify-between gap-1 min-w-0 ${
              isShowingLastClosed ? 'opacity-80' : ''
            }`}
          >
            <div className="flex items-center justify-center gap-1 min-w-0">
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold text-slate-400 truncate">
                {lang === 'ms' ? 'HARGA MASUK' : 'ENTRY PRICE'}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-bold font-mono-tabular text-white truncate">
              {trackedEntryPrice !== null ? formatPrice(trackedEntryPrice) : '—'}
            </div>
            <div className="text-[10px] font-mono-tabular leading-tight truncate">
              {trackedEntryDir ? (
                <span
                  className={
                    trackedEntryDir === 'BUY' ? 'text-emerald-400/90' : 'text-rose-400/90'
                  }
                >
                  {trackedEntryDir === 'BUY' ? 'BUY (Ask)' : 'SELL (Bid)'}
                </span>
              ) : (
                <span className="text-slate-500">-</span>
              )}
              {isShowingLastClosed && (
                <span className="block text-[9px] text-slate-500">
                  {lang === 'ms' ? 'Terakhir' : 'Last'}
                </span>
              )}
            </div>
          </div>

          {/* Box 2: HARGA SEMASA */}
          <div
            className={`rounded-lg bg-[#111622] border border-[#1E2638] p-2.5 text-center flex flex-col justify-between gap-1 min-w-0 ${
              isShowingLastClosed ? 'opacity-80' : ''
            }`}
          >
            <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold text-slate-400 truncate">
              {lang === 'ms' ? 'HARGA SEMASA' : 'LIVE PRICE'}
            </span>
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs sm:text-sm font-bold font-mono-tabular text-white truncate">
                {liveExitPrice !== null ? formatPrice(liveExitPrice) : '—'}
              </div>
              {liveFloatingPips !== null && (
                <div
                  className={`text-[10px] font-mono-tabular font-semibold leading-none ${
                    liveFloatingPips >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {formatSignedPips(liveFloatingPips)}
                </div>
              )}
            </div>
            <div className="text-[9px] sm:text-[10px] font-mono-tabular text-slate-400 leading-tight truncate">
              {trackedEntryDir === 'BUY'
                ? spreadPips > 0
                  ? `Bid (-${halfSpreadPipsLabel}p)`
                  : 'Bid (0p)'
                : trackedEntryDir === 'SELL'
                ? spreadPips > 0
                  ? `Ask (+${halfSpreadPipsLabel}p)`
                  : 'Ask (0p)'
                : liveMidPrice !== null
                ? spreadPips > 0
                  ? `Mid (±${halfSpreadPipsLabel}p)`
                  : 'Mid'
                : '-'}
            </div>
          </div>

          {/* Box 3: HASIL TUTUP */}
          <div
            className={`rounded-lg bg-[#111622] border p-2.5 text-center flex flex-col justify-between gap-1 min-w-0 ${
              isShowingLastClosed && trackedSignal?.closedOutcome === 'PROFIT'
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : isShowingLastClosed && trackedSignal?.closedOutcome === 'LOSS'
                ? 'border-rose-500/40 bg-rose-500/5'
                : 'border-[#1E2638]'
            }`}
          >
            <div className="flex items-center justify-center gap-1 min-w-0">
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold text-slate-400 truncate">
                {lang === 'ms' ? 'HASIL TUTUP' : 'CLOSED'}
              </span>
            </div>

            {isSignalActive ? (
              <>
                <div className="text-xs sm:text-sm font-semibold text-blue-300 animate-pulse truncate">
                  {lang === 'ms' ? 'Aktif...' : 'Active...'}
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono-tabular text-slate-500 truncate">
                  -
                </div>
              </>
            ) : isShowingLastClosed && trackedSignal ? (
              <>
                <div className="flex items-center justify-center gap-1 flex-wrap">
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[9px] font-mono-tabular font-bold leading-none ${
                      trackedSignal.closedOutcome === 'PROFIT'
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : trackedSignal.closedOutcome === 'LOSS'
                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                        : 'bg-slate-600/30 border-slate-500/50 text-slate-300'
                    }`}
                  >
                    {trackedSignal.closedOutcome}
                  </span>
                  {(lang === 'ms'
                    ? trackedSignal.closedReasonTagMs
                    : trackedSignal.closedReasonTagEn) && (
                    <span className="text-[9px] font-medium text-slate-400 truncate">
                      {lang === 'ms'
                        ? trackedSignal.closedReasonTagMs
                        : trackedSignal.closedReasonTagEn}
                    </span>
                  )}
                </div>
                <div className="leading-tight min-w-0">
                  <div className="text-[10px] sm:text-[11px] font-bold font-mono-tabular text-slate-100 truncate">
                    {formatPrice(trackedSignal.closedPrice ?? null)}
                  </div>
                  <div
                    className={`text-[10px] font-mono-tabular font-semibold truncate ${
                      trackedSignal.closedOutcome === 'PROFIT'
                        ? 'text-emerald-400'
                        : trackedSignal.closedOutcome === 'LOSS'
                        ? 'text-rose-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {formatSignedPips(trackedSignal.closedPips ?? null)}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="text-xs sm:text-sm font-bold font-mono-tabular text-slate-400">
                  —
                </div>
                <div className="text-[10px] font-mono-tabular text-slate-500">-</div>
              </>
            )}
          </div>
        </div>

        {/* Cadangan TP & Cadangan SL (2-Column Horizontal Grid) */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Cadangan TP */}
          <div className="rounded-xl bg-[#111622] border border-[#1E2638] p-3 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold text-slate-400 truncate">
                {t.suggestedTpLabel}
              </span>
              <span className="text-[11px] font-mono-tabular font-semibold text-emerald-400 whitespace-nowrap shrink-0">
                {displayTpPips !== null ? `+${displayTpPips} pips` : '—'}
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono-tabular text-white truncate">
              {formatPrice(displayTpPrice)}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 pt-2 border-t border-[#1E2638] flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5">
              <span className="min-w-0">
                {result.newsGuard.active && displayTpPips !== null
                  ? t.newsGuardCappedNote
                  : result.atrPips !== null
                  ? `ATR: ${result.atrPips.toFixed(1)} pips`
                  : t.signalWaitingData}
              </span>
              {isSignalActive && (
                <span className="font-mono-tabular text-slate-300 whitespace-nowrap shrink-0">
                  {trackedSignal.progressToTpPct}% → TP
                </span>
              )}
            </div>
          </div>

          {/* Cadangan SL */}
          <div className="rounded-xl bg-[#111622] border border-[#1E2638] p-3 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold text-slate-400 truncate">
                {t.suggestedSlLabel}
              </span>
              <span className="text-[11px] font-mono-tabular font-semibold text-rose-400 whitespace-nowrap shrink-0">
                {displaySlPips !== null ? `-${displaySlPips} pips` : '—'}
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono-tabular text-white truncate">
              {formatPrice(displaySlPrice)}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 font-mono-tabular pt-2 border-t border-[#1E2638] flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5">
              <span className="whitespace-nowrap">
                {displayTpPips !== null && displaySlPips !== null && displaySlPips > 0
                  ? `R:R ≈ 1 : ${(displayTpPips / displaySlPips).toFixed(2)}`
                  : 'R:R —'}
              </span>
              {isSignalActive && trackedSignal.entryPrice !== null && (
                <span className="text-slate-300 whitespace-nowrap shrink-0">
                  @ {formatPrice(trackedSignal.entryPrice)}
                  {spreadPips > 0 && (
                    <span className="text-slate-500 ml-1">
                      ({trackedSignal.direction === 'BUY' ? 'Ask' : 'Bid'})
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Selected Indicator Vote Breakdown (Minimalist 3-Column Color-Coded Grid) */}
      {result.votes.length > 0 && (() => {
        const coreVotes = result.votes.filter((v) => v.group === 'core');
        const scbVotes = result.votes.filter((v) => v.group === 'scb');

        const renderVoteBox = (v: (typeof result.votes)[number]) => {
          const boxToneClass =
            v.vote === 'BUY'
              ? 'bg-emerald-600/25 border-emerald-500/70 text-emerald-100'
              : v.vote === 'SELL'
              ? 'bg-rose-600/25 border-rose-500/70 text-rose-100'
              : 'bg-slate-700/40 border-slate-500/50 text-slate-200';
          const shortName =
            SHORT_INDICATOR_LABELS[v.id] ?? (lang === 'ms' ? v.nameMs : v.nameEn);

          return (
            <div
              key={`${v.group}_${v.id}`}
              title={lang === 'ms' ? `${v.nameMs} — ${v.reasonMs}` : `${v.nameEn} — ${v.reasonEn}`}
              className={`rounded-lg border px-2 py-2 flex flex-col items-center justify-center text-center min-w-0 transition-colors ${boxToneClass}`}
            >
              <span className="text-xs font-semibold leading-tight truncate max-w-full">
                {shortName}
              </span>
              <span className="text-[10px] font-mono-tabular font-bold uppercase tracking-wider opacity-85 mt-0.5">
                {v.vote}
              </span>
            </div>
          );
        };

        return (
          <div className="rounded-xl bg-[#111622] border border-[#1E2638] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#1E2638] bg-[#0F141F] flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                {t.breakdownTitle}
              </h3>
              <div className="flex items-center gap-2 text-[11px] font-mono-tabular shrink-0">
                <span className={coreValid ? 'text-emerald-400' : 'text-amber-400'}>
                  {t.coreCounterPrefix}: {coreCount}/5 {t.selectedCounterLabel}
                </span>
                <span className="text-slate-600">·</span>
                <span className={scbValid ? 'text-emerald-400' : 'text-amber-400'}>
                  {t.scbCounterPrefix}: {scbCount}/3 {t.selectedCounterLabel}
                </span>
              </div>
            </div>

            <div className="p-3 sm:p-3.5 space-y-3">
              {coreVotes.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {t.coreCounterPrefix.toUpperCase()}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {coreVotes.map(renderVoteBox)}
                  </div>
                </div>
              )}

              {scbVotes.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {t.scbCounterPrefix.toUpperCase()}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {scbVotes.map(renderVoteBox)}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Two Separate Multi-Select Sections (Core 3–5, SCB 2–3) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 pb-4">
        {/* Section 1: Penunjuk Teras (10) */}
        <section className="rounded-xl bg-[#111622] border border-[#1E2638] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1E2638] bg-[#0F141F] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white">
                {t.signalCoreSectionTitle}
              </h3>
              <p className="text-[11px] text-slate-400">{t.validationRuleNote}</p>
            </div>
            <span
              className={`px-2.5 py-1 rounded border text-[11px] font-mono-tabular font-semibold whitespace-nowrap ${
                coreValid
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
              }`}
            >
              {t.coreCounterPrefix}: {coreCount}/5 {t.selectedCounterLabel}
            </span>
          </div>
          <div className="p-3 grid grid-cols-2 gap-2">
            {CORE_SIGNAL_OPTIONS.map((opt) => {
              const checked = selection.core.includes(opt.id);
              const disabled = !checked && coreCount >= 5;
              const cardName =
                CARD_INDICATOR_LABELS[opt.id]?.[lang] ?? (lang === 'ms' ? opt.nameMs : opt.nameEn);
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  title={lang === 'ms' ? opt.nameMs : opt.nameEn}
                  onClick={() => toggleCore(opt.id)}
                  className={`min-h-[48px] px-2.5 py-2 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors ${
                    checked
                      ? 'border-blue-500 bg-blue-600/20 text-white'
                      : disabled
                      ? 'border-slate-700/60 bg-slate-800/40 text-slate-400 opacity-45 cursor-not-allowed'
                      : 'border-slate-700/60 bg-slate-800/40 text-slate-300 hover:border-slate-500/80 hover:text-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold leading-tight line-clamp-2">
                      {cardName}
                    </div>
                    <div className="text-[10px] font-mono-tabular opacity-70 mt-0.5 truncate">
                      {opt.recommendedTf}
                    </div>
                  </div>
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-blue-500 border-blue-400 text-white'
                        : 'bg-[#0B0E14]/70 border-slate-600/80 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Penunjuk SCB (22) */}
        <section className="rounded-xl bg-[#111622] border border-[#1E2638] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1E2638] bg-[#0F141F] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white">
                {t.signalScbSectionTitle}
              </h3>
              <p className="text-[11px] text-slate-400">{t.validationRuleNote}</p>
            </div>
            <span
              className={`px-2.5 py-1 rounded border text-[11px] font-mono-tabular font-semibold whitespace-nowrap ${
                scbValid
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
              }`}
            >
              {t.scbCounterPrefix}: {scbCount}/3 {t.selectedCounterLabel}
            </span>
          </div>
          <div className="p-3 grid grid-cols-2 gap-2">
            {SCB_SIGNAL_OPTIONS.map((opt) => {
              const checked = selection.scb.includes(opt.id);
              const disabled = !checked && scbCount >= 3;
              const cardName =
                CARD_INDICATOR_LABELS[opt.id]?.[lang] ?? (lang === 'ms' ? opt.nameMs : opt.nameEn);
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  title={lang === 'ms' ? opt.nameMs : opt.nameEn}
                  onClick={() => toggleScb(opt.id)}
                  className={`min-h-[48px] px-2.5 py-2 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors ${
                    checked
                      ? 'border-blue-500 bg-blue-600/20 text-white'
                      : disabled
                      ? 'border-slate-700/60 bg-slate-800/40 text-slate-400 opacity-45 cursor-not-allowed'
                      : 'border-slate-700/60 bg-slate-800/40 text-slate-300 hover:border-slate-500/80 hover:text-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold leading-tight line-clamp-2">
                      {cardName}
                    </div>
                    <div className="text-[10px] font-mono-tabular opacity-70 mt-0.5 truncate">
                      {opt.recommendedTf}
                    </div>
                  </div>
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-blue-500 border-blue-400 text-white'
                        : 'bg-[#0B0E14]/70 border-slate-600/80 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Floating Isolated Trade Simulator Modal */}
      <SignalSimulatorModal
        lang={lang}
        isOpen={simulatorOpen}
        symbol={symbol}
        headerSpreadPips={spreadPips}
        liveMidPrice={liveMidPrice}
        activePosition={simPosition}
        onChangePosition={setSimPosition}
        onClose={() => setSimulatorOpen(false)}
      />
    </div>
  );
};
