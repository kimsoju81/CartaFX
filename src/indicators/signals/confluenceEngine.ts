import {
  CalendarEvent,
  Candle,
  ConfluenceSignalResult,
  CoreIndicatorSettings,
  CoreSignalId,
  IndicatorSignalVote,
  NewsGuardStatus,
  ScbSignalId,
  SignalSelectionConfig,
  SignalTradingMode,
  SignalVoteDirection,
  WatchlistSymbolId,
} from '../../types/market';
import {
  calculateAlligator,
  calculateAndrewsPitchfork,
  calculateAsianBreakout,
  calculateATR,
  calculateAutoFib,
  calculateBollingerBands,
  calculateCaReS,
  calculateGapTrading,
  calculateIchimoku,
  calculateKaedah00ke08,
  calculateKaedah00ke12,
  calculateKaedah150,
  calculateKaedahMalas,
  calculateLicik15,
  calculateLilinAmerika3,
  calculateLilinBritish4,
  calculateLilinJepun4,
  calculateLondonBreakout,
  calculateMACD,
  calculateMovingAverage,
  calculatePivotH1,
  calculateRSI,
  calculateRugi1000,
  calculateSehariSemalam,
  calculateSenandungSemalam,
  calculateSeparuhSemalam,
  calculateStochastic,
  calculateSubuhIsnin,
  calculateSundayBar,
  calculateTripleBreakout,
  calculateUsBreakout,
  calculateXlitangMalas,
  getPipSize,
} from '../core';
import { doesEventMatchSymbol, formatCountdownLabel } from '../../services/calendarFeed';
import { detectChartPattern } from '../../utils/chartPatterns';
import { detectCandlestickPattern } from '../../utils/candlestickPatterns';

export interface SignalIndicatorOption<T extends string> {
  id: T;
  nameMs: string;
  nameEn: string;
  recommendedTf: string;
}

export const CORE_SIGNAL_OPTIONS: SignalIndicatorOption<CoreSignalId>[] = [
  { id: 'ma', nameMs: 'Moving Average (SMA / EMA / LWMA)', nameEn: 'Moving Average (SMA / EMA / LWMA)', recommendedTf: 'Semua' },
  { id: 'rsi', nameMs: 'RSI (Relative Strength Index)', nameEn: 'RSI (Relative Strength Index)', recommendedTf: '15m / 1H' },
  { id: 'macd', nameMs: 'MACD (5, 13, 2 / Praset SCB)', nameEn: 'MACD (5, 13, 2 / SCB Preset)', recommendedTf: '5m / 4H' },
  { id: 'bb', nameMs: 'Bollinger Bands (20, 2)', nameEn: 'Bollinger Bands (20, 2)', recommendedTf: '1H / 4H' },
  { id: 'stoch', nameMs: 'Stochastic Oscillator (%K, %D)', nameEn: 'Stochastic Oscillator (%K, %D)', recommendedTf: '15m / 4H' },
  { id: 'atr', nameMs: 'ATR (Purata Julat Sebenar)', nameEn: 'ATR (Average True Range)', recommendedTf: 'Semua' },
  { id: 'ichimoku', nameMs: 'Ichimoku Cloud', nameEn: 'Ichimoku Cloud', recommendedTf: '1H / 4H' },
  { id: 'alligator', nameMs: 'Alligator (EMA 50/13/4)', nameEn: 'Alligator (EMA 50/13/4)', recommendedTf: '4H' },
  { id: 'autoFib', nameMs: 'Fibonacci Automatik (H1/D1)', nameEn: 'Auto Fibonacci (H1/D1)', recommendedTf: '1H / 1D' },
  { id: 'andrewsPitchfork', nameMs: 'Serampang Andrews (AML)', nameEn: "Andrews' Pitchfork (AML)", recommendedTf: '1H / 4H' },
  { id: 'chartPatterns', nameMs: 'Chart Patterns (25 Corak Klasik)', nameEn: 'Chart Patterns (25 Classic Patterns)', recommendedTf: '15m / 4H' },
  { id: 'candlestickPatterns', nameMs: 'Candlestick Patterns (Paten Lilin)', nameEn: 'Candlestick Patterns (1–5 Bars)', recommendedTf: '5m / 4H' },
];

export const SCB_SIGNAL_OPTIONS: SignalIndicatorOption<ScbSignalId>[] = [
  { id: 'gapTrading', nameMs: 'Asas Dagang Jurang (Gap)', nameEn: 'Gap Trading (Weekend Gap)', recommendedTf: '1H / 4H' },
  { id: 'sundayBar', nameMs: 'Bar Ahad (Sunday Bar)', nameEn: 'Sunday Bar (Monday Asia)', recommendedTf: '4H / 1D' },
  { id: 'pivotH1', nameMs: 'Strategi Pemusatan (Pivot H1)', nameEn: 'H1 Pivot Strategy', recommendedTf: '1H' },
  { id: 'tripleBreakout', nameMs: 'Letusan Kembar Tiga (TBO)', nameEn: 'Triple Break Out (TBO)', recommendedTf: '1H' },
  { id: 'asianBreakout', nameMs: 'Letusan Asia (ABO)', nameEn: 'Asian Breakout (ABO)', recommendedTf: '1H' },
  { id: 'londonBreakout', nameMs: 'Letusan London (LBO)', nameEn: 'London Breakout (LBO)', recommendedTf: '1H' },
  { id: 'usBreakout', nameMs: 'Letusan Amerika (USBO)', nameEn: 'US Breakout (USBO)', recommendedTf: '1H' },
  { id: 'senandungSemalam', nameMs: 'Kaedah Senandung Semalam', nameEn: 'Senandung Semalam', recommendedTf: '1D' },
  { id: 'kaedah150', nameMs: 'Kaedah 150', nameEn: 'Method 150 (Range >= 150p)', recommendedTf: '1D' },
  { id: 'subuhIsnin', nameMs: 'Kaedah Subuh Isnin (SIS)', nameEn: 'Monday Dawn (SIS)', recommendedTf: '1D' },
  { id: 'sehariSemalam', nameMs: 'Kaedah Sehari Semalam', nameEn: 'Yesterday Candle (90p+)', recommendedTf: '1D' },
  { id: 'caReS', nameMs: 'Kaedah Lawan Tren (CaReS)', nameEn: 'Counter-Trend Pin Bar (CaReS)', recommendedTf: '1H / 1D' },
  { id: 'kaedah00ke12', nameMs: 'Kaedah 00 ke 12 (5ke17)', nameEn: '00 to 12 Window (5ke17)', recommendedTf: '15m / 1H' },
  { id: 'kaedah00ke08', nameMs: 'Kaedah 00 ke 08 (5ke3)', nameEn: '00 to 08 Open (5ke3)', recommendedTf: '1H' },
  { id: 'separuhSemalam', nameMs: 'Kaedah Separuh Semalam', nameEn: 'Yesterday Half Median', recommendedTf: '1H' },
  { id: 'lilinJepun4', nameMs: 'Kaedah 4 Lilin Jepun', nameEn: '4 Japanese Candles', recommendedTf: '1H / 4H' },
  { id: 'lilinBritish4', nameMs: 'Kaedah 4 Lilin British', nameEn: '4 British Candles', recommendedTf: '1H / 4H' },
  { id: 'lilinAmerika3', nameMs: 'Kaedah 3 Lilin Amerika', nameEn: '3 US Candles', recommendedTf: '1H / 4H' },
  { id: 'kaedahMalas', nameMs: 'Kaedah Malas', nameEn: 'Lazy Trigger Brackets', recommendedTf: '15m / 4H' },
  { id: 'xlitangMalas', nameMs: 'Kaedah Xlitang Malas', nameEn: 'Xlitang Malas (D1 Body)', recommendedTf: '1D' },
  { id: 'rugi1000', nameMs: 'Kaedah Rugi 1000 (SoNaR)', nameEn: 'Rugi 1000 (SoNaR Risk)', recommendedTf: '1D' },
  { id: 'licik15', nameMs: 'Kaedah Licik 15 (Scalping M15)', nameEn: 'Licik 15 (M15 Scalping)', recommendedTf: '15m' },
];

export const DEFAULT_SIGNAL_SELECTION: SignalSelectionConfig = {
  core: ['ma', 'rsi', 'macd', 'bb', 'alligator'],
  scb: ['pivotH1', 'caReS'],
};

export interface TradingModeMeta {
  id: SignalTradingMode;
  label: string;
  minAgree: number;
  coreOverrideMin: number;
  minAgreeWithOpposing: number;
  maxOpposing: number;
  thresholdExpr: string;
  descMs: string;
  descEn: string;
}

export const SIGNAL_TRADING_MODES: TradingModeMeta[] = [
  {
    id: 'scalper',
    label: 'Scalper',
    minAgree: 4,
    coreOverrideMin: 3,
    minAgreeWithOpposing: 4,
    maxOpposing: 2,
    thresholdExpr: '≥4',
    descMs: 'Lalai — perlu ≥4 setuju (atau ≥3 Teras)',
    descEn: 'Default — needs ≥4 agreeing (or ≥3 Core)',
  },
  {
    id: 'risky',
    label: 'Risky',
    minAgree: 3,
    coreOverrideMin: 3,
    minAgreeWithOpposing: 3,
    maxOpposing: 2,
    thresholdExpr: '≥3',
    descMs: 'Agresif — perlu ≥3 setuju (atau ≥3 Teras)',
    descEn: 'Aggressive — needs ≥3 agreeing (or ≥3 Core)',
  },
  {
    id: 'intraday',
    label: 'Intraday',
    minAgree: 5,
    coreOverrideMin: 4,
    minAgreeWithOpposing: 5,
    maxOpposing: 2,
    thresholdExpr: '≥5',
    descMs: 'Ketat — perlu ≥5 setuju (atau ≥4 Teras)',
    descEn: 'Strict — needs ≥5 agreeing (or ≥4 Core)',
  },
];

export function getTradingModeMeta(mode: SignalTradingMode): TradingModeMeta {
  return SIGNAL_TRADING_MODES.find((m) => m.id === mode) ?? SIGNAL_TRADING_MODES[0];
}

export function getRequiredAgreeCountForMode(mode: SignalTradingMode): number {
  return getTradingModeMeta(mode).minAgree;
}

export function getTradingModeRequirementLabel(
  mode: SignalTradingMode,
  lang: 'ms' | 'en'
): string {
  const meta = getTradingModeMeta(mode);
  if (lang === 'ms') {
    return `Perlu ≥${meta.minAgree} setuju (atau ≥${meta.coreOverrideMin} Teras)`;
  }
  return `Need ≥${meta.minAgree} agreeing (or ≥${meta.coreOverrideMin} Core)`;
}

export interface TradingModeConfluenceCheck {
  direction: SignalVoteDirection;
  agreeCount: number;
  opposingCount: number;
  effectiveRequired: number;
  filterReasonCode: 'LOW_CONFLUENCE' | 'OPPOSING_VOTE' | null;
  filterReasonMs: string | null;
  filterReasonEn: string | null;
}

/**
 * Evaluates BUY vs SELL votes using per-mode thresholds + Core-only override exception:
 * - Risky: >= 3 total agreeing (>2) OR >= 3 Core indicators agreeing on the same direction
 * - Scalper (default): >= 4 total agreeing (>3) OR >= 3 Core indicators agreeing on the same direction
 * - Intraday: >= 5 total agreeing (>4) OR >= 4 Core indicators agreeing on the same direction
 */
export function evaluateTradingModeConfluence(
  buyCount: number,
  sellCount: number,
  mode: SignalTradingMode,
  coreBuyCount = 0,
  coreSellCount = 0
): TradingModeConfluenceCheck {
  const meta = getTradingModeMeta(mode);

  // Core-indicator exception override: if >= coreOverrideMin Core indicators agree on the same direction
  if (coreBuyCount >= meta.coreOverrideMin && coreBuyCount > coreSellCount) {
    return {
      direction: 'BUY',
      agreeCount: buyCount,
      opposingCount: sellCount,
      effectiveRequired: meta.minAgree,
      filterReasonCode: null,
      filterReasonMs: null,
      filterReasonEn: null,
    };
  }

  if (coreSellCount >= meta.coreOverrideMin && coreSellCount > coreBuyCount) {
    return {
      direction: 'SELL',
      agreeCount: sellCount,
      opposingCount: buyCount,
      effectiveRequired: meta.minAgree,
      filterReasonCode: null,
      filterReasonMs: null,
      filterReasonEn: null,
    };
  }

  if (buyCount === 0 && sellCount === 0) {
    return {
      direction: 'NEUTRAL',
      agreeCount: 0,
      opposingCount: 0,
      effectiveRequired: meta.minAgree,
      filterReasonCode: 'LOW_CONFLUENCE',
      filterReasonMs: `Perlu ≥${meta.minAgree} setuju atau ≥${meta.coreOverrideMin} Teras (sekarang: 0)`,
      filterReasonEn: `Need ≥${meta.minAgree} agreeing or ≥${meta.coreOverrideMin} Core (now: 0)`,
    };
  }

  if (buyCount === sellCount) {
    return {
      direction: 'NEUTRAL',
      agreeCount: buyCount,
      opposingCount: sellCount,
      effectiveRequired: meta.minAgree,
      filterReasonCode: 'OPPOSING_VOTE',
      filterReasonMs: `Undi seimbang (${buyCount} BELI vs ${sellCount} JUAL)`,
      filterReasonEn: `Tied votes (${buyCount} BUY vs ${sellCount} SELL)`,
    };
  }

  const candidateDir: 'BUY' | 'SELL' = buyCount > sellCount ? 'BUY' : 'SELL';
  const agree = Math.max(buyCount, sellCount);
  const oppose = Math.min(buyCount, sellCount);
  const coreAgree = candidateDir === 'BUY' ? coreBuyCount : coreSellCount;

  if (oppose > meta.maxOpposing) {
    return {
      direction: 'NEUTRAL',
      agreeCount: agree,
      opposingCount: oppose,
      effectiveRequired: meta.minAgree,
      filterReasonCode: 'OPPOSING_VOTE',
      filterReasonMs: `Terdapat ${oppose} undi lawan (maks dibenarkan: ${meta.maxOpposing})`,
      filterReasonEn: `${oppose} opposing votes (max allowed: ${meta.maxOpposing})`,
    };
  }

  if (agree >= meta.minAgree && agree > oppose) {
    return {
      direction: candidateDir,
      agreeCount: agree,
      opposingCount: oppose,
      effectiveRequired: meta.minAgree,
      filterReasonCode: null,
      filterReasonMs: null,
      filterReasonEn: null,
    };
  }

  return {
    direction: 'NEUTRAL',
    agreeCount: agree,
    opposingCount: oppose,
    effectiveRequired: meta.minAgree,
    filterReasonCode: 'LOW_CONFLUENCE',
    filterReasonMs:
      oppose > 0
        ? `Perlu ≥${meta.minAgree} setuju atau ≥${meta.coreOverrideMin} Teras (sekarang: ${agree}, Teras: ${coreAgree}, lawan: ${oppose})`
        : `Perlu ≥${meta.minAgree} setuju atau ≥${meta.coreOverrideMin} Teras (sekarang: ${agree}, Teras: ${coreAgree})`,
    filterReasonEn:
      oppose > 0
        ? `Need ≥${meta.minAgree} agreeing or ≥${meta.coreOverrideMin} Core (now: ${agree}, Core: ${coreAgree}, opposing: ${oppose})`
        : `Need ≥${meta.minAgree} agreeing or ≥${meta.coreOverrideMin} Core (now: ${agree}, Core: ${coreAgree})`,
  };
}

export function doesDirectionQualifyForMode(
  direction: 'BUY' | 'SELL',
  buyCount: number,
  sellCount: number,
  mode: SignalTradingMode,
  coreBuyCount = 0,
  coreSellCount = 0
): boolean {
  const check = evaluateTradingModeConfluence(
    buyCount,
    sellCount,
    mode,
    coreBuyCount,
    coreSellCount
  );
  return check.direction === direction;
}

const CORE_OPT_MAP = new Map(CORE_SIGNAL_OPTIONS.map((o) => [o.id, o]));
const SCB_OPT_MAP = new Map(SCB_SIGNAL_OPTIONS.map((o) => [o.id, o]));

function estimateAtrPips(candles: Candle[], settings: CoreIndicatorSettings, pipSize: number): number {
  const atrSeries = calculateATR(candles, settings.atr);
  if (atrSeries.length > 0) {
    return Math.max(2, atrSeries[atrSeries.length - 1].value / pipSize);
  }
  if (candles.length === 0) return 15;
  const recent = candles.slice(-14);
  const avgRange = recent.reduce((acc, c) => acc + Math.max(0, c.high - c.low), 0) / recent.length;
  return Math.max(2, avgRange / pipSize);
}

function evaluateCoreVote(
  id: CoreSignalId,
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings,
  pipSize: number,
  atrPips: number
): IndicatorSignalVote {
  const meta = CORE_OPT_MAP.get(id)!;
  const lastCandle = candles[candles.length - 1];
  const close = lastCandle.close;

  const mk = (
    vote: SignalVoteDirection,
    reasonMs: string,
    reasonEn: string,
    tpPips?: number,
    slPips?: number
  ): IndicatorSignalVote => ({
    id,
    group: 'core',
    nameMs: meta.nameMs,
    nameEn: meta.nameEn,
    recommendedTf: meta.recommendedTf,
    vote,
    reasonMs,
    reasonEn,
    tpPips,
    slPips,
  });

  switch (id) {
    case 'ma': {
      const pts = calculateMovingAverage(candles, settings.ma);
      if (pts.length < 2) {
        return mk('NEUTRAL', 'Data lilin tidak mencukupi untuk MA', 'Insufficient candles for MA');
      }
      const currMa = pts[pts.length - 1].value;
      const prevMa = pts[pts.length - 2].value;
      const slope = currMa - prevMa;
      const distPips = (close - currMa) / pipSize;
      if (close > currMa && slope >= 0) {
        return mk(
          'BUY',
          `Harga +${distPips.toFixed(1)}p di atas ${settings.ma.type}(${settings.ma.period}) menaik`,
          `Price +${distPips.toFixed(1)}p above rising ${settings.ma.type}(${settings.ma.period})`
        );
      }
      if (close < currMa && slope <= 0) {
        return mk(
          'SELL',
          `Harga ${distPips.toFixed(1)}p di bawah ${settings.ma.type}(${settings.ma.period}) menurun`,
          `Price ${distPips.toFixed(1)}p below falling ${settings.ma.type}(${settings.ma.period})`
        );
      }
      return mk(
        'NEUTRAL',
        `Harga berhampiran garisan ${settings.ma.type}(${settings.ma.period}) (${distPips.toFixed(1)}p)`,
        `Price consolidating near ${settings.ma.type}(${settings.ma.period}) (${distPips.toFixed(1)}p)`
      );
    }

    case 'rsi': {
      const pts = calculateRSI(candles, settings.rsi);
      if (pts.length < 2) {
        return mk('NEUTRAL', 'Data tidak cukup untuk RSI', 'Insufficient data for RSI');
      }
      const curr = pts[pts.length - 1].value;
      const prev = pts[pts.length - 2].value;
      const ob = settings.rsi.overbought;
      const os = settings.rsi.oversold;
      if (curr <= os) {
        return mk(
          'BUY',
          `RSI(${settings.rsi.period}) = ${curr.toFixed(1)} (Terlebih Jual <= ${os})`,
          `RSI(${settings.rsi.period}) = ${curr.toFixed(1)} (Oversold <= ${os})`
        );
      }
      if (curr >= ob) {
        return mk(
          'SELL',
          `RSI(${settings.rsi.period}) = ${curr.toFixed(1)} (Terlebih Beli >= ${ob})`,
          `RSI(${settings.rsi.period}) = ${curr.toFixed(1)} (Overbought >= ${ob})`
        );
      }
      if (curr > 54 && curr >= prev) {
        return mk(
          'BUY',
          `Momentum RSI(${settings.rsi.period}) = ${curr.toFixed(1)} menglembu (> 54)`,
          `RSI(${settings.rsi.period}) = ${curr.toFixed(1)} bullish momentum (> 54)`
        );
      }
      if (curr < 46 && curr <= prev) {
        return mk(
          'SELL',
          `Momentum RSI(${settings.rsi.period}) = ${curr.toFixed(1)} memberuang (< 46)`,
          `RSI(${settings.rsi.period}) = ${curr.toFixed(1)} bearish momentum (< 46)`
        );
      }
      return mk(
        'NEUTRAL',
        `RSI(${settings.rsi.period}) = ${curr.toFixed(1)} (Zon neutral 46–54)`,
        `RSI(${settings.rsi.period}) = ${curr.toFixed(1)} (Neutral 46–54 zone)`
      );
    }

    case 'macd': {
      const res = calculateMACD(candles, settings.macd);
      if (res.macd.length < 2 || res.signal.length < 2 || res.histogram.length < 2) {
        return mk('NEUTRAL', 'Data tidak cukup untuk MACD', 'Insufficient data for MACD');
      }
      const m = res.macd[res.macd.length - 1].value;
      const s = res.signal[res.signal.length - 1].value;
      const h = res.histogram[res.histogram.length - 1].value;
      const prevH = res.histogram[res.histogram.length - 2].value;
      const label = `MACD(${settings.macd.fastPeriod},${settings.macd.slowPeriod},${settings.macd.signalPeriod})`;
      if (m > s && h >= prevH) {
        return mk('BUY', `${label}: Garis MACD di atas Isyarat & histogram naik`, `${label}: Bullish crossover & rising histogram`);
      }
      if (m < s && h <= prevH) {
        return mk('SELL', `${label}: Garis MACD di bawah Isyarat & histogram turun`, `${label}: Bearish crossover & falling histogram`);
      }
      if (m > s) {
        return mk('BUY', `${label}: MACD positif melebihi garis Isyarat`, `${label}: MACD above Signal line`);
      }
      if (m < s) {
        return mk('SELL', `${label}: MACD negatif di bawah garis Isyarat`, `${label}: MACD below Signal line`);
      }
      return mk('NEUTRAL', `${label}: Mendatar tanpa arah jelas`, `${label}: Flat momentum`);
    }

    case 'bb': {
      const res = calculateBollingerBands(candles, settings.bb);
      if (!res.upper.length || !res.lower.length || !res.middle.length) {
        return mk('NEUTRAL', 'Data tidak cukup untuk Bollinger Bands', 'Insufficient data for Bollinger Bands');
      }
      const u = res.upper[res.upper.length - 1].value;
      const m = res.middle[res.middle.length - 1].value;
      const l = res.lower[res.lower.length - 1].value;
      const width = Math.max(pipSize, u - l);
      const pos = (close - l) / width;
      if (pos <= 0.22) {
        return mk(
          'BUY',
          `Harga menyentuh lingkaran bawah BB(${settings.bb.period}) — peluang lantunan`,
          `Price near lower BB(${settings.bb.period}) band — bounce zone`
        );
      }
      if (pos >= 0.78) {
        return mk(
          'SELL',
          `Harga menyentuh lingkaran atas BB(${settings.bb.period}) — zon rintangan`,
          `Price near upper BB(${settings.bb.period}) band — resistance zone`
        );
      }
      if (close > m && lastCandle.close > lastCandle.open) {
        return mk('BUY', `Harga di atas garisan tengah SMA(${settings.bb.period})`, `Price holding above BB middle band`);
      }
      if (close < m && lastCandle.close < lastCandle.open) {
        return mk('SELL', `Harga di bawah garisan tengah SMA(${settings.bb.period})`, `Price holding below BB middle band`);
      }
      return mk('NEUTRAL', `Harga di zon tengah BB (${(pos * 100).toFixed(0)}%)`, `Price mid-band (${(pos * 100).toFixed(0)}%)`);
    }

    case 'stoch': {
      const res = calculateStochastic(candles, settings.stoch);
      if (res.k.length < 2 || res.d.length < 2) {
        return mk('NEUTRAL', 'Data tidak cukup untuk Stochastic', 'Insufficient data for Stochastic');
      }
      const k = res.k[res.k.length - 1].value;
      const d = res.d[res.d.length - 1].value;
      if (k <= settings.stoch.oversold || (k > d && k < 70)) {
        return mk(
          'BUY',
          `Stoch %K(${k.toFixed(1)}) > %D(${d.toFixed(1)}) (Isyarat Beli)`,
          `Stoch %K(${k.toFixed(1)}) > %D(${d.toFixed(1)}) (Bullish)`
        );
      }
      if (k >= settings.stoch.overbought || (k < d && k > 30)) {
        return mk(
          'SELL',
          `Stoch %K(${k.toFixed(1)}) < %D(${d.toFixed(1)}) (Isyarat Jual)`,
          `Stoch %K(${k.toFixed(1)}) < %D(${d.toFixed(1)}) (Bearish)`
        );
      }
      return mk(
        'NEUTRAL',
        `Stoch %K(${k.toFixed(1)}) / %D(${d.toFixed(1)}) mendatar`,
        `Stoch %K(${k.toFixed(1)}) / %D(${d.toFixed(1)}) neutral`
      );
    }

    case 'atr': {
      if (candles.length < 5) {
        return mk('NEUTRAL', 'Data tidak cukup untuk ATR', 'Insufficient data for ATR');
      }
      const prev3 = candles[candles.length - 4].close;
      const movePips = (close - prev3) / pipSize;
      const tpRef = Math.max(12, Math.round(atrPips * 1.8));
      const slRef = Math.max(10, Math.round(atrPips * 1.2));
      if (atrPips < 3) {
        return mk(
          'NEUTRAL',
          `ATR(${settings.atr.period}) = ${atrPips.toFixed(1)}p (Volatiliti terlalu rendah)`,
          `ATR(${settings.atr.period}) = ${atrPips.toFixed(1)}p (Low volatility)`,
          tpRef,
          slRef
        );
      }
      if (movePips >= atrPips * 0.35) {
        return mk(
          'BUY',
          `ATR = ${atrPips.toFixed(1)}p mengesahkan momentum naik (+${movePips.toFixed(1)}p)`,
          `ATR = ${atrPips.toFixed(1)}p confirms upward expansion (+${movePips.toFixed(1)}p)`,
          tpRef,
          slRef
        );
      }
      if (movePips <= -atrPips * 0.35) {
        return mk(
          'SELL',
          `ATR = ${atrPips.toFixed(1)}p mengesahkan momentum turun (${movePips.toFixed(1)}p)`,
          `ATR = ${atrPips.toFixed(1)}p confirms downward expansion (${movePips.toFixed(1)}p)`,
          tpRef,
          slRef
        );
      }
      return mk(
        'NEUTRAL',
        `ATR = ${atrPips.toFixed(1)}p (Julat sederhana tanpa letusan arah)`,
        `ATR = ${atrPips.toFixed(1)}p (Range-bound volatility)`,
        tpRef,
        slRef
      );
    }

    case 'ichimoku': {
      const res = calculateIchimoku(candles, settings.ichimoku);
      if (!res.tenkan.length || !res.kijun.length || !res.senkouA.length || !res.senkouB.length) {
        return mk('NEUTRAL', 'Data tidak cukup untuk Awan Ichimoku', 'Insufficient data for Ichimoku');
      }
      const tenkan = res.tenkan[res.tenkan.length - 1].value;
      const kijun = res.kijun[res.kijun.length - 1].value;
      const findCloudAt = (arr: { time: number; value: number }[]) => {
        let best = arr[0].value;
        let minDiff = Infinity;
        for (const p of arr) {
          const d = Math.abs(p.time - lastCandle.time);
          if (d < minDiff) {
            minDiff = d;
            best = p.value;
          }
        }
        return best;
      };
      const sa = findCloudAt(res.senkouA);
      const sb = findCloudAt(res.senkouB);
      const cloudTop = Math.max(sa, sb);
      const cloudBottom = Math.min(sa, sb);

      if (close > cloudTop && tenkan >= kijun) {
        return mk('BUY', 'Harga di atas Awan Kumo & Tenkan >= Kijun', 'Price above Kumo Cloud & Tenkan >= Kijun');
      }
      if (close < cloudBottom && tenkan <= kijun) {
        return mk('SELL', 'Harga di bawah Awan Kumo & Tenkan <= Kijun', 'Price below Kumo Cloud & Tenkan <= Kijun');
      }
      return mk('NEUTRAL', 'Harga di dalam atau bercampur sekitar Awan Kumo', 'Price inside or mixed around Kumo Cloud');
    }

    case 'alligator': {
      const res = calculateAlligator(candles, settings.alligator);
      if (!res.jaws.length || !res.lips.length || !res.teeth.length) {
        return mk('NEUTRAL', 'Data tidak cukup untuk Alligator (50/13/4)', 'Insufficient data for Alligator');
      }
      const jaws = res.jaws[res.jaws.length - 1].value;
      const lips = res.lips[res.lips.length - 1].value;
      const teeth = res.teeth[res.teeth.length - 1].value;

      if (teeth > jaws && lips > jaws && teeth >= lips) {
        return mk('BUY', 'EMA 4 (Hijau) & EMA 13 (Biru) bersilang di atas EMA 50 (Merah)', 'Green EMA 4 & Blue EMA 13 aligned above Red EMA 50');
      }
      if (teeth < jaws && lips < jaws && teeth <= lips) {
        return mk('SELL', 'EMA 4 (Hijau) & EMA 13 (Biru) bersilang di bawah EMA 50 (Merah)', 'Green EMA 4 & Blue EMA 13 aligned below Red EMA 50');
      }
      if (res.latestSignal && res.latestSignal.type !== 'EXIT') {
        return mk(
          res.latestSignal.type,
          `Isyarat silang terkini Alligator: ${res.latestSignal.type}`,
          `Latest Alligator crossover signal: ${res.latestSignal.type}`
        );
      }
      return mk('NEUTRAL', 'Garis Alligator berbelit (Fasa tidur / tunggu silangan)', 'Alligator lines intertwined (Sleeping / wait)');
    }

    case 'autoFib': {
      const res = calculateAutoFib(candles, settings.autoFib);
      if (!res) {
        return mk('NEUTRAL', 'Data harian tidak cukup untuk Fibonacci Automatik', 'Insufficient daily range for Auto-Fib');
      }
      const fib50 = res.levels.find((l) => l.pct === 50)?.price ?? (res.highPrice + res.lowPrice) / 2;
      const fib100 = res.levels.find((l) => l.pct === 100)?.price ?? res.highPrice;
      const fib0 = res.levels.find((l) => l.pct === 0)?.price ?? res.lowPrice;
      const distPivotPips = (close - fib50) / pipSize;
      if (close > fib50) {
        const targetDist = Math.abs(Math.max(fib100, fib0) - close) / pipSize;
        return mk(
          'BUY',
          `Harga +${distPivotPips.toFixed(1)}p di atas Pivot Fibo 50.0 (sasaran 100.0)`,
          `Price +${distPivotPips.toFixed(1)}p above 50.0 Fibo Pivot (target 100.0)`,
          targetDist >= 10 && targetDist <= 150 ? Math.round(targetDist) : undefined
        );
      }
      if (close < fib50) {
        const targetDist = Math.abs(close - Math.min(fib100, fib0)) / pipSize;
        return mk(
          'SELL',
          `Harga ${distPivotPips.toFixed(1)}p di bawah Pivot Fibo 50.0 (sasaran 0.0/100.0)`,
          `Price ${distPivotPips.toFixed(1)}p below 50.0 Fibo Pivot (target 0.0/100.0)`,
          targetDist >= 10 && targetDist <= 150 ? Math.round(targetDist) : undefined
        );
      }
      return mk('NEUTRAL', 'Harga tepat pada garis Pivot Fibonacci 50.0', 'Price right at 50.0 Fibonacci Pivot');
    }

    case 'andrewsPitchfork': {
      const res = calculateAndrewsPitchfork(candles, settings.andrewsPitchfork);
      if (!res) {
        return mk('NEUTRAL', 'Data pangsi tidak cukup untuk Serampang Andrews', 'Insufficient pivots for Andrews Pitchfork');
      }
      const medianNow = res.midpoint.price + res.slopePerSec * (lastCandle.time - res.midpoint.time);
      const halfWidth = Math.abs(res.upperAnchor.price - res.lowerAnchor.price) * 0.5;
      if (res.slopePerSec > 0 && close >= medianNow - halfWidth * 0.45) {
        return mk('BUY', 'Saluran AML menaik & harga kekal dalam zon belian median', 'Ascending AML channel & price holding median support');
      }
      if (res.slopePerSec < 0 && close <= medianNow + halfWidth * 0.45) {
        return mk('SELL', 'Saluran AML menurun & harga di bawah rintangan median', 'Descending AML channel & price below median resistance');
      }
      return mk('NEUTRAL', 'Harga menguji sempadan saluran Serampang Andrews', 'Price testing Andrews Pitchfork channel boundary');
    }

    case 'chartPatterns': {
      const detected = detectChartPattern(candles);
      return mk(detected.vote, detected.reasonMs, detected.reasonEn);
    }

    case 'candlestickPatterns': {
      const detected = detectCandlestickPattern(candles);
      return mk(detected.vote, detected.reasonMs, detected.reasonEn);
    }
  }
}

function evaluateScbVote(
  id: ScbSignalId,
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings,
  pipSize: number
): IndicatorSignalVote {
  const meta = SCB_OPT_MAP.get(id)!;
  const close = candles[candles.length - 1].close;

  const mk = (
    vote: SignalVoteDirection,
    reasonMs: string,
    reasonEn: string,
    tpPips?: number,
    slPips?: number
  ): IndicatorSignalVote => ({
    id,
    group: 'scb',
    nameMs: meta.nameMs,
    nameEn: meta.nameEn,
    recommendedTf: meta.recommendedTf,
    vote,
    reasonMs,
    reasonEn,
    tpPips,
    slPips,
  });

  switch (id) {
    case 'gapTrading': {
      const res = calculateGapTrading(candles, symbol, settings.gapTrading);
      if (!res.latest) {
        return mk('NEUTRAL', `Tiada jurang >= ${settings.gapTrading.minGapPips}p dikesan`, `No gap >= ${settings.gapTrading.minGapPips}p detected`);
      }
      const g = res.latest;
      const slPips = Math.max(8, Math.round(g.gapPips / settings.gapTrading.slDivisor));
      return mk(
        g.signal,
        `Jurang ${g.gapPips.toFixed(1)}p dikesan (TP ke tutup sebelumnya)`,
        `${g.gapPips.toFixed(1)}p gap detected (TP at prior close)`,
        Math.round(g.gapPips),
        slPips
      );
    }

    case 'sundayBar': {
      const res = calculateSundayBar(candles, symbol, settings.sundayBar);
      if (!res) {
        return mk('NEUTRAL', 'Tiada sesi Isnin Asia (00:00–11:59 MYT) dalam data', 'No Monday Asian session in data');
      }
      if (res.isRisky) {
        return mk(
          'NEUTRAL',
          `Julat ${res.rangePips.toFixed(1)}p < ${settings.sundayBar.minRangePips}p (Berisiko — elak entri)`,
          `Range ${res.rangePips.toFixed(1)}p < ${settings.sundayBar.minRangePips}p (Risky — skip)`,
          settings.sundayBar.tpPips
        );
      }
      const slPips = Math.round(res.rangePips + settings.sundayBar.entryOffsetPips * 2);
      if (close >= res.buyStop) {
        return mk('BUY', `Harga lepasi Buy Stop Bar Ahad (+${settings.sundayBar.entryOffsetPips}p)`, `Price triggered Sunday Bar Buy Stop`, settings.sundayBar.tpPips, slPips);
      }
      if (close <= res.sellStop) {
        return mk('SELL', `Harga lepasi Sell Stop Bar Ahad (-${settings.sundayBar.entryOffsetPips}p)`, `Price triggered Sunday Bar Sell Stop`, settings.sundayBar.tpPips, slPips);
      }
      return mk('NEUTRAL', `Menunggu picu Buy Stop / Sell Stop Bar Ahad (${res.rangePips.toFixed(1)}p)`, `Awaiting Sunday Bar breakout trigger`);
    }

    case 'pivotH1': {
      const res = calculatePivotH1(candles);
      if (!res) {
        return mk('NEUTRAL', 'Data dua hari tidak cukup untuk Pivot H1', 'Need 2 trading days for H1 Pivot');
      }
      const tpDist =
        res.bias === 'BUY'
          ? Math.max(15, Math.round((res.r1 - close) / pipSize))
          : Math.max(15, Math.round((close - res.s1) / pipSize));
      if (res.bias === 'BUY') {
        return mk('BUY', `Lilin hari ini dibuka di atas Pivot (${res.dayOpen.toFixed(3)} > P)`, 'Day opened above H1 Pivot (BUY bias)', tpDist);
      }
      if (res.bias === 'SELL') {
        return mk('SELL', `Lilin hari ini dibuka di bawah Pivot (${res.dayOpen.toFixed(3)} < P)`, 'Day opened below H1 Pivot (SELL bias)', tpDist);
      }
      return mk('NEUTRAL', 'Harga buka sejajar tepat dengan garisan Pivot H1', 'Day open aligned exactly with H1 Pivot');
    }

    case 'tripleBreakout': {
      const res = calculateTripleBreakout(candles, settings.tripleBreakout);
      const lastPattern = res.patterns[res.patterns.length - 1];
      if (!lastPattern) {
        return mk('NEUTRAL', 'Tiada paten lilin TBO (3 Askar / 3 Gagak / Doji / Tukul) di tetingkap letusan', 'No TBO candle pattern near session breaks');
      }
      if (lastPattern.direction === 'bull') {
        return mk('BUY', `Paten TBO menglembu dikesan: ${lastPattern.label}`, `Bullish TBO pattern detected: ${lastPattern.label}`, 25);
      }
      if (lastPattern.direction === 'bear') {
        return mk('SELL', `Paten TBO memberuang dikesan: ${lastPattern.label}`, `Bearish TBO pattern detected: ${lastPattern.label}`, 25);
      }
      return mk('NEUTRAL', `Paten persimpangan TBO dikesan: ${lastPattern.label}`, `Indecision TBO pattern: ${lastPattern.label}`);
    }

    case 'asianBreakout': {
      const res = calculateAsianBreakout(candles, symbol, settings.asianBreakout);
      if (!res) return mk('NEUTRAL', 'Kotak sesi ABO (05:00–08:59 MYT) tiada dalam data', 'No ABO window in loaded candles');
      if (res.isLowRange) {
        return mk('NEUTRAL', `Julat ABO ${res.rangePips.toFixed(1)}p < ${settings.asianBreakout.minRangePips}p`, `ABO range ${res.rangePips.toFixed(1)}p < ${settings.asianBreakout.minRangePips}p`);
      }
      const tpPips = Math.max(15, Math.round(Math.abs(res.fib1618 - res.fib100) / pipSize));
      const slPips = Math.max(10, Math.round(Math.abs(res.fib100 - res.fib50) / pipSize));
      return mk(
        res.bias,
        `Bias ABO ${res.bias} (Julat ${res.rangePips.toFixed(1)}p, sasaran Fibo 161.8)`,
        `ABO ${res.bias} bias (Range ${res.rangePips.toFixed(1)}p, Fib 161.8 target)`,
        tpPips,
        slPips
      );
    }

    case 'londonBreakout': {
      const res = calculateLondonBreakout(candles, symbol, settings.londonBreakout);
      if (!res) return mk('NEUTRAL', 'Kotak sesi LBO (11:00–14:59 MYT) tiada dalam data', 'No LBO window in loaded candles');
      if (res.isLowRange) {
        return mk('NEUTRAL', `Julat LBO ${res.rangePips.toFixed(1)}p < ${settings.londonBreakout.minRangePips}p`, `LBO range ${res.rangePips.toFixed(1)}p < ${settings.londonBreakout.minRangePips}p`);
      }
      const tpPips = Math.max(18, Math.round(Math.abs(res.fib1618 - res.fib100) / pipSize));
      const slPips = Math.max(10, Math.round(res.rangePips * 0.5));
      return mk(
        res.bias,
        `Bias LBO ${res.bias} (Julat ${res.rangePips.toFixed(1)}p, sasaran 161.8/261.8)`,
        `LBO ${res.bias} bias (Range ${res.rangePips.toFixed(1)}p, Fib 161.8/261.8 target)`,
        tpPips,
        slPips
      );
    }

    case 'usBreakout': {
      const res = calculateUsBreakout(candles, symbol, settings.usBreakout);
      if (!res) return mk('NEUTRAL', 'Kotak sesi USBO (17:00–19:59 MYT) tiada dalam data', 'No USBO window in loaded candles');
      if (res.isLowRange) {
        return mk('NEUTRAL', `Julat USBO ${res.rangePips.toFixed(1)}p < ${settings.usBreakout.minRangePips}p`, `USBO range ${res.rangePips.toFixed(1)}p < ${settings.usBreakout.minRangePips}p`);
      }
      const tpPips = Math.max(15, Math.round(Math.abs(res.fib1618 - res.fib100) / pipSize));
      const slPips = Math.max(10, Math.round(res.rangePips * (settings.usBreakout.slLevel === '50' ? 0.5 : 1)));
      return mk(
        res.bias,
        `Bias USBO ${res.bias} (Julat ${res.rangePips.toFixed(1)}p, TP 161.8)`,
        `USBO ${res.bias} bias (Range ${res.rangePips.toFixed(1)}p, TP 161.8)`,
        tpPips,
        slPips
      );
    }

    case 'senandungSemalam': {
      const res = calculateSenandungSemalam(candles, symbol, settings.senandungSemalam);
      if (!res) return mk('NEUTRAL', 'Data dua hari tidak cukup', 'Need 2 trading days');
      const slPips = Math.max(15, Math.round((res.prevHighT - res.prevLowR) / pipSize));
      if (close >= res.buyStop) {
        return mk('BUY', 'Harga menembusi Tinggi Semalam (Buy Stop aktif)', 'Price broke above yesterday High (Buy Stop)', res.tpPips, slPips);
      }
      if (close <= res.sellStop) {
        return mk('SELL', 'Harga menembusi Rendah Semalam (Sell Stop aktif)', 'Price broke below yesterday Low (Sell Stop)', res.tpPips, slPips);
      }
      return mk('NEUTRAL', 'Harga masih di dalam julat Tinggi–Rendah semalam', 'Price inside yesterday High–Low range', res.tpPips, slPips);
    }

    case 'kaedah150': {
      const res = calculateKaedah150(candles, symbol, settings.kaedah150);
      if (!res) return mk('NEUTRAL', 'Data dua hari tidak cukup untuk Kaedah 150', 'Need 2 days for Method 150');
      if (!res.isValid) {
        return mk('NEUTRAL', `Tidak Sah: Julat semalam ${res.prevRangePips.toFixed(0)}p < ${settings.kaedah150.minRangePips}p`, `Invalid: Yesterday range ${res.prevRangePips.toFixed(0)}p < ${settings.kaedah150.minRangePips}p`);
      }
      if (close >= res.buyStop) {
        return mk('BUY', `Ofset 30% (+${(res.entryOffset / pipSize).toFixed(0)}p) Buy Stop terpicu`, '30% range Buy Stop triggered', res.tpPips);
      }
      if (close <= res.sellStop) {
        return mk('SELL', `Ofset 30% (-${(res.entryOffset / pipSize).toFixed(0)}p) Sell Stop terpicu`, '30% range Sell Stop triggered', res.tpPips);
      }
      return mk('NEUTRAL', `Sah (${res.prevRangePips.toFixed(0)}p) — menunggu ofset 30%`, `Valid (${res.prevRangePips.toFixed(0)}p) — awaiting 30% breakout`);
    }

    case 'subuhIsnin': {
      const res = calculateSubuhIsnin(candles, symbol, settings.subuhIsnin);
      if (!res) return mk('NEUTRAL', 'Tiada lilin Jumaat ditemui dalam data', 'No Friday candle in loaded data');
      if (!res.isValid) {
        return mk('NEUTRAL', `Julat Jumaat ${res.fridayRangePips.toFixed(1)}p < ${settings.subuhIsnin.minRangePips}p & tiada jurang`, 'Friday range < 30p and no gap');
      }
      const slPips = Math.round((res.buyStop - res.sellStop) / pipSize);
      if (close >= res.buyStop) {
        return mk('BUY', `Buy Stop SIS terpicu (+${settings.subuhIsnin.offsetPips}p atas Jumaat)`, 'SIS Buy Stop triggered', res.tpPips, slPips);
      }
      if (close <= res.sellStop) {
        return mk('SELL', `Sell Stop SIS terpicu (-${settings.subuhIsnin.offsetPips}p bawah Jumaat)`, 'SIS Sell Stop triggered', res.tpPips, slPips);
      }
      return mk('NEUTRAL', 'Menunggu salah satu pesanan SIS Jumaat dipicu (OCO)', 'Awaiting SIS OCO breakout');
    }

    case 'sehariSemalam': {
      const res = calculateSehariSemalam(candles, symbol, settings.sehariSemalam);
      if (!res) return mk('NEUTRAL', 'Data dua hari tidak cukup', 'Need 2 trading days');
      if (!res.isValid) {
        const whyMs = res.detectedPattern
          ? `TIDAK SAH (Paten ${res.detectedPattern})`
          : `Julat ${res.prevRangePips.toFixed(0)}p < ${settings.sehariSemalam.minRangePips}p`;
        const whyEn = res.detectedPattern
          ? `INVALID (${res.detectedPattern} pattern)`
          : `Range ${res.prevRangePips.toFixed(0)}p < ${settings.sehariSemalam.minRangePips}p`;
        return mk('NEUTRAL', whyMs, whyEn);
      }
      if (close >= res.buyStop) {
        return mk('BUY', 'Tembus bayang tinggi semalam (Sah >= 90p)', 'Broke yesterday High (Valid >= 90p)', res.tpPips);
      }
      if (close <= res.sellStop) {
        return mk('SELL', 'Tembus bayang rendah semalam (Sah >= 90p)', 'Broke yesterday Low (Valid >= 90p)', res.tpPips);
      }
      return mk('NEUTRAL', `Sah (${res.prevRangePips.toFixed(0)}p) — menunggu tembusan bayang`, `Valid (${res.prevRangePips.toFixed(0)}p) — waiting breakout`);
    }

    case 'caReS': {
      const res = calculateCaReS(candles, symbol, settings.caReS);
      if (!res.latest) {
        return mk('NEUTRAL', 'Tiada isyarat Pin Bar CaReS ditemui', 'No CaReS Pin Bar reversal detected');
      }
      const sig = res.latest;
      const slPips = Math.max(8, Math.round(Math.abs(sig.entry - sig.sl) / pipSize));
      const tpMid = Math.round((settings.caReS.tpMinPips + settings.caReS.tpMaxPips) / 2);
      return mk(
        sig.signal,
        `Pin Bar CaReS ${sig.signal} (nisbah sumbu ${sig.wickRatio.toFixed(1)}x)`,
        `CaReS ${sig.signal} Pin Bar (${sig.wickRatio.toFixed(1)}x wick)`,
        tpMid,
        slPips
      );
    }

    case 'kaedah00ke12': {
      const res = calculateKaedah00ke12(candles, symbol, settings.kaedah00ke12);
      if (!res) return mk('NEUTRAL', 'Tiada tetingkap 00:00–12:00 dalam data', 'No 00:00–12:00 window in data');
      if (close >= res.buyStop) {
        return mk('BUY', 'Harga tembus High 00–12 (Buy Stop 5ke17)', 'Price broke 00–12 High (5ke17 Buy)', res.tpPips, res.slPips);
      }
      if (close <= res.sellStop) {
        return mk('SELL', 'Harga tembus Low 00–12 (Sell Stop 5ke17)', 'Price broke 00–12 Low (5ke17 Sell)', res.tpPips, res.slPips);
      }
      return mk('NEUTRAL', `Dalam kotak 00–12 (${res.rangePips.toFixed(1)}p)`, `Inside 00–12 box (${res.rangePips.toFixed(1)}p)`, res.tpPips, res.slPips);
    }

    case 'kaedah00ke08': {
      const res = calculateKaedah00ke08(candles, symbol, settings.kaedah00ke08);
      if (!res) return mk('NEUTRAL', 'Tiada lilin 16:00 MYT (08:00 Carta) dalam data', 'No 16:00 MYT candle in data');
      const slPips = res.offsetPips * 2;
      if (close >= res.buyStop) {
        return mk('BUY', `Buy Stop +${res.offsetPips}p dari buka 16:00 MYT aktif`, `Buy Stop +${res.offsetPips}p triggered`, res.tpPips, slPips);
      }
      if (close <= res.sellStop) {
        return mk('SELL', `Sell Stop -${res.offsetPips}p dari buka 16:00 MYT aktif`, `Sell Stop -${res.offsetPips}p triggered`, res.tpPips, slPips);
      }
      return mk('NEUTRAL', `Dalam jalur +/-${res.offsetPips}p buka 16:00 MYT`, `Inside +/-${res.offsetPips}p 16:00 MYT bracket`, res.tpPips, slPips);
    }

    case 'separuhSemalam': {
      const res = calculateSeparuhSemalam(candles, symbol, settings.separuhSemalam);
      if (!res) return mk('NEUTRAL', 'Data dua hari tidak cukup', 'Need 2 trading days');
      const slPips =
        res.sl !== null && res.pendingOrder !== null
          ? Math.max(10, Math.round(Math.abs(res.pendingOrder - res.sl) / pipSize))
          : 20;
      if (res.bias === 'BUY') {
        return mk('BUY', 'Median M < Buka hari ini -> Bias BELI', 'Median M < Today Open -> BUY Bias', res.tpPips, slPips);
      }
      if (res.bias === 'SELL') {
        return mk('SELL', 'Median M > Buka hari ini -> Bias JUAL', 'Median M > Today Open -> SELL Bias', res.tpPips, slPips);
      }
      return mk('NEUTRAL', 'Buka hari ini sama dengan Median M', 'Today Open equals Median M');
    }

    case 'lilinJepun4': {
      const res = calculateLilinJepun4(candles, symbol, settings.lilinJepun4);
      if (!res) return mk('NEUTRAL', 'Kotak 4 Lilin Jepun (05:00–08:59 MYT) tiada', '4 Japanese Candles box not found');
      const slPips = Math.max(10, Math.round(res.rangePips));
      if (close >= res.buyStop) return mk('BUY', 'Tembus atas 4 Lilin Jepun', 'Broke above 4 Japanese Candles', res.tpPips, slPips);
      if (close <= res.sellStop) return mk('SELL', 'Tembus bawah 4 Lilin Jepun', 'Broke below 4 Japanese Candles', res.tpPips, slPips);
      return mk('NEUTRAL', `Dalam julat 4 Lilin Jepun (${res.rangePips.toFixed(1)}p)`, `Inside 4 Japanese Candles (${res.rangePips.toFixed(1)}p)`);
    }

    case 'lilinBritish4': {
      const res = calculateLilinBritish4(candles, symbol, settings.lilinBritish4);
      if (!res) return mk('NEUTRAL', 'Kotak 4 Lilin British (08:00–11:59 MYT) tiada', '4 British Candles box not found');
      const slPips = Math.max(10, Math.round(res.rangePips));
      if (close >= res.buyStop) return mk('BUY', 'Tembus atas 4 Lilin British', 'Broke above 4 British Candles', res.tpPips, slPips);
      if (close <= res.sellStop) return mk('SELL', 'Tembus bawah 4 Lilin British', 'Broke below 4 British Candles', res.tpPips, slPips);
      return mk('NEUTRAL', `Dalam julat 4 Lilin British (${res.rangePips.toFixed(1)}p)`, `Inside 4 British Candles (${res.rangePips.toFixed(1)}p)`);
    }

    case 'lilinAmerika3': {
      const res = calculateLilinAmerika3(candles, symbol, settings.lilinAmerika3);
      if (!res) return mk('NEUTRAL', 'Kotak 3 Lilin Amerika (16:00–18:59 MYT) tiada', '3 US Candles box not found');
      const slPips = Math.max(10, Math.round(res.rangePips));
      if (close >= res.buyStop) return mk('BUY', 'Tembus atas 3 Lilin Amerika', 'Broke above 3 US Candles', res.tpPips, slPips);
      if (close <= res.sellStop) return mk('SELL', 'Tembus bawah 3 Lilin Amerika', 'Broke below 3 US Candles', res.tpPips, slPips);
      return mk('NEUTRAL', `Dalam julat 3 Lilin Amerika (${res.rangePips.toFixed(1)}p)`, `Inside 3 US Candles (${res.rangePips.toFixed(1)}p)`);
    }

    case 'kaedahMalas': {
      const res = calculateKaedahMalas(candles, symbol, settings.kaedahMalas);
      if (!res.latest) return mk('NEUTRAL', 'Tiada penanda masa Kaedah Malas terkini', 'No recent Lazy Method time trigger');
      const trig = res.latest;
      if (close >= trig.buyStop) {
        return mk('BUY', `Pencetus ${trig.label}: Harga tembus +${trig.offsetPips}p ke atas`, `${trig.label}: Broke +${trig.offsetPips}p Buy Stop`, trig.tpPips);
      }
      if (close <= trig.sellStop) {
        return mk('SELL', `Pencetus ${trig.label}: Harga tembus -${trig.offsetPips}p ke bawah`, `${trig.label}: Broke -${trig.offsetPips}p Sell Stop`, trig.tpPips);
      }
      return mk('NEUTRAL', `Pencetus ${trig.label}: Dalam jalur +/-${trig.offsetPips}p`, `${trig.label}: Inside +/-${trig.offsetPips}p bracket`, trig.tpPips);
    }

    case 'xlitangMalas': {
      const res = calculateXlitangMalas(candles, symbol, settings.xlitangMalas);
      if (!res) return mk('NEUTRAL', 'Data D1 tidak cukup untuk Xlitang Malas', 'Insufficient D1 bars for Xlitang Malas');
      if (res.latestStatus === 'BUY') {
        return mk('BUY', `Badan D1 menglembu ${res.latestBodyPips.toFixed(1)}p (> ${settings.xlitangMalas.minBodyPips}p)`, `Bullish D1 body ${res.latestBodyPips.toFixed(1)}p`, settings.xlitangMalas.tpPips, settings.xlitangMalas.slPips);
      }
      if (res.latestStatus === 'SELL') {
        return mk('SELL', `Badan D1 memberuang ${res.latestBodyPips.toFixed(1)}p (> ${settings.xlitangMalas.minBodyPips}p)`, `Bearish D1 body ${res.latestBodyPips.toFixed(1)}p`, settings.xlitangMalas.tpPips, settings.xlitangMalas.slPips);
      }
      return mk('NEUTRAL', `NO TRADE / TUNGGU (Badan ${res.latestBodyPips.toFixed(1)}p${res.latestIsDoji ? ', Doji' : ''})`, `NO TRADE / WAIT (Body ${res.latestBodyPips.toFixed(1)}p)`);
    }

    case 'rugi1000': {
      const res = calculateRugi1000(candles, symbol, settings.rugi1000);
      if (!res) return mk('NEUTRAL', 'Tiada data untuk Rugi 1000', 'No candles for Rugi 1000');
      const tpMid = Math.round((res.tpMinPips + res.tpMaxPips) / 2);
      return mk(
        res.direction,
        `Arah SoNaR aktif: ${res.direction} (TP ${res.tpMinPips}–${res.tpMaxPips}p, SL ${res.slPips}p)`,
        `SoNaR swing direction: ${res.direction} (TP ${res.tpMinPips}–${res.tpMaxPips}p, SL ${res.slPips}p)`,
        tpMid,
        res.slPips
      );
    }

    case 'licik15': {
      const res = calculateLicik15(candles, symbol, settings.licik15);
      if (!res.latest) {
        return mk('NEUTRAL', `Sesi ${res.activeSession}: Tiada letusan :45 > :30 dikesan`, `${res.activeSession} session: No :45 > :30 breakout`);
      }
      const sig = res.latest;
      const slPips = Math.max(5, Math.round(Math.abs(sig.entry - sig.sl) / pipSize));
      return mk(
        sig.signal,
        `Sesi ${sig.session}: Lilin :45 (${sig.len45Pips.toFixed(1)}p) > :30 (${sig.len30Pips.toFixed(1)}p)`,
        `${sig.session} session: :45 (${sig.len45Pips.toFixed(1)}p) > :30 (${sig.len30Pips.toFixed(1)}p)`,
        settings.licik15.tpPips,
        slPips
      );
    }
  }
}

export function evaluateNewsGuard(
  calendarEvents: CalendarEvent[],
  symbol: WatchlistSymbolId,
  nowMs: number
): NewsGuardStatus {
  const preWindowMs = 30 * 60_000;
  const postWindowMs = 10 * 60_000;

  const matching = calendarEvents
    .filter((ev) => {
      if (ev.impact !== 'High') return false;
      if (!doesEventMatchSymbol(ev, symbol)) return false;
      const diff = ev.time - nowMs;
      return diff <= preWindowMs && diff >= -postWindowMs;
    })
    .sort((a, b) => Math.abs(a.time - nowMs) - Math.abs(b.time - nowMs));

  const primary = matching[0] || null;
  if (!primary) {
    return {
      active: false,
      cautiousMode: false,
      phase: null,
      event: null,
      countdownLabel: '',
      diffMs: 0,
      cappedTpMaxPips: 20,
    };
  }

  const diffMs = primary.time - nowMs;
  return {
    active: true,
    cautiousMode: true,
    phase: diffMs > 0 ? 'PRE_NEWS' : 'POST_NEWS',
    event: primary,
    countdownLabel: formatCountdownLabel(diffMs),
    diffMs,
    cappedTpMaxPips: 20,
  };
}

export function evaluateConfluenceSignals(params: {
  candles: Candle[];
  symbol: WatchlistSymbolId;
  settings: CoreIndicatorSettings;
  selection: SignalSelectionConfig;
  calendarEvents: CalendarEvent[];
  spreadPips?: number;
  tradingMode?: SignalTradingMode;
  nowMs?: number;
}): ConfluenceSignalResult {
  const { candles, symbol, settings, selection, calendarEvents } = params;
  const spreadPips = Number.isFinite(params.spreadPips) ? Math.max(0, params.spreadPips ?? 0) : 0;
  const tradingMode: SignalTradingMode = params.tradingMode ?? 'scalper';
  const requiredAgreeCount = getRequiredAgreeCountForMode(tradingMode);
  const nowMs = params.nowMs ?? Date.now();
  const newsGuard = evaluateNewsGuard(calendarEvents, symbol, nowMs);

  const coreCount = selection.core.length;
  const scbCount = selection.scb.length;
  const isValidSelection = coreCount >= 3 && coreCount <= 5 && scbCount >= 2 && scbCount <= 3;

  let validationErrorMs: string | null = null;
  let validationErrorEn: string | null = null;
  if (!isValidSelection) {
    validationErrorMs = `Pilihan tidak sah (Teras: ${coreCount}/5, SCB: ${scbCount}/3). Wajib pilih minimum 3 dan maksimum 5 penunjuk Teras (Penunjuk SCB kekal minimum 2, maksimum 3).`;
    validationErrorEn = `Invalid selection (Core: ${coreCount}/5, SCB: ${scbCount}/3). Must select 3 to 5 Core indicators and 2 to 3 SCB indicators.`;
  }

  if (!candles.length) {
    return {
      isValidSelection,
      validationErrorMs,
      validationErrorEn,
      direction: 'NEUTRAL',
      agreeCount: 0,
      totalSelected: coreCount + scbCount,
      buyCount: 0,
      sellCount: 0,
      coreBuyCount: 0,
      coreSellCount: 0,
      neutralCount: 0,
      currentPrice: null,
      entryPrice: null,
      spreadPips,
      tpPips: null,
      slPips: null,
      tpPrice: null,
      slPrice: null,
      rawTpPips: null,
      atrPips: null,
      votes: [],
      newsGuard,
      requiredAgreeCount,
      opposingCount: 0,
      rrRatio: null,
      filterReasonCode: null,
      filterReasonMs: null,
      filterReasonEn: null,
    };
  }

  const pipSize = getPipSize(symbol);
  const halfSpread = (spreadPips * pipSize) / 2;
  const currentPrice = candles[candles.length - 1].close; // Mid price
  const atrPips = estimateAtrPips(candles, settings, pipSize);

  const votes: IndicatorSignalVote[] = [
    ...selection.core.map((id) => evaluateCoreVote(id, candles, symbol, settings, pipSize, atrPips)),
    ...selection.scb.map((id) => evaluateScbVote(id, candles, symbol, settings, pipSize)),
  ];

  const buyCount = votes.filter((v) => v.vote === 'BUY').length;
  const sellCount = votes.filter((v) => v.vote === 'SELL').length;
  const coreBuyCount = votes.filter((v) => v.group === 'core' && v.vote === 'BUY').length;
  const coreSellCount = votes.filter((v) => v.group === 'core' && v.vote === 'SELL').length;
  const neutralCount = votes.filter((v) => v.vote === 'NEUTRAL').length;
  const totalSelected = votes.length;

  let direction: SignalVoteDirection = 'NEUTRAL';
  let agreeCount = 0;
  let opposingCount = 0;
  let effectiveRequiredAgreeCount = requiredAgreeCount;
  let filterReasonCode: 'LOW_RR' | 'LOW_CONFLUENCE' | 'OPPOSING_VOTE' | null = null;
  let filterReasonMs: string | null = null;
  let filterReasonEn: string | null = null;

  if (isValidSelection && totalSelected > 0) {
    const modeEval = evaluateTradingModeConfluence(
      buyCount,
      sellCount,
      tradingMode,
      coreBuyCount,
      coreSellCount
    );
    direction = modeEval.direction;
    agreeCount = modeEval.agreeCount;
    opposingCount = modeEval.opposingCount;
    effectiveRequiredAgreeCount = modeEval.effectiveRequired;
    filterReasonCode = modeEval.filterReasonCode;
    filterReasonMs = modeEval.filterReasonMs;
    filterReasonEn = modeEval.filterReasonEn;
  }

  // Compute dynamic ATR / Pivot / Fib / SCB TP and SL
  const directionalVotes = votes.filter((v) => v.vote === direction);
  const tpCandidates = directionalVotes
    .map((v) => v.tpPips)
    .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 5 && n <= 200);
  const slCandidates = directionalVotes
    .map((v) => v.slPips)
    .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 5 && n <= 200);

  // Add Pivot / Fibo context targets when directional
  const pivot = calculatePivotH1(candles);
  const fib = calculateAutoFib(candles, settings.autoFib);
  if (direction === 'BUY') {
    if (pivot && pivot.r1 > currentPrice) {
      const pDist = (pivot.r1 - currentPrice) / pipSize;
      if (pDist >= 10 && pDist <= 150) tpCandidates.push(Math.round(pDist));
    }
    if (fib) {
      const nextFib = fib.levels
        .map((l) => l.price)
        .filter((p) => p > currentPrice + 8 * pipSize)
        .sort((a, b) => a - b)[0];
      if (nextFib) {
        const fDist = (nextFib - currentPrice) / pipSize;
        if (fDist >= 10 && fDist <= 150) tpCandidates.push(Math.round(fDist));
      }
    }
  } else if (direction === 'SELL') {
    if (pivot && pivot.s1 < currentPrice) {
      const pDist = (currentPrice - pivot.s1) / pipSize;
      if (pDist >= 10 && pDist <= 150) tpCandidates.push(Math.round(pDist));
    }
    if (fib) {
      const nextFib = fib.levels
        .map((l) => l.price)
        .filter((p) => p < currentPrice - 8 * pipSize)
        .sort((a, b) => b - a)[0];
      if (nextFib) {
        const fDist = (currentPrice - nextFib) / pipSize;
        if (fDist >= 10 && fDist <= 150) tpCandidates.push(Math.round(fDist));
      }
    }
  }

  const atrTp = Math.max(15, Math.min(120, Math.round(atrPips * 1.8)));
  const atrSl = Math.max(10, Math.min(80, Math.round(atrPips * 1.2)));

  const rawTpPips =
    tpCandidates.length > 0
      ? Math.max(10, Math.min(150, Math.round((tpCandidates.reduce((a, b) => a + b, 0) / tpCandidates.length + atrTp) / 2)))
      : atrTp;

  const baseSlPips =
    slCandidates.length > 0
      ? Math.max(10, Math.min(100, Math.round((slCandidates.reduce((a, b) => a + b, 0) / slCandidates.length + atrSl) / 2)))
      : atrSl;

  let entryPrice: number | null = null;
  let tpPips: number | null = null;
  let slPips: number | null = null;
  let tpPrice: number | null = null;
  let slPrice: number | null = null;
  let rrRatio: number | null = null;

  if (isValidSelection && direction !== 'NEUTRAL') {
    // Automatic News Guard: cap suggested TP conservatively to 10-20 pips
    const candidateTpPips = newsGuard.active
      ? Math.min(20, Math.max(10, Math.round(rawTpPips)))
      : rawTpPips;

    const candidateSlPips = newsGuard.active ? Math.min(baseSlPips, 20) : baseSlPips;
    rrRatio =
      candidateSlPips > 0 ? Number((candidateTpPips / candidateSlPips).toFixed(2)) : null;

    // Minimum Risk-to-Reward filter: suppress any signal where TP < 1.5 * SL
    if (candidateSlPips <= 0 || candidateTpPips < candidateSlPips * 1.5 - 1e-9) {
      direction = 'NEUTRAL';
      entryPrice = null;
      tpPips = null;
      slPips = null;
      tpPrice = null;
      slPrice = null;
      filterReasonCode = 'LOW_RR';
      filterReasonMs = `Nisbah R:R rendah (${rrRatio !== null ? `1:${rrRatio.toFixed(2)}` : '—'} < 1:1.50)`;
      filterReasonEn = `Low R:R ratio (${rrRatio !== null ? `1:${rrRatio.toFixed(2)}` : '—'} < 1:1.50)`;
    } else {
      tpPips = candidateTpPips;
      slPips = candidateSlPips;
      // Symmetric broker spread accounting around mid-price:
      // BUY enters at Ask (mid + halfSpread); SELL enters at Bid (mid - halfSpread).
      if (direction === 'BUY') {
        entryPrice = currentPrice + halfSpread;
        tpPrice = entryPrice + tpPips * pipSize;
        slPrice = entryPrice - slPips * pipSize;
      } else {
        entryPrice = currentPrice - halfSpread;
        tpPrice = entryPrice - tpPips * pipSize;
        slPrice = entryPrice + slPips * pipSize;
      }
    }
  }

  return {
    isValidSelection,
    validationErrorMs,
    validationErrorEn,
    direction,
    agreeCount,
    totalSelected,
    buyCount,
    sellCount,
    coreBuyCount,
    coreSellCount,
    neutralCount,
    currentPrice,
    entryPrice,
    spreadPips,
    tpPips,
    slPips,
    tpPrice,
    slPrice,
    rawTpPips,
    atrPips,
    votes,
    newsGuard,
    requiredAgreeCount: effectiveRequiredAgreeCount,
    opposingCount,
    rrRatio,
    filterReasonCode,
    filterReasonMs,
    filterReasonEn,
  };
}

const TIMEFRAME_DURATION_MS: Record<string, number> = {
  '1m': 60_000,
  '5m': 5 * 60_000,
  '15m': 15 * 60_000,
  '30m': 30 * 60_000,
  '1H': 60 * 60_000,
  '4H': 4 * 60 * 60_000,
  '1D': 24 * 60 * 60_000,
  '1W': 7 * 24 * 60 * 60_000,
};

export function getTimeframeDurationMs(timeframe: string): number {
  return TIMEFRAME_DURATION_MS[timeframe] ?? 15 * 60_000;
}

/**
 * Strict Timeframe-Based Validity (75% Rule).
 * 1m=45s, 5m=3m45s, 15m=11m15s, 30m=22m30s, 1H=45m, 4H=3h, 1D=18h, 1W=126h (5d 6h).
 */
export function getSignalValidityDurationMs(timeframe: string): number {
  const tfMs = getTimeframeDurationMs(timeframe);
  return Math.round(tfMs * 0.75);
}

/**
 * Mandatory cooldown duration after a LOSS invalidation per pair + timeframe:
 * 1m = 2 full candles (2m), 5m = 2 full candles (10m), 15m+ = 1 full candle.
 */
export function getLossCooldownDurationMs(timeframe: string): number {
  const tfMs = TIMEFRAME_DURATION_MS[timeframe] ?? 15 * 60_000;
  if (timeframe === '1m' || timeframe === '5m') {
    return tfMs * 2;
  }
  return tfMs;
}

/**
 * Formats an elapsed duration in seconds cleanly for logs (e.g., "12s", "1m 15s", "1h 05m").
 */
export function formatElapsedDuration(totalSeconds: number): string {
  const safeSec = Math.max(0, Math.round(totalSeconds));
  if (safeSec < 60) {
    return `${safeSec}s`;
  }
  const hours = Math.floor(safeSec / 3600);
  const minutes = Math.floor((safeSec % 3600) / 60);
  const seconds = safeSec % 60;
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

/**
 * Formats a remaining validity duration as MM:SS (< 1h) or HH:MM:SS (>= 1h).
 */
export function formatValidityCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export interface SignalGuardCheckResult {
  invalidated: boolean;
  code: 'SL_BREACH' | 'CONFLUENCE_DROP' | 'ABNORMAL_SPIKE' | null;
  reasonMs: string | null;
  reasonEn: string | null;
  shortReasonMs: string | null;
  shortReasonEn: string | null;
  isLateChasing: boolean;
  progressToTpPct: number;
}

/**
 * Anti-false-signal guard.
 * - SL breach & abnormal opposite ATR spike (> 1.5x ATR) run live on every tick.
 * - Confluence loss checks only when checkConfluence is true (confirmed candle close)
 *   so minor 1–2 tick intrabar flickers never kill a freshly opened signal.
 */
export function evaluateSignalGuardCheck(params: {
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  tpPrice: number;
  slPrice: number;
  livePrice: number;
  confluenceResult: ConfluenceSignalResult;
  currentCandle: Candle | null;
  atrPrice: number | null;
  tradingMode?: SignalTradingMode;
  checkConfluence?: boolean;
}): SignalGuardCheckResult {
  const {
    direction,
    entryPrice,
    tpPrice,
    slPrice,
    livePrice,
    confluenceResult,
    currentCandle,
    atrPrice,
    tradingMode = 'scalper',
    checkConfluence = true,
  } = params;

  // 1. Stop Loss (SL) Breach check (always live, spread-adjusted via livePrice)
  const slBreached = direction === 'BUY' ? livePrice <= slPrice : livePrice >= slPrice;
  if (slBreached) {
    return {
      invalidated: true,
      code: 'SL_BREACH',
      reasonMs: 'Dibatalkan: Harga menembusi SL',
      reasonEn: 'Cancelled: Price breached SL',
      shortReasonMs: 'Harga menembusi SL',
      shortReasonEn: 'Price breached SL',
      isLateChasing: false,
      progressToTpPct: 0,
    };
  }

  // 2. Confluence Drop / Direction Flip check (strictly gated on confirmed candle close)
  if (checkConfluence) {
    const agreesWithActiveDirection = doesDirectionQualifyForMode(
      direction,
      confluenceResult.buyCount,
      confluenceResult.sellCount,
      tradingMode,
      confluenceResult.coreBuyCount,
      confluenceResult.coreSellCount
    );
    if (!confluenceResult.isValidSelection || !agreesWithActiveDirection) {
      return {
        invalidated: true,
        code: 'CONFLUENCE_DROP',
        reasonMs: 'Dibatalkan: Konsensus penunjuk berubah',
        reasonEn: 'Cancelled: Indicator consensus changed',
        shortReasonMs: 'Konsensus penunjuk berubah',
        shortReasonEn: 'Indicator consensus changed',
        isLateChasing: false,
        progressToTpPct: 0,
      };
    }
  }

  // 3. Abnormal Volatility Spike (News/Fakeout): range > 1.5 * ATR in opposite direction
  if (currentCandle && atrPrice !== null && Number.isFinite(atrPrice) && atrPrice > 0) {
    const candleRange = Math.max(0, currentCandle.high - currentCandle.low);
    const oppositeDirection =
      direction === 'BUY' ? currentCandle.close < currentCandle.open : currentCandle.close > currentCandle.open;
    if (oppositeDirection && candleRange > atrPrice * 1.5) {
      return {
        invalidated: true,
        code: 'ABNORMAL_SPIKE',
        reasonMs: 'Dibatalkan: Lonjakan harga abnormal',
        reasonEn: 'Cancelled: Abnormal price spike',
        shortReasonMs: 'Lonjakan harga abnormal',
        shortReasonEn: 'Abnormal price spike',
        isLateChasing: false,
        progressToTpPct: 0,
      };
    }
  }

  // 4. Price Drift / Chasing Warning (> 50% toward TP from entry)
  const totalDistance = direction === 'BUY' ? tpPrice - entryPrice : entryPrice - tpPrice;
  const movedDistance = direction === 'BUY' ? livePrice - entryPrice : entryPrice - livePrice;
  const ratio = totalDistance > 0 ? movedDistance / totalDistance : 0;
  const progressToTpPct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
  const isLateChasing = ratio > 0.5;

  return {
    invalidated: false,
    code: null,
    reasonMs: null,
    reasonEn: null,
    shortReasonMs: null,
    shortReasonEn: null,
    isLateChasing,
    progressToTpPct,
  };
}

/**
 * Rolling FIFO maximum record limit (Profit + Loss) per timeframe.
 */
export const SIGNAL_OUTCOME_LIMITS: Record<string, number> = {
  '1m': 50,
  '5m': 50,
  '15m': 30,
  '30m': 30,
  '1H': 12,
  '4H': 6,
  '1D': 3,
  '1W': 3,
};

export function getOutcomeLimitForTimeframe(timeframe: string): number {
  return SIGNAL_OUTCOME_LIMITS[timeframe] ?? 30;
}

/**
 * Pure FIFO appender: removes oldest records via shift() when Profit + Loss exceeds timeframe limit,
 * then appends the newest outcome record via push(). Deduplicates by record.id.
 */
export function appendSignalOutcomeFifo<
  T extends { id: string; timeframe: string }
>(
  history: Record<string, T[]>,
  record: T
): Record<string, T[]> {
  const tf = record.timeframe;
  const limit = getOutcomeLimitForTimeframe(tf);
  const current = Array.isArray(history[tf]) ? history[tf].slice() : [];

  // Prevent duplicate recording of the same resolved signal
  if (current.some((item) => item.id === record.id)) {
    return history;
  }

  while (current.length >= limit) {
    current.shift();
  }
  current.push(record);

  return {
    ...history,
    [tf]: current,
  };
}

export interface SignalAccuracyStats {
  profitCount: number;
  lossCount: number;
  total: number;
  maxLimit: number;
  winRatePct: number;
  lossRatePct: number;
  winRateLabel: string;
  tone: 'green' | 'amber' | 'red' | 'neutral';
}

export function calculateSignalAccuracyStats(
  records: ReadonlyArray<{ result: 'PROFIT' | 'LOSS' }>,
  timeframe: string
): SignalAccuracyStats {
  const maxLimit = getOutcomeLimitForTimeframe(timeframe);
  let profitCount = 0;
  let lossCount = 0;
  for (const r of records) {
    if (r.result === 'PROFIT') profitCount += 1;
    else if (r.result === 'LOSS') lossCount += 1;
  }
  const total = profitCount + lossCount;
  const winRatePct = total > 0 ? (profitCount / total) * 100 : 0;
  const lossRatePct = total > 0 ? (lossCount / total) * 100 : 0;
  const winRateLabel = total > 0 ? `${winRatePct.toFixed(1)}%` : '0.0%';

  const tone: 'green' | 'amber' | 'red' | 'neutral' =
    total === 0
      ? 'neutral'
      : winRatePct >= 60
      ? 'green'
      : winRatePct >= 45
      ? 'amber'
      : 'red';

  return {
    profitCount,
    lossCount,
    total,
    maxLimit,
    winRatePct,
    lossRatePct,
    winRateLabel,
    tone,
  };
}


