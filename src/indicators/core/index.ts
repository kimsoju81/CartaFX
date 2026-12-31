import { Candle, CoreIndicatorSettings, PriceSource, WatchlistSymbolId } from '../../types/market';

export interface IndicatorPoint {
  time: number;
  value: number;
}

export interface HistogramPoint {
  time: number;
  value: number;
  color: string;
}

export const DEFAULT_CORE_INDICATOR_SETTINGS: CoreIndicatorSettings = {
  ma: {
    enabled: true,
    type: 'EMA',
    period: 20,
    source: 'close',
    color: '#3B82F6',
    lineWidth: 2,
  },
  bb: {
    enabled: false,
    period: 20,
    stdDev: 2,
    source: 'close',
    upperColor: '#60A5FA',
    middleColor: '#94A3B8',
    lowerColor: '#60A5FA',
  },
  ichimoku: {
    enabled: false,
    tenkanPeriod: 9,
    kijunPeriod: 26,
    senkouBPeriod: 52,
    displacement: 26,
    tenkanColor: '#38BDF8',
    kijunColor: '#F59E0B',
    senkouAColor: '#10B981',
    senkouBColor: '#EF4444',
    chikouColor: '#A78BFA',
  },
  rsi: {
    enabled: true,
    period: 14,
    source: 'close',
    overbought: 70,
    oversold: 30,
    color: '#A78BFA',
  },
  macd: {
    enabled: false,
    fastPeriod: 5,
    slowPeriod: 13,
    signalPeriod: 2,
    source: 'close',
    macdColor: '#3B82F6',
    signalColor: '#F59E0B',
    histUpColor: '#10B981',
    histDownColor: '#EF4444',
  },
  stoch: {
    enabled: false,
    kPeriod: 14,
    kSmooth: 3,
    dPeriod: 3,
    method: 'SMA',
    overbought: 80,
    oversold: 20,
    kColor: '#38BDF8',
    dColor: '#F59E0B',
  },
  atr: {
    enabled: false,
    period: 14,
    color: '#F97316',
  },
  alligator: {
    enabled: false,
    jawsPeriod: 50,
    lipsPeriod: 13,
    teethPeriod: 4,
    shift: 0,
    method: 'EMA',
    source: 'close',
    showSignals: true,
    jawsColor: '#EF4444',
    lipsColor: '#3B82F6',
    teethColor: '#10B981',
  },
  autoFib: {
    enabled: false,
    lookbackDays: 1,
    orientation: 'low_to_high',
    showExtensions: true,
    lineColor: '#38BDF8',
    pivotColor: '#FACC15',
  },
  andrewsPitchfork: {
    enabled: false,
    lookbackValue: 3,
    lookbackUnit: 'days',
    showChannel: true,
    medianColor: '#F59E0B',
    upperColor: '#EF4444',
    lowerColor: '#10B981',
  },
  gapTrading: {
    enabled: false,
    minGapPips: 30,
    slDivisor: 2,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  sundayBar: {
    enabled: false,
    minRangePips: 60,
    entryOffsetPips: 10,
    tpPips: 50,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  pivotH1: {
    enabled: false,
    pivotColor: '#FACC15',
    resColor: '#EF4444',
    supColor: '#10B981',
  },
  tripleBreakout: {
    enabled: false,
    aboColor: '#06B6D4',
    lboColor: '#3B82F6',
    usboColor: '#F59E0B',
    patternColor: '#A78BFA',
  },
  asianBreakout: {
    enabled: false,
    minRangePips: 20,
    boxColor: '#06B6D4',
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  londonBreakout: {
    enabled: false,
    minRangePips: 20,
    boxColor: '#3B82F6',
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  usBreakout: {
    enabled: false,
    minRangePips: 15,
    slLevel: '0',
    boxColor: '#F59E0B',
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  senandungSemalam: {
    enabled: false,
    tpPips: 25,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  kaedah150: {
    enabled: false,
    minRangePips: 150,
    tpPips: 20,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  subuhIsnin: {
    enabled: false,
    minRangePips: 30,
    offsetPips: 10,
    tpPips: 30,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  sehariSemalam: {
    enabled: false,
    minRangePips: 90,
    tpPips: 30,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  caReS: {
    enabled: false,
    swingLookback: 5,
    wickBodyRatio: 2,
    tpMinPips: 20,
    tpMaxPips: 80,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  kaedah00ke12: {
    enabled: false,
    tpPips: 20,
    slPips: 20,
    boxColor: '#8B5CF6',
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  kaedah00ke08: {
    enabled: false,
    offsetPips: 12,
    tpPips: 45,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  separuhSemalam: {
    enabled: false,
    offsetPips: 40,
    tpPips: 30,
    slMode: 'median',
    medianColor: '#FACC15',
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  lilinJepun4: {
    enabled: false,
    tpPips: 20,
    boxColor: '#06B6D4',
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  lilinBritish4: {
    enabled: false,
    tpPips: 20,
    boxColor: '#3B82F6',
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  lilinAmerika3: {
    enabled: false,
    tpPips: 20,
    boxColor: '#F97316',
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  kaedahMalas: {
    enabled: false,
    offsetPips: 5,
    tpPips: 10,
    nfpEnabled: true,
    markerColor: '#EAB308',
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  xlitangMalas: {
    enabled: false,
    minBodyPips: 50,
    slPips: 50,
    tpPips: 100,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  rugi1000: {
    enabled: false,
    direction: 'BUY',
    tpMinPips: 100,
    tpMaxPips: 200,
    slPips: 1000,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
  licik15: {
    enabled: false,
    tpPips: 10,
    highlightSessions: true,
    buyColor: '#10B981',
    sellColor: '#EF4444',
  },
};

export function extractSourceSeries(candles: Candle[], source: PriceSource): number[] {
  return candles.map((c) => {
    switch (source) {
      case 'open':
        return c.open;
      case 'high':
        return c.high;
      case 'low':
        return c.low;
      case 'hl2':
        return (c.high + c.low) / 2;
      case 'hlc3':
        return (c.high + c.low + c.close) / 3;
      case 'ohlc4':
        return (c.open + c.high + c.low + c.close) / 4;
      case 'close':
      default:
        return c.close;
    }
  });
}

function calcSmaValues(values: number[], period: number): (number | null)[] {
  const p = Math.max(1, Math.floor(period));
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (values.length < p) return out;
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= p) sum -= values[i - p];
    if (i >= p - 1) out[i] = sum / p;
  }
  return out;
}

function calcEmaValues(values: number[], period: number): (number | null)[] {
  const p = Math.max(1, Math.floor(period));
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (values.length < p) return out;

  let sum = 0;
  for (let i = 0; i < p; i++) sum += values[i];
  let prev = sum / p;
  out[p - 1] = prev;
  const k = 2 / (p + 1);

  for (let i = p; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

function calcLwmaValues(values: number[], period: number): (number | null)[] {
  const p = Math.max(1, Math.floor(period));
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (values.length < p) return out;
  const weightSum = (p * (p + 1)) / 2;

  for (let i = p - 1; i < values.length; i++) {
    let weighted = 0;
    for (let k = 0; k < p; k++) {
      weighted += values[i - p + 1 + k] * (k + 1);
    }
    out[i] = weighted / weightSum;
  }
  return out;
}

/** 1. Moving Average (SMA / EMA / LWMA) */
export function calculateMovingAverage(
  candles: Candle[],
  settings: CoreIndicatorSettings['ma']
): IndicatorPoint[] {
  if (!candles.length) return [];
  const src = extractSourceSeries(candles, settings.source);
  const vals =
    settings.type === 'SMA'
      ? calcSmaValues(src, settings.period)
      : settings.type === 'LWMA'
      ? calcLwmaValues(src, settings.period)
      : calcEmaValues(src, settings.period);

  const out: IndicatorPoint[] = [];
  for (let i = 0; i < candles.length; i++) {
    const v = vals[i];
    if (v !== null && Number.isFinite(v)) {
      out.push({ time: candles[i].time, value: v });
    }
  }
  return out;
}

/** 2. Bollinger Bands */
export function calculateBollingerBands(
  candles: Candle[],
  settings: CoreIndicatorSettings['bb']
): {
  upper: IndicatorPoint[];
  middle: IndicatorPoint[];
  lower: IndicatorPoint[];
} {
  const upper: IndicatorPoint[] = [];
  const middle: IndicatorPoint[] = [];
  const lower: IndicatorPoint[] = [];
  const p = Math.max(2, Math.floor(settings.period));
  if (candles.length < p) return { upper, middle, lower };

  const src = extractSourceSeries(candles, settings.source);
  const sma = calcSmaValues(src, p);

  for (let i = p - 1; i < candles.length; i++) {
    const mid = sma[i];
    if (mid === null) continue;
    let sqSum = 0;
    for (let j = i - p + 1; j <= i; j++) {
      const diff = src[j] - mid;
      sqSum += diff * diff;
    }
    const sd = Math.sqrt(sqSum / p);
    const t = candles[i].time;
    middle.push({ time: t, value: mid });
    upper.push({ time: t, value: mid + settings.stdDev * sd });
    lower.push({ time: t, value: mid - settings.stdDev * sd });
  }
  return { upper, middle, lower };
}

/** 3. Ichimoku Cloud */
export function calculateIchimoku(
  candles: Candle[],
  settings: CoreIndicatorSettings['ichimoku']
): {
  tenkan: IndicatorPoint[];
  kijun: IndicatorPoint[];
  senkouA: IndicatorPoint[];
  senkouB: IndicatorPoint[];
  chikou: IndicatorPoint[];
} {
  const tenkan: IndicatorPoint[] = [];
  const kijun: IndicatorPoint[] = [];
  const senkouA: IndicatorPoint[] = [];
  const senkouB: IndicatorPoint[] = [];
  const chikou: IndicatorPoint[] = [];

  if (!candles.length) return { tenkan, kijun, senkouA, senkouB, chikou };

  const midPoint = (idx: number, period: number): number | null => {
    if (idx < period - 1) return null;
    let hi = -Infinity;
    let lo = Infinity;
    for (let j = idx - period + 1; j <= idx; j++) {
      if (candles[j].high > hi) hi = candles[j].high;
      if (candles[j].low < lo) lo = candles[j].low;
    }
    return (hi + lo) / 2;
  };

  const interval =
    candles.length > 1 ? Math.max(60, candles[candles.length - 1].time - candles[candles.length - 2].time) : 900;
  const disp = Math.max(1, Math.floor(settings.displacement));

  const tenkanArr: (number | null)[] = new Array(candles.length).fill(null);
  const kijunArr: (number | null)[] = new Array(candles.length).fill(null);

  for (let i = 0; i < candles.length; i++) {
    const tVal = midPoint(i, settings.tenkanPeriod);
    const kVal = midPoint(i, settings.kijunPeriod);
    tenkanArr[i] = tVal;
    kijunArr[i] = kVal;

    if (tVal !== null) tenkan.push({ time: candles[i].time, value: tVal });
    if (kVal !== null) kijun.push({ time: candles[i].time, value: kVal });

    const targetIdx = i + disp;
    const futureTime =
      targetIdx < candles.length
        ? candles[targetIdx].time
        : candles[candles.length - 1].time + (targetIdx - (candles.length - 1)) * interval;

    if (tVal !== null && kVal !== null) {
      senkouA.push({ time: futureTime, value: (tVal + kVal) / 2 });
    }

    const sbVal = midPoint(i, settings.senkouBPeriod);
    if (sbVal !== null) {
      senkouB.push({ time: futureTime, value: sbVal });
    }

    const backIdx = i - disp;
    if (backIdx >= 0) {
      chikou.push({ time: candles[backIdx].time, value: candles[i].close });
    }
  }

  return { tenkan, kijun, senkouA, senkouB, chikou };
}

/** 4. Relative Strength Index (RSI) */
export function calculateRSI(
  candles: Candle[],
  settings: CoreIndicatorSettings['rsi']
): IndicatorPoint[] {
  const out: IndicatorPoint[] = [];
  const p = Math.max(2, Math.floor(settings.period));
  if (candles.length <= p) return out;

  const src = extractSourceSeries(candles, settings.source);
  let gainSum = 0;
  let lossSum = 0;

  for (let i = 1; i <= p; i++) {
    const diff = src[i] - src[i - 1];
    if (diff >= 0) gainSum += diff;
    else lossSum += -diff;
  }

  let avgGain = gainSum / p;
  let avgLoss = lossSum / p;
  const firstRsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  out.push({ time: candles[p].time, value: firstRsi });

  for (let i = p + 1; i < src.length; i++) {
    const diff = src[i] - src[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (p - 1) + gain) / p;
    avgLoss = (avgLoss * (p - 1) + loss) / p;
    const rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    out.push({ time: candles[i].time, value: rsi });
  }

  return out;
}

/** 5. MACD (MACD Line, Signal Line, Histogram) */
export function calculateMACD(
  candles: Candle[],
  settings: CoreIndicatorSettings['macd']
): {
  macd: IndicatorPoint[];
  signal: IndicatorPoint[];
  histogram: HistogramPoint[];
} {
  const macd: IndicatorPoint[] = [];
  const signal: IndicatorPoint[] = [];
  const histogram: HistogramPoint[] = [];

  if (candles.length < settings.slowPeriod + settings.signalPeriod) {
    return { macd, signal, histogram };
  }

  const src = extractSourceSeries(candles, settings.source);
  const fast = calcEmaValues(src, settings.fastPeriod);
  const slow = calcEmaValues(src, settings.slowPeriod);

  const macdRaw: number[] = [];
  const macdTimes: number[] = [];

  for (let i = 0; i < candles.length; i++) {
    const f = fast[i];
    const s = slow[i];
    if (f !== null && s !== null) {
      const m = f - s;
      macdRaw.push(m);
      macdTimes.push(candles[i].time);
      macd.push({ time: candles[i].time, value: m });
    }
  }

  const sigValues = calcEmaValues(macdRaw, settings.signalPeriod);
  for (let i = 0; i < macdRaw.length; i++) {
    const sv = sigValues[i];
    if (sv !== null) {
      const t = macdTimes[i];
      const h = macdRaw[i] - sv;
      signal.push({ time: t, value: sv });
      histogram.push({
        time: t,
        value: h,
        color: h >= 0 ? settings.histUpColor : settings.histDownColor,
      });
    }
  }

  return { macd, signal, histogram };
}

/** 6. Stochastic Oscillator (%K, %D) */
export function calculateStochastic(
  candles: Candle[],
  settings: CoreIndicatorSettings['stoch']
): {
  k: IndicatorPoint[];
  d: IndicatorPoint[];
} {
  const kOut: IndicatorPoint[] = [];
  const dOut: IndicatorPoint[] = [];
  const kp = Math.max(2, Math.floor(settings.kPeriod));
  const ks = Math.max(1, Math.floor(settings.kSmooth));
  const dp = Math.max(1, Math.floor(settings.dPeriod));

  if (candles.length < kp + ks + dp) return { k: kOut, d: dOut };

  const rawK: number[] = [];
  const rawTimes: number[] = [];

  for (let i = kp - 1; i < candles.length; i++) {
    let hi = -Infinity;
    let lo = Infinity;
    for (let j = i - kp + 1; j <= i; j++) {
      if (candles[j].high > hi) hi = candles[j].high;
      if (candles[j].low < lo) lo = candles[j].low;
    }
    const denom = hi - lo;
    const val = denom === 0 ? 50 : ((candles[i].close - lo) / denom) * 100;
    rawK.push(val);
    rawTimes.push(candles[i].time);
  }

  const smoothFn = settings.method === 'EMA' ? calcEmaValues : calcSmaValues;
  const smoothK = smoothFn(rawK, ks);
  const validK: number[] = [];
  const validKTimes: number[] = [];

  for (let i = 0; i < smoothK.length; i++) {
    const v = smoothK[i];
    if (v !== null) {
      validK.push(v);
      validKTimes.push(rawTimes[i]);
      kOut.push({ time: rawTimes[i], value: v });
    }
  }

  const dVals = smoothFn(validK, dp);
  for (let i = 0; i < dVals.length; i++) {
    const v = dVals[i];
    if (v !== null) {
      dOut.push({ time: validKTimes[i], value: v });
    }
  }

  return { k: kOut, d: dOut };
}

/** 7. Average True Range (ATR) */
export function calculateATR(
  candles: Candle[],
  settings: CoreIndicatorSettings['atr']
): IndicatorPoint[] {
  const out: IndicatorPoint[] = [];
  const p = Math.max(1, Math.floor(settings.period));
  if (candles.length <= p) return out;

  const trs: number[] = [];
  for (let i = 0; i < candles.length; i++) {
    if (i === 0) {
      trs.push(candles[0].high - candles[0].low);
    } else {
      const h = candles[i].high;
      const l = candles[i].low;
      const pc = candles[i - 1].close;
      trs.push(Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc)));
    }
  }

  let sum = 0;
  for (let i = 0; i < p; i++) sum += trs[i];
  let atr = sum / p;
  out.push({ time: candles[p - 1].time, value: atr });

  for (let i = p; i < trs.length; i++) {
    atr = (atr * (p - 1) + trs[i]) / p;
    out.push({ time: candles[i].time, value: atr });
  }

  return out;
}

export function getPipSize(symbol: WatchlistSymbolId): number {
  if (symbol.includes('JPY')) return 0.01;
  if (symbol === 'XAUUSD') return 0.1;
  if (symbol === 'BTCUSDT') return 1;
  return 0.0001;
}

export interface GapSignal {
  time: number;
  signal: 'BUY' | 'SELL';
  entry: number;
  tp: number;
  sl: number;
  gapPips: number;
}

export interface GapTradingResult {
  signals: GapSignal[];
  latest: GapSignal | null;
  pipSize: number;
}

/** 8. Asas Dagang Jurang (Gap Trading) */
export function calculateGapTrading(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['gapTrading']
): GapTradingResult {
  const pipSize = getPipSize(symbol);
  const signals: GapSignal[] = [];
  if (candles.length < 2) return { signals, latest: null, pipSize };

  const minGap = Math.max(1, settings.minGapPips);
  const divisor = settings.slDivisor === 3 ? 3 : 2;

  for (let i = 1; i < candles.length; i++) {
    const prev = candles[i - 1];
    const curr = candles[i];
    const gapDist = Math.abs(curr.open - prev.close);
    const gapPips = gapDist / pipSize;

    if (gapPips >= minGap) {
      if (curr.open < prev.close) {
        signals.push({
          time: curr.time,
          signal: 'BUY',
          entry: curr.open,
          tp: prev.close,
          sl: curr.open - gapDist / divisor,
          gapPips,
        });
      } else if (curr.open > prev.close) {
        signals.push({
          time: curr.time,
          signal: 'SELL',
          entry: curr.open,
          tp: prev.close,
          sl: curr.open + gapDist / divisor,
          gapPips,
        });
      }
    }
  }

  return {
    signals,
    latest: signals.length ? signals[signals.length - 1] : null,
    pipSize,
  };
}

export interface SundayBarResult {
  sessionDate: string;
  highT: number;
  lowR: number;
  rangePips: number;
  isRisky: boolean;
  buyStop: number;
  buySl: number;
  buyTp: number;
  sellStop: number;
  sellSl: number;
  sellTp: number;
  sessionStartTime: number;
  sessionEndTime: number;
}

/** 9. Bar Ahad (Sunday Bar) — Monday Asian Session up to 11:59 AM MYT (03:59 UTC) */
export function calculateSundayBar(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['sundayBar']
): SundayBarResult | null {
  if (!candles.length) return null;
  const pipSize = getPipSize(symbol);

  const mondayGroups = new Map<string, Candle[]>();
  for (const c of candles) {
    // MYT = UTC + 8 hours
    const myt = new Date((c.time + 8 * 3600) * 1000);
    if (myt.getUTCDay() === 1 && myt.getUTCHours() < 12) {
      const dateKey = myt.toISOString().slice(0, 10);
      const arr = mondayGroups.get(dateKey) || [];
      arr.push(c);
      mondayGroups.set(dateKey, arr);
    }
  }

  if (mondayGroups.size === 0) return null;

  const dates = Array.from(mondayGroups.keys()).sort();
  const latestDate = dates[dates.length - 1];
  const session = mondayGroups.get(latestDate)!;

  let highT = -Infinity;
  let lowR = Infinity;
  for (const c of session) {
    if (c.high > highT) highT = c.high;
    if (c.low < lowR) lowR = c.low;
  }

  const rangePips = (highT - lowR) / pipSize;
  const offset = settings.entryOffsetPips * pipSize;
  const tpDist = settings.tpPips * pipSize;

  const buyStop = highT + offset;
  const buySl = lowR - offset;
  const buyTp = buyStop + tpDist;

  const sellStop = lowR - offset;
  const sellSl = highT + offset;
  const sellTp = sellStop - tpDist;

  return {
    sessionDate: latestDate,
    highT,
    lowR,
    rangePips,
    isRisky: rangePips < settings.minRangePips,
    buyStop,
    buySl,
    buyTp,
    sellStop,
    sellSl,
    sellTp,
    sessionStartTime: session[0].time,
    sessionEndTime: session[session.length - 1].time,
  };
}

export interface PivotH1Result {
  pivot: number;
  r1: number;
  r2: number;
  r3: number;
  s1: number;
  s2: number;
  s3: number;
  bias: 'BUY' | 'SELL' | 'NEUTRAL';
  dayOpen: number;
  prevHigh: number;
  prevLow: number;
  prevClose: number;
}

/** 10. Strategi Pemusatan (Pivot H1) — Daily Pivot from previous trading day, bias at 00:00 chart time (05:00 MYT / 21:00 UTC) */
export function calculatePivotH1(candles: Candle[]): PivotH1Result | null {
  if (candles.length < 2) return null;

  // Align 00:00 chart time to 05:00 MYT (21:00 UTC) => UTC+3 offset
  const dayGroups = new Map<string, Candle[]>();
  for (const c of candles) {
    const chartDate = new Date((c.time + 3 * 3600) * 1000).toISOString().slice(0, 10);
    const arr = dayGroups.get(chartDate) || [];
    arr.push(c);
    dayGroups.set(chartDate, arr);
  }

  const days = Array.from(dayGroups.keys()).sort();
  if (days.length < 2) return null;

  const prevDay = dayGroups.get(days[days.length - 2])!;
  const currDay = dayGroups.get(days[days.length - 1])!;

  let prevHigh = -Infinity;
  let prevLow = Infinity;
  for (const c of prevDay) {
    if (c.high > prevHigh) prevHigh = c.high;
    if (c.low < prevLow) prevLow = c.low;
  }
  const prevClose = prevDay[prevDay.length - 1].close;

  const pivot = (prevHigh + prevLow + prevClose) / 3;
  const range = prevHigh - prevLow;
  const r1 = 2 * pivot - prevLow;
  const r2 = pivot + range;
  const r3 = r1 + range;
  const s1 = 2 * pivot - prevHigh;
  const s2 = pivot - range;
  const s3 = s1 - range;

  const dayOpen = currDay[0].open;
  const bias: 'BUY' | 'SELL' | 'NEUTRAL' =
    dayOpen > pivot ? 'BUY' : dayOpen < pivot ? 'SELL' : 'NEUTRAL';

  return {
    pivot,
    r1,
    r2,
    r3,
    s1,
    s2,
    s3,
    bias,
    dayOpen,
    prevHigh,
    prevLow,
    prevClose,
  };
}

export interface BreakoutSessionWindow {
  session: string;
  dateKey: string;
  startTime: number;
  endTime: number;
  color: string;
}

export interface CandlePatternSignal {
  time: number;
  label: '3 Askar' | '3 Gagak' | 'Doji' | 'Hammer' | 'Star';
  direction: 'bull' | 'bear' | 'neutral';
}

export interface TripleBreakoutResult {
  sessions: BreakoutSessionWindow[];
  patterns: CandlePatternSignal[];
}

/** 11. Letusan Kembar Tiga (Triple Break Out) */
export function calculateTripleBreakout(
  candles: Candle[],
  settings: CoreIndicatorSettings['tripleBreakout']
): TripleBreakoutResult {
  const sessions: BreakoutSessionWindow[] = [];
  const patterns: CandlePatternSignal[] = [];
  if (!candles.length) return { sessions, patterns };

  // Group session windows by MYT date (UTC + 8)
  const windowMap = new Map<string, BreakoutSessionWindow>();
  const nearBreakIndices = new Set<number>();

  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const myt = new Date((c.time + 8 * 3600) * 1000);
    const h = myt.getUTCHours();
    const dateKey = myt.toISOString().slice(0, 10);

    let sessionType: 'ABO' | 'LBO' | 'USBO' | null = null;
    let color = settings.aboColor;
    if (h >= 5 && h <= 8) {
      sessionType = 'ABO';
      color = settings.aboColor;
    } else if (h >= 10 && h <= 13) {
      sessionType = 'LBO';
      color = settings.lboColor;
    } else if (h >= 17 && h <= 19) {
      sessionType = 'USBO';
      color = settings.usboColor;
    }

    if (sessionType) {
      const key = `${dateKey}_${sessionType}`;
      const existing = windowMap.get(key);
      if (!existing) {
        windowMap.set(key, {
          session: sessionType,
          dateKey,
          startTime: c.time,
          endTime: c.time,
          color,
        });
      } else {
        existing.endTime = c.time;
      }
      // Mark session candles & immediate post-session breakout candle
      nearBreakIndices.add(i);
      if (i + 1 < candles.length) nearBreakIndices.add(i + 1);
    }
  }

  sessions.push(...Array.from(windowMap.values()));

  // Detect candlestick confirmation patterns near session breaks
  let lastPatternIdx = -10;
  for (let i = 2; i < candles.length; i++) {
    if (nearBreakIndices.size > 0 && !nearBreakIndices.has(i)) continue;
    if (i - lastPatternIdx < 3) continue; // Avoid overlapping labels

    const c0 = candles[i - 2];
    const c1 = candles[i - 1];
    const c2 = candles[i];

    const body2 = Math.abs(c2.close - c2.open);
    const range2 = c2.high - c2.low;
    const upperWick2 = c2.high - Math.max(c2.open, c2.close);
    const lowerWick2 = Math.min(c2.open, c2.close) - c2.low;

    const isBull = (c: Candle) => c.close > c.open && Math.abs(c.close - c.open) > (c.high - c.low) * 0.42;
    const isBear = (c: Candle) => c.close < c.open && Math.abs(c.close - c.open) > (c.high - c.low) * 0.42;

    if (isBull(c0) && isBull(c1) && isBull(c2) && c2.close > c1.close && c1.close > c0.close) {
      patterns.push({ time: c2.time, label: '3 Askar', direction: 'bull' });
      lastPatternIdx = i;
    } else if (isBear(c0) && isBear(c1) && isBear(c2) && c2.close < c1.close && c1.close < c0.close) {
      patterns.push({ time: c2.time, label: '3 Gagak', direction: 'bear' });
      lastPatternIdx = i;
    } else if (range2 > 0 && body2 <= range2 * 0.12) {
      patterns.push({ time: c2.time, label: 'Doji', direction: 'neutral' });
      lastPatternIdx = i;
    } else if (body2 > 0 && lowerWick2 >= body2 * 2 && upperWick2 <= body2 * 0.55) {
      patterns.push({ time: c2.time, label: 'Hammer', direction: 'bull' });
      lastPatternIdx = i;
    } else if (body2 > 0 && upperWick2 >= body2 * 2 && lowerWick2 <= body2 * 0.55) {
      patterns.push({ time: c2.time, label: 'Star', direction: 'bear' });
      lastPatternIdx = i;
    }
  }

  return { sessions: sessions.slice(-18), patterns: patterns.slice(-20) };
}

export interface BreakoutBoxFibResult {
  kind: 'ABO' | 'LBO' | 'USBO' | '5ke17' | '4L-JPY' | '4L-GBP' | '3L-USD';
  dateKey: string;
  startTime: number;
  endTime: number;
  highT: number;
  lowR: number;
  rangePips: number;
  isLowRange: boolean;
  bias: 'BUY' | 'SELL';
  fib0: number;
  fib50: number;
  fib100: number;
  fib1618: number;
  fib2618?: number;
}

/** 12. Letusan Asia (ABO) — First 4 H1 candles of the day (05:00 - 08:59 MYT) */
export function calculateAsianBreakout(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['asianBreakout']
): BreakoutBoxFibResult | null {
  if (!candles.length) return null;
  const pipSize = getPipSize(symbol);

  const dayBoxes = new Map<string, Candle[]>();
  for (const c of candles) {
    const myt = new Date((c.time + 8 * 3600) * 1000);
    const h = myt.getUTCHours();
    if (h >= 5 && h <= 8) {
      const dateKey = myt.toISOString().slice(0, 10);
      const arr = dayBoxes.get(dateKey) || [];
      arr.push(c);
      dayBoxes.set(dateKey, arr);
    }
  }

  if (!dayBoxes.size) return null;
  const latestKey = Array.from(dayBoxes.keys()).sort().pop()!;
  const box = dayBoxes.get(latestKey)!;

  let highT = -Infinity;
  let lowR = Infinity;
  for (const c of box) {
    if (c.high > highT) highT = c.high;
    if (c.low < lowR) lowR = c.low;
  }

  const range = highT - lowR;
  const rangePips = range / pipSize;
  const mid = (highT + lowR) / 2;

  const pivotRes = calculatePivotH1(candles);
  const lastClose = candles[candles.length - 1].close;
  const bias: 'BUY' | 'SELL' =
    pivotRes && pivotRes.bias !== 'NEUTRAL'
      ? pivotRes.bias
      : lastClose >= mid
      ? 'BUY'
      : 'SELL';

  return {
    kind: 'ABO',
    dateKey: latestKey,
    startTime: box[0].time,
    endTime: box[box.length - 1].time,
    highT,
    lowR,
    rangePips,
    isLowRange: rangePips < settings.minRangePips,
    bias,
    fib0: bias === 'BUY' ? lowR : highT,
    fib50: mid,
    fib100: bias === 'BUY' ? highT : lowR,
    fib1618: bias === 'BUY' ? lowR + 1.618 * range : highT - 1.618 * range,
  };
}

/** 13. Letusan London (LBO) — 4 H1 candles from 06:00 to 09:59 chart time (11:00 - 14:59 MYT) */
export function calculateLondonBreakout(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['londonBreakout']
): BreakoutBoxFibResult | null {
  if (!candles.length) return null;
  const pipSize = getPipSize(symbol);

  const dayBoxes = new Map<string, Candle[]>();
  for (const c of candles) {
    // Chart time 00:00 = 05:00 MYT (21:00 UTC) => UTC + 3h
    const chartTime = new Date((c.time + 3 * 3600) * 1000);
    const h = chartTime.getUTCHours();
    if (h >= 6 && h <= 9) {
      const dateKey = chartTime.toISOString().slice(0, 10);
      const arr = dayBoxes.get(dateKey) || [];
      arr.push(c);
      dayBoxes.set(dateKey, arr);
    }
  }

  if (!dayBoxes.size) return null;
  const latestKey = Array.from(dayBoxes.keys()).sort().pop()!;
  const box = dayBoxes.get(latestKey)!;

  let highT = -Infinity;
  let lowR = Infinity;
  for (const c of box) {
    if (c.high > highT) highT = c.high;
    if (c.low < lowR) lowR = c.low;
  }

  const range = highT - lowR;
  const rangePips = range / pipSize;
  const mid = (highT + lowR) / 2;

  const lastClose = candles[candles.length - 1].close;
  const pivotRes = calculatePivotH1(candles);
  const bias: 'BUY' | 'SELL' =
    lastClose > highT
      ? 'BUY'
      : lastClose < lowR
      ? 'SELL'
      : pivotRes && pivotRes.bias !== 'NEUTRAL'
      ? pivotRes.bias
      : lastClose >= mid
      ? 'BUY'
      : 'SELL';

  return {
    kind: 'LBO',
    dateKey: latestKey,
    startTime: box[0].time,
    endTime: box[box.length - 1].time,
    highT,
    lowR,
    rangePips,
    isLowRange: rangePips < settings.minRangePips,
    bias,
    fib0: bias === 'BUY' ? lowR : highT,
    fib50: mid,
    fib100: bias === 'BUY' ? highT : lowR,
    fib1618: bias === 'BUY' ? lowR + 1.618 * range : highT - 1.618 * range,
    fib2618: bias === 'BUY' ? lowR + 2.618 * range : highT - 2.618 * range,
  };
}

/** 14. Letusan Amerika (USBO) — 3 H1 candles 12:00 - 14:59 chart time (17:00 - 19:59 MYT) */
export function calculateUsBreakout(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['usBreakout']
): BreakoutBoxFibResult | null {
  if (!candles.length) return null;
  const pipSize = getPipSize(symbol);

  const dayBoxes = new Map<string, Candle[]>();
  for (const c of candles) {
    const myt = new Date((c.time + 8 * 3600) * 1000);
    const h = myt.getUTCHours();
    if (h >= 17 && h <= 19) {
      const dateKey = myt.toISOString().slice(0, 10);
      const arr = dayBoxes.get(dateKey) || [];
      arr.push(c);
      dayBoxes.set(dateKey, arr);
    }
  }

  if (!dayBoxes.size) return null;
  const latestKey = Array.from(dayBoxes.keys()).sort().pop()!;
  const box = dayBoxes.get(latestKey)!;

  let highT = -Infinity;
  let lowR = Infinity;
  for (const c of box) {
    if (c.high > highT) highT = c.high;
    if (c.low < lowR) lowR = c.low;
  }

  const range = highT - lowR;
  const rangePips = range / pipSize;
  const mid = (highT + lowR) / 2;

  const lastClose = candles[candles.length - 1].close;
  const pivotRes = calculatePivotH1(candles);
  const bias: 'BUY' | 'SELL' =
    lastClose > highT
      ? 'BUY'
      : lastClose < lowR
      ? 'SELL'
      : pivotRes && pivotRes.bias !== 'NEUTRAL'
      ? pivotRes.bias
      : lastClose >= mid
      ? 'BUY'
      : 'SELL';

  return {
    kind: 'USBO',
    dateKey: latestKey,
    startTime: box[0].time,
    endTime: box[box.length - 1].time,
    highT,
    lowR,
    rangePips,
    isLowRange: rangePips < settings.minRangePips,
    bias,
    fib0: bias === 'BUY' ? lowR : highT,
    fib50: mid,
    fib100: bias === 'BUY' ? highT : lowR,
    fib1618: bias === 'BUY' ? lowR + 1.618 * range : highT - 1.618 * range,
    fib2618: bias === 'BUY' ? lowR + 2.618 * range : highT - 2.618 * range,
  };
}

export interface SenandungSemalamResult {
  prevHighT: number;
  prevLowR: number;
  buyStop: number;
  buyTp: number;
  buySl: number;
  sellStop: number;
  sellTp: number;
  sellSl: number;
  tpPips: number;
}

/** 15. Kaedah Senandung Semalam — Previous day's High (T) & Low (R) */
export function calculateSenandungSemalam(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['senandungSemalam']
): SenandungSemalamResult | null {
  if (candles.length < 2) return null;
  const pipSize = getPipSize(symbol);

  const dayGroups = new Map<string, Candle[]>();
  for (const c of candles) {
    const dayKey = new Date((c.time + 3 * 3600) * 1000).toISOString().slice(0, 10);
    const arr = dayGroups.get(dayKey) || [];
    arr.push(c);
    dayGroups.set(dayKey, arr);
  }

  const days = Array.from(dayGroups.keys()).sort();
  if (days.length < 2) return null;

  const prevDay = dayGroups.get(days[days.length - 2])!;
  let prevHighT = -Infinity;
  let prevLowR = Infinity;
  for (const c of prevDay) {
    if (c.high > prevHighT) prevHighT = c.high;
    if (c.low < prevLowR) prevLowR = c.low;
  }

  const tpDist = settings.tpPips * pipSize;

  return {
    prevHighT,
    prevLowR,
    buyStop: prevHighT,
    buyTp: prevHighT + tpDist,
    buySl: prevLowR,
    sellStop: prevLowR,
    sellTp: prevLowR - tpDist,
    sellSl: prevHighT,
    tpPips: settings.tpPips,
  };
}

export interface Kaedah150Result {
  prevRangePips: number;
  isValid: boolean;
  todayOpen: number;
  entryOffset: number;
  buyStop: number;
  buyTp: number;
  sellStop: number;
  sellTp: number;
  tpPips: number;
}

/** 16. Kaedah 150 — Yesterday range N >= 150 pips, Entry offset E = 0.30 * N from today Open */
export function calculateKaedah150(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['kaedah150']
): Kaedah150Result | null {
  if (candles.length < 2) return null;
  const pipSize = getPipSize(symbol);

  const dayGroups = new Map<string, Candle[]>();
  for (const c of candles) {
    const dayKey = new Date((c.time + 3 * 3600) * 1000).toISOString().slice(0, 10);
    const arr = dayGroups.get(dayKey) || [];
    arr.push(c);
    dayGroups.set(dayKey, arr);
  }

  const days = Array.from(dayGroups.keys()).sort();
  if (days.length < 2) return null;

  const prevDay = dayGroups.get(days[days.length - 2])!;
  const currDay = dayGroups.get(days[days.length - 1])!;

  let prevHigh = -Infinity;
  let prevLow = Infinity;
  for (const c of prevDay) {
    if (c.high > prevHigh) prevHigh = c.high;
    if (c.low < prevLow) prevLow = c.low;
  }

  const prevRange = prevHigh - prevLow;
  const prevRangePips = prevRange / pipSize;
  const isValid = prevRangePips >= settings.minRangePips;
  const entryOffset = 0.3 * prevRange;
  const todayOpen = currDay[0].open;
  const tpDist = settings.tpPips * pipSize;

  const buyStop = todayOpen + entryOffset;
  const sellStop = todayOpen - entryOffset;

  return {
    prevRangePips,
    isValid,
    todayOpen,
    entryOffset,
    buyStop,
    buyTp: buyStop + tpDist,
    sellStop,
    sellTp: sellStop - tpDist,
    tpPips: settings.tpPips,
  };
}

export interface SubuhIsninResult {
  fridayDate: string;
  fridayHigh: number;
  fridayLow: number;
  fridayRangePips: number;
  weekendGapPips: number;
  hasWeekendGap: boolean;
  isValid: boolean;
  buyStop: number;
  buyTp: number;
  buySl: number;
  sellStop: number;
  sellTp: number;
  sellSl: number;
  tpPips: number;
  note: string;
}

/**
 * 17. Kaedah Subuh Isnin (SIS)
 * At Monday 00:00 chart time, inspect the last candle of Friday.
 * Check if Friday candle range >= 30 pips (or if a weekend gap exists).
 */
export function calculateSubuhIsnin(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['subuhIsnin']
): SubuhIsninResult | null {
  if (candles.length < 2) return null;
  const pipSize = getPipSize(symbol);

  // Locate the latest Friday candle (using 00:00 chart time = UTC + 3h)
  let fridayIdx = -1;
  for (let i = candles.length - 1; i >= 0; i--) {
    const chartDate = new Date((candles[i].time + 3 * 3600) * 1000);
    if (chartDate.getUTCDay() === 5) {
      fridayIdx = i;
      break;
    }
  }

  // Fallback for W1 candles where weekly bar open falls on Sunday/Monday
  if (fridayIdx === -1) {
    return null;
  }

  const lastFridayCandle = candles[fridayIdx];
  const fridayDate = new Date((lastFridayCandle.time + 3 * 3600) * 1000).toISOString().slice(0, 10);
  const fridayHigh = lastFridayCandle.high;
  const fridayLow = lastFridayCandle.low;
  const fridayRangePips = (fridayHigh - fridayLow) / pipSize;

  // Check if a weekend gap exists between Friday's last close and the next market open candle
  let weekendGapPips = 0;
  for (let j = fridayIdx + 1; j < candles.length; j++) {
    const nextChartDate = new Date((candles[j].time + 3 * 3600) * 1000);
    const nextKey = nextChartDate.toISOString().slice(0, 10);
    if (nextKey !== fridayDate) {
      weekendGapPips = Math.abs(candles[j].open - lastFridayCandle.close) / pipSize;
      break;
    }
  }

  const hasWeekendGap = weekendGapPips >= 3;
  const isValid = fridayRangePips >= settings.minRangePips || hasWeekendGap;

  const offset = settings.offsetPips * pipSize;
  const tpDist = settings.tpPips * pipSize;

  const buyStop = fridayHigh + offset;
  const sellStop = fridayLow - offset;

  return {
    fridayDate,
    fridayHigh,
    fridayLow,
    fridayRangePips,
    weekendGapPips,
    hasWeekendGap,
    isValid,
    buyStop,
    buyTp: buyStop + tpDist,
    buySl: sellStop,
    sellStop,
    sellTp: sellStop - tpDist,
    sellSl: buyStop,
    tpPips: settings.tpPips,
    note: 'Batal salah satu pesanan sebaik sahaja satu dipicu',
  };
}

export interface SehariSemalamResult {
  prevHigh: number;
  prevLow: number;
  prevRangePips: number;
  detectedPattern: 'Doji' | 'Hammer' | 'Star' | 'Inside Bar' | null;
  isRangeValid: boolean;
  isValid: boolean;
  buyStop: number;
  buyTp: number;
  sellStop: number;
  sellTp: number;
  tpPips: number;
}

/**
 * 18. Kaedah Sehari Semalam
 * Measure yesterday's candle size (>= 90 pips).
 * Flag "TIDAK SAH (Paten Kebalikan/Inside Bar)" if yesterday is Doji, Star, Hammer, or Inside Bar.
 */
export function calculateSehariSemalam(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['sehariSemalam']
): SehariSemalamResult | null {
  if (candles.length < 2) return null;
  const pipSize = getPipSize(symbol);

  const dayGroups = new Map<string, Candle[]>();
  for (const c of candles) {
    const dayKey = new Date((c.time + 3 * 3600) * 1000).toISOString().slice(0, 10);
    const arr = dayGroups.get(dayKey) || [];
    arr.push(c);
    dayGroups.set(dayKey, arr);
  }

  const days = Array.from(dayGroups.keys()).sort();
  if (days.length < 2) return null;

  const aggregateDay = (list: Candle[]) => {
    let high = -Infinity;
    let low = Infinity;
    for (const c of list) {
      if (c.high > high) high = c.high;
      if (c.low < low) low = c.low;
    }
    return {
      open: list[0].open,
      high,
      low,
      close: list[list.length - 1].close,
    };
  };

  const prev = aggregateDay(dayGroups.get(days[days.length - 2])!);
  const twoDaysAgo = days.length >= 3 ? aggregateDay(dayGroups.get(days[days.length - 3])!) : null;

  const prevRange = prev.high - prev.low;
  const prevRangePips = prevRange / pipSize;
  const body = Math.abs(prev.close - prev.open);
  const upperWick = prev.high - Math.max(prev.open, prev.close);
  const lowerWick = Math.min(prev.open, prev.close) - prev.low;

  let detectedPattern: SehariSemalamResult['detectedPattern'] = null;
  if (twoDaysAgo && prev.high <= twoDaysAgo.high && prev.low >= twoDaysAgo.low) {
    detectedPattern = 'Inside Bar';
  } else if (prevRange > 0 && body <= prevRange * 0.12) {
    detectedPattern = 'Doji';
  } else if (body > 0 && lowerWick >= body * 2 && upperWick <= body * 0.55) {
    detectedPattern = 'Hammer';
  } else if (body > 0 && upperWick >= body * 2 && lowerWick <= body * 0.55) {
    detectedPattern = 'Star';
  }

  const isRangeValid = prevRangePips >= settings.minRangePips;
  const isValid = isRangeValid && detectedPattern === null;
  const tpDist = settings.tpPips * pipSize;

  return {
    prevHigh: prev.high,
    prevLow: prev.low,
    prevRangePips,
    detectedPattern,
    isRangeValid,
    isValid,
    buyStop: prev.high,
    buyTp: prev.high + tpDist,
    sellStop: prev.low,
    sellTp: prev.low - tpDist,
    tpPips: settings.tpPips,
  };
}

export interface CaReSSignal {
  pinTime: number;
  entryTime: number;
  signal: 'BUY' | 'SELL';
  entry: number;
  sl: number;
  tpMin: number;
  tpMax: number;
  wickRatio: number;
}

export interface CaReSResult {
  signals: CaReSSignal[];
  latest: CaReSSignal | null;
}

/**
 * 19. Kaedah Lawan Tren (CaReS)
 * Detect Pin Bar candlestick reversal signals (long wick >= 2x body, small body near one end)
 * occurring after a bullish or bearish swing.
 */
export function calculateCaReS(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['caReS']
): CaReSResult {
  const lookback = Math.max(3, settings.swingLookback);
  if (candles.length < lookback + 2) return { signals: [], latest: null };

  const pipSize = getPipSize(symbol);
  const ratioReq = Math.max(1.5, settings.wickBodyRatio);
  const signals: CaReSSignal[] = [];

  for (let i = lookback; i < candles.length - 1; i++) {
    const c = candles[i];
    const nextCandle = candles[i + 1];
    const range = c.high - c.low;
    if (range <= 0) continue;

    const body = Math.abs(c.close - c.open);
    const bodyTop = Math.max(c.open, c.close);
    const bodyBottom = Math.min(c.open, c.close);
    const upperWick = c.high - bodyTop;
    const lowerWick = bodyBottom - c.low;

    // Small body near one end (<= 35% of total candle range)
    if (body > range * 0.35) continue;

    let swingHigh = -Infinity;
    let swingLow = Infinity;
    for (let k = i - lookback; k < i; k++) {
      if (candles[k].high > swingHigh) swingHigh = candles[k].high;
      if (candles[k].low < swingLow) swingLow = candles[k].low;
    }

    const effBody = Math.max(body, range * 0.04);

    // Bullish Pin Bar after bearish swing: long lower wick >= 2x body, body near top
    const isBearishSwing = c.low <= swingLow && candles[i - lookback].high > c.low;
    const isBullPin =
      lowerWick >= effBody * ratioReq &&
      lowerWick >= range * 0.55 &&
      upperWick <= range * 0.22 &&
      bodyBottom >= c.low + range * 0.6;

    // Bearish Pin Bar after bullish swing: long upper wick >= 2x body, body near bottom
    const isBullishSwing = c.high >= swingHigh && candles[i - lookback].low < c.high;
    const isBearPin =
      upperWick >= effBody * ratioReq &&
      upperWick >= range * 0.55 &&
      lowerWick <= range * 0.22 &&
      bodyTop <= c.high - range * 0.6;

    if (isBearishSwing && isBullPin) {
      const entry = nextCandle.open;
      signals.push({
        pinTime: c.time,
        entryTime: nextCandle.time,
        signal: 'BUY',
        entry,
        sl: c.low,
        tpMin: entry + settings.tpMinPips * pipSize,
        tpMax: entry + settings.tpMaxPips * pipSize,
        wickRatio: lowerWick / effBody,
      });
    } else if (isBullishSwing && isBearPin) {
      const entry = nextCandle.open;
      signals.push({
        pinTime: c.time,
        entryTime: nextCandle.time,
        signal: 'SELL',
        entry,
        sl: c.high,
        tpMin: entry - settings.tpMinPips * pipSize,
        tpMax: entry - settings.tpMaxPips * pipSize,
        wickRatio: upperWick / effBody,
      });
    }
  }

  const trimmed = signals.slice(-24);
  return {
    signals: trimmed,
    latest: trimmed.length ? trimmed[trimmed.length - 1] : null,
  };
}

export interface Kaedah00ke12Result extends BreakoutBoxFibResult {
  buyStop: number;
  buyTp: number;
  buySl: number;
  sellStop: number;
  sellTp: number;
  sellSl: number;
  tpPips: number;
  slPips: number;
}

/**
 * 20. Kaedah 00 ke 12 (5ke17)
 * Find highest High (T) and lowest Low (R) between 00:00 and 12:00 chart time (05:00 - 17:00 MYT).
 */
export function calculateKaedah00ke12(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['kaedah00ke12']
): Kaedah00ke12Result | null {
  if (!candles.length) return null;
  const pipSize = getPipSize(symbol);

  const dayBoxes = new Map<string, Candle[]>();
  for (const c of candles) {
    // 00:00 - 12:00 chart time = 05:00 - 17:00 MYT (UTC+3h hours 0..11)
    const chartTime = new Date((c.time + 3 * 3600) * 1000);
    const h = chartTime.getUTCHours();
    if (h >= 0 && h < 12) {
      const dateKey = chartTime.toISOString().slice(0, 10);
      const arr = dayBoxes.get(dateKey) || [];
      arr.push(c);
      dayBoxes.set(dateKey, arr);
    }
  }

  if (!dayBoxes.size) return null;
  const latestKey = Array.from(dayBoxes.keys()).sort().pop()!;
  const box = dayBoxes.get(latestKey)!;

  let highT = -Infinity;
  let lowR = Infinity;
  for (const c of box) {
    if (c.high > highT) highT = c.high;
    if (c.low < lowR) lowR = c.low;
  }

  const rangePips = (highT - lowR) / pipSize;
  const mid = (highT + lowR) / 2;
  const tpDist = settings.tpPips * pipSize;
  const slDist = settings.slPips * pipSize;
  const lastClose = candles[candles.length - 1].close;
  const bias: 'BUY' | 'SELL' = lastClose >= mid ? 'BUY' : 'SELL';

  return {
    kind: '5ke17',
    dateKey: latestKey,
    startTime: box[0].time,
    endTime: box[box.length - 1].time,
    highT,
    lowR,
    rangePips,
    isLowRange: false,
    bias,
    fib0: lowR,
    fib50: mid,
    fib100: highT,
    fib1618: highT + tpDist,
    buyStop: highT,
    buyTp: highT + tpDist,
    buySl: highT - slDist,
    sellStop: lowR,
    sellTp: lowR - tpDist,
    sellSl: lowR + slDist,
    tpPips: settings.tpPips,
    slPips: settings.slPips,
  };
}

export interface Kaedah00ke08Result {
  dateKey: string;
  candleTime: number;
  openPrice: number;
  offsetPips: number;
  tpPips: number;
  buyStop: number;
  buyTp: number;
  buySl: number;
  sellStop: number;
  sellTp: number;
  sellSl: number;
}

/**
 * 21. Kaedah 00 ke 08 (5ke3)
 * Capture the Open price of the new candle at 08:00 chart time (16:00 MYT / 04:00 PM MYT).
 */
export function calculateKaedah00ke08(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['kaedah00ke08']
): Kaedah00ke08Result | null {
  if (!candles.length) return null;
  const pipSize = getPipSize(symbol);

  const dayCandles = new Map<string, Candle[]>();
  for (const c of candles) {
    const myt = new Date((c.time + 8 * 3600) * 1000);
    if (myt.getUTCHours() === 16) {
      const dateKey = myt.toISOString().slice(0, 10);
      const arr = dayCandles.get(dateKey) || [];
      arr.push(c);
      dayCandles.set(dateKey, arr);
    }
  }

  if (!dayCandles.size) return null;
  const latestKey = Array.from(dayCandles.keys()).sort().pop()!;
  const targetCandle = dayCandles.get(latestKey)![0];

  const openPrice = targetCandle.open;
  const offset = settings.offsetPips * pipSize;
  const tpDist = settings.tpPips * pipSize;

  const buyStop = openPrice + offset;
  const sellStop = openPrice - offset;

  return {
    dateKey: latestKey,
    candleTime: targetCandle.time,
    openPrice,
    offsetPips: settings.offsetPips,
    tpPips: settings.tpPips,
    buyStop,
    buyTp: buyStop + tpDist,
    buySl: sellStop,
    sellStop,
    sellTp: sellStop - tpDist,
    sellSl: buyStop,
  };
}

export interface SeparuhSemalamResult {
  prevHighT: number;
  prevLowR: number;
  medianM: number;
  todayOpen: number;
  bias: 'BUY' | 'SELL' | 'NEUTRAL';
  pendingOrder: number | null;
  tp: number | null;
  sl: number | null;
  offsetPips: number;
  tpPips: number;
  slMode: 'median' | '20p';
}

/**
 * 22. Kaedah Separuh Semalam
 * Yesterday High (T), Low (R), Median M = (T + R) / 2.
 * M > Open => Bias SELL; M < Open => Bias BUY.
 * Pending order 30-50 pips from today Open in bias direction.
 */
export function calculateSeparuhSemalam(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['separuhSemalam']
): SeparuhSemalamResult | null {
  if (candles.length < 2) return null;
  const pipSize = getPipSize(symbol);

  const dayGroups = new Map<string, Candle[]>();
  for (const c of candles) {
    const dayKey = new Date((c.time + 3 * 3600) * 1000).toISOString().slice(0, 10);
    const arr = dayGroups.get(dayKey) || [];
    arr.push(c);
    dayGroups.set(dayKey, arr);
  }

  const days = Array.from(dayGroups.keys()).sort();
  if (days.length < 2) return null;

  const prevDay = dayGroups.get(days[days.length - 2])!;
  const currDay = dayGroups.get(days[days.length - 1])!;

  let prevHighT = -Infinity;
  let prevLowR = Infinity;
  for (const c of prevDay) {
    if (c.high > prevHighT) prevHighT = c.high;
    if (c.low < prevLowR) prevLowR = c.low;
  }

  const medianM = (prevHighT + prevLowR) / 2;
  const todayOpen = currDay[0].open;
  const bias: 'BUY' | 'SELL' | 'NEUTRAL' =
    medianM > todayOpen ? 'SELL' : medianM < todayOpen ? 'BUY' : 'NEUTRAL';

  const offset = settings.offsetPips * pipSize;
  const tpDist = settings.tpPips * pipSize;
  const slDist20 = 20 * pipSize;

  let pendingOrder: number | null = null;
  let tp: number | null = null;
  let sl: number | null = null;

  if (bias === 'BUY') {
    pendingOrder = todayOpen + offset;
    tp = pendingOrder + tpDist;
    sl = settings.slMode === 'median' ? medianM : pendingOrder - slDist20;
  } else if (bias === 'SELL') {
    pendingOrder = todayOpen - offset;
    tp = pendingOrder - tpDist;
    sl = settings.slMode === 'median' ? medianM : pendingOrder + slDist20;
  }

  return {
    prevHighT,
    prevLowR,
    medianM,
    todayOpen,
    bias,
    pendingOrder,
    tp,
    sl,
    offsetPips: settings.offsetPips,
    tpPips: settings.tpPips,
    slMode: settings.slMode,
  };
}

export interface SessionCandleBoxResult extends BreakoutBoxFibResult {
  buyStop: number;
  buyTp: number;
  buySl: number;
  sellStop: number;
  sellTp: number;
  sellSl: number;
  tpPips: number;
  candleCount: number;
}

function calculateSessionCandleBox(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  tpPips: number,
  kind: '4L-JPY' | '4L-GBP' | '3L-USD',
  startHourMyt: number,
  endHourMytInclusive: number
): SessionCandleBoxResult | null {
  if (!candles.length) return null;
  const pipSize = getPipSize(symbol);

  const dayBoxes = new Map<string, Candle[]>();
  for (const c of candles) {
    const myt = new Date((c.time + 8 * 3600) * 1000);
    const h = myt.getUTCHours();
    if (h >= startHourMyt && h <= endHourMytInclusive) {
      const dateKey = myt.toISOString().slice(0, 10);
      const arr = dayBoxes.get(dateKey) || [];
      arr.push(c);
      dayBoxes.set(dateKey, arr);
    }
  }

  if (!dayBoxes.size) return null;
  const latestKey = Array.from(dayBoxes.keys()).sort().pop()!;
  const box = dayBoxes.get(latestKey)!;

  let highT = -Infinity;
  let lowR = Infinity;
  for (const c of box) {
    if (c.high > highT) highT = c.high;
    if (c.low < lowR) lowR = c.low;
  }

  const rangePips = (highT - lowR) / pipSize;
  const mid = (highT + lowR) / 2;
  const tpDist = tpPips * pipSize;
  const lastClose = candles[candles.length - 1].close;
  const bias: 'BUY' | 'SELL' = lastClose >= mid ? 'BUY' : 'SELL';

  return {
    kind,
    dateKey: latestKey,
    startTime: box[0].time,
    endTime: box[box.length - 1].time,
    highT,
    lowR,
    rangePips,
    isLowRange: false,
    bias,
    fib0: lowR,
    fib50: mid,
    fib100: highT,
    fib1618: highT + tpDist,
    buyStop: highT,
    buyTp: highT + tpDist,
    buySl: lowR,
    sellStop: lowR,
    sellTp: lowR - tpDist,
    sellSl: highT,
    tpPips,
    candleCount: box.length,
  };
}

/** 23. Kaedah 4 Lilin Jepun — First 4 H1 candles ending at 09:00 MYT (05:00 - 08:59 MYT) */
export function calculateLilinJepun4(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['lilinJepun4']
): SessionCandleBoxResult | null {
  return calculateSessionCandleBox(candles, symbol, settings.tpPips, '4L-JPY', 5, 8);
}

/** 24. Kaedah 4 Lilin British — 4 H1 candles leading up to 12:00 MYT (08:00 - 11:59 MYT) */
export function calculateLilinBritish4(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['lilinBritish4']
): SessionCandleBoxResult | null {
  return calculateSessionCandleBox(candles, symbol, settings.tpPips, '4L-GBP', 8, 11);
}

/** 25. Kaedah 3 Lilin Amerika — 3 H1 candles leading up to 19:00 MYT (16:00 - 18:59 MYT) */
export function calculateLilinAmerika3(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['lilinAmerika3']
): SessionCandleBoxResult | null {
  return calculateSessionCandleBox(candles, symbol, settings.tpPips, '3L-USD', 16, 18);
}

export interface KaedahMalasTrigger {
  time: number;
  label: string;
  isNfp: boolean;
  refPrice: number;
  offsetPips: number;
  tpPips: number;
  buyStop: number;
  buyTp: number;
  sellStop: number;
  sellTp: number;
}

export interface KaedahMalasResult {
  markers: BreakoutSessionWindow[];
  latest: KaedahMalasTrigger | null;
}

/**
 * 26. Kaedah Malas
 * Vertical time-markers & horizontal breakout brackets at MYT triggers:
 * 05:00 MYT, 14:29 MYT, 19:59 MYT, 23:59 MYT, plus optional NFP (first Friday 20:29 MYT).
 */
export function calculateKaedahMalas(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['kaedahMalas']
): KaedahMalasResult {
  if (!candles.length) return { markers: [], latest: null };
  const pipSize = getPipSize(symbol);

  const avgStep =
    candles.length > 1
      ? Math.max(60, candles[1].time - candles[0].time)
      : 1800;

  const markers: BreakoutSessionWindow[] = [];
  let latest: KaedahMalasTrigger | null = null;
  const seen = new Set<string>();

  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const nextTime = i < candles.length - 1 ? candles[i + 1].time : c.time + avgStep;
    const span = Math.max(60, Math.min(14400, nextTime - c.time));

    const mytMs = (c.time + 8 * 3600) * 1000;
    const mytDate = new Date(mytMs);
    const dateKey = mytDate.toISOString().slice(0, 10);
    const dayStartUtcSec = Math.floor((c.time + 8 * 3600) / 86400) * 86400 - 8 * 3600;
    const isFirstFriday = mytDate.getUTCDay() === 5 && mytDate.getUTCDate() <= 7;

    const triggerDefs: Array<{ sec: number; label: string; isNfp: boolean }> = [
      { sec: dayStartUtcSec + 5 * 3600, label: '05:00 MYT', isNfp: false },
      { sec: dayStartUtcSec + 14 * 3600 + 29 * 60, label: '14:29 MYT', isNfp: false },
      { sec: dayStartUtcSec + 19 * 3600 + 59 * 60, label: '19:59 MYT', isNfp: false },
      { sec: dayStartUtcSec + 23 * 3600 + 59 * 60, label: '23:59 MYT', isNfp: false },
    ];
    if (settings.nfpEnabled && isFirstFriday) {
      triggerDefs.push({
        sec: dayStartUtcSec + 20 * 3600 + 29 * 60,
        label: 'NFP 20:29',
        isNfp: true,
      });
    }

    for (const trig of triggerDefs) {
      const uid = `${dateKey}_${trig.label}`;
      if (seen.has(uid)) continue;
      if (trig.sec >= c.time && trig.sec < c.time + span) {
        seen.add(uid);
        markers.push({
          session: trig.label,
          dateKey,
          startTime: c.time,
          endTime: c.time,
          color: trig.isNfp ? '#EF4444' : settings.markerColor,
        });

        const activeOffsetPips = trig.isNfp ? 10 : settings.offsetPips;
        const activeTpPips = trig.isNfp ? 10 : settings.tpPips;
        const refPrice = c.close;
        const offsetDist = activeOffsetPips * pipSize;
        const tpDist = activeTpPips * pipSize;
        const buyStop = refPrice + offsetDist;
        const sellStop = refPrice - offsetDist;

        latest = {
          time: c.time,
          label: trig.label,
          isNfp: trig.isNfp,
          refPrice,
          offsetPips: activeOffsetPips,
          tpPips: activeTpPips,
          buyStop,
          buyTp: buyStop + tpDist,
          sellStop,
          sellTp: sellStop - tpDist,
        };
      }
    }
  }

  return {
    markers: markers.slice(-24),
    latest,
  };
}

export interface XlitangSignal {
  time: number;
  signal: 'BUY' | 'SELL';
  bodyPips: number;
  entry: number;
  sl: number;
  tp: number;
}

export interface XlitangMalasResult {
  signals: XlitangSignal[];
  latestStatus: 'BUY' | 'SELL' | 'NO_TRADE';
  latestBodyPips: number;
  latestIsDoji: boolean;
  latestEntry: number;
  latestSl: number | null;
  latestTp: number | null;
}

/**
 * 27. Kaedah Xlitang Malas
 * Measure D1 candle body size = |close - open| in pips.
 * If body > 50 pips and NOT Doji: Bullish -> BUY (SL -50, TP +100); Bearish -> SELL (SL +50, TP -100).
 * Else: NO TRADE / TUNGGU.
 */
export function calculateXlitangMalas(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['xlitangMalas']
): XlitangMalasResult | null {
  if (candles.length < 2) return null;
  const pipSize = getPipSize(symbol);

  // Aggregate by chart trading day (00:00 chart time = UTC+3h) so it works on D1 and intraday
  const dayGroups = new Map<string, Candle[]>();
  for (const c of candles) {
    const dayKey = new Date((c.time + 3 * 3600) * 1000).toISOString().slice(0, 10);
    const arr = dayGroups.get(dayKey) || [];
    arr.push(c);
    dayGroups.set(dayKey, arr);
  }

  const days = Array.from(dayGroups.keys()).sort();
  if (days.length < 2) return null;

  const dailyBars = days.slice(0, -1).map((dayKey) => {
    const list = dayGroups.get(dayKey)!;
    let high = -Infinity;
    let low = Infinity;
    for (const c of list) {
      if (c.high > high) high = c.high;
      if (c.low < low) low = c.low;
    }
    return {
      time: list[list.length - 1].time,
      open: list[0].open,
      high,
      low,
      close: list[list.length - 1].close,
    };
  });

  const signals: XlitangSignal[] = [];
  const slDist = settings.slPips * pipSize;
  const tpDist = settings.tpPips * pipSize;

  let latestStatus: 'BUY' | 'SELL' | 'NO_TRADE' = 'NO_TRADE';
  let latestBodyPips = 0;
  let latestIsDoji = false;
  let latestEntry = candles[candles.length - 1].close;
  let latestSl: number | null = null;
  let latestTp: number | null = null;

  for (let i = 0; i < dailyBars.length; i++) {
    const bar = dailyBars[i];
    const range = bar.high - bar.low;
    const body = Math.abs(bar.close - bar.open);
    const bodyPips = body / pipSize;
    const isDoji = range > 0 && body <= range * 0.12;
    const isLastClosed = i === dailyBars.length - 1;

    if (bodyPips > settings.minBodyPips && !isDoji) {
      const signal: 'BUY' | 'SELL' = bar.close > bar.open ? 'BUY' : 'SELL';
      const entry = bar.close;
      const sl = signal === 'BUY' ? entry - slDist : entry + slDist;
      const tp = signal === 'BUY' ? entry + tpDist : entry - tpDist;
      signals.push({
        time: bar.time,
        signal,
        bodyPips,
        entry,
        sl,
        tp,
      });

      if (isLastClosed) {
        latestStatus = signal;
        latestBodyPips = bodyPips;
        latestIsDoji = false;
        latestEntry = entry;
        latestSl = sl;
        latestTp = tp;
      }
    } else if (isLastClosed) {
      latestStatus = 'NO_TRADE';
      latestBodyPips = bodyPips;
      latestIsDoji = isDoji;
      latestEntry = bar.close;
      latestSl = null;
      latestTp = null;
    }
  }

  return {
    signals: signals.slice(-24),
    latestStatus,
    latestBodyPips,
    latestIsDoji,
    latestEntry,
    latestSl,
    latestTp,
  };
}

export interface Rugi1000Result {
  direction: 'BUY' | 'SELL';
  entry: number;
  tpMin: number;
  tpMax: number;
  sl: number;
  tpMinPips: number;
  tpMaxPips: number;
  slPips: number;
}

/**
 * 28. Kaedah Rugi 1000 (SoNaR Risk Overlay)
 * Fixed high-risk swing brackets based on current entry price: TP +100..+200p, SL -1000p.
 */
export function calculateRugi1000(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['rugi1000']
): Rugi1000Result | null {
  if (!candles.length) return null;
  const pipSize = getPipSize(symbol);
  const entry = candles[candles.length - 1].close;
  const isBuy = settings.direction === 'BUY';

  return {
    direction: settings.direction,
    entry,
    tpMin: isBuy ? entry + settings.tpMinPips * pipSize : entry - settings.tpMinPips * pipSize,
    tpMax: isBuy ? entry + settings.tpMaxPips * pipSize : entry - settings.tpMaxPips * pipSize,
    sl: isBuy ? entry - settings.slPips * pipSize : entry + settings.slPips * pipSize,
    tpMinPips: settings.tpMinPips,
    tpMaxPips: settings.tpMaxPips,
    slPips: settings.slPips,
  };
}

export interface Licik15Signal {
  time: number;
  signal: 'BUY' | 'SELL';
  session: 'London' | 'US' | 'Asia';
  len30Pips: number;
  len45Pips: number;
  entry: number;
  tp: number;
  sl: number;
}

export interface Licik15Result {
  signals: Licik15Signal[];
  latest: Licik15Signal | null;
  sessions: BreakoutSessionWindow[];
  activeSession: 'London' | 'US' | 'Asia';
}

/**
 * 29. Kaedah Licik 15 (M15)
 * Group M15 candles into hourly blocks (:00, :15, :30, :45).
 * When :45 candle length exceeds :30 candle length, trigger BUY (bullish) or SELL (bearish).
 * Highlights London (15:00-23:00 MYT) and US (20:00-04:00 MYT) sessions.
 */
export function calculateLicik15(
  candles: Candle[],
  symbol: WatchlistSymbolId,
  settings: CoreIndicatorSettings['licik15']
): Licik15Result {
  const empty: Licik15Result = {
    signals: [],
    latest: null,
    sessions: [],
    activeSession: 'Asia',
  };
  if (candles.length < 4) return empty;
  const pipSize = getPipSize(symbol);

  const getMytSession = (unixSec: number): 'London' | 'US' | 'Asia' => {
    const h = new Date((unixSec + 8 * 3600) * 1000).getUTCHours();
    if (h >= 20 || h < 4) return 'US';
    if (h >= 15 && h < 20) return 'London';
    return 'Asia';
  };

  // Highlight active London (15:00-19:59 MYT) and US (20:00-03:59 MYT) session windows
  const sessionMap = new Map<string, BreakoutSessionWindow>();
  if (settings.highlightSessions) {
    for (const c of candles) {
      const myt = new Date((c.time + 8 * 3600) * 1000);
      const h = myt.getUTCHours();
      const dateKey = myt.toISOString().slice(0, 10);
      if (h >= 15 && h < 20) {
        const key = `${dateKey}_LDN`;
        const cur = sessionMap.get(key);
        if (!cur) {
          sessionMap.set(key, {
            session: 'LDN',
            dateKey,
            startTime: c.time,
            endTime: c.time,
            color: '#3B82F6',
          });
        } else {
          cur.endTime = c.time;
        }
      } else if (h >= 20 || h < 4) {
        const shiftedDate =
          h < 4
            ? new Date((c.time + 8 * 3600 - 86400) * 1000).toISOString().slice(0, 10)
            : dateKey;
        const key = `${shiftedDate}_US`;
        const cur = sessionMap.get(key);
        if (!cur) {
          sessionMap.set(key, {
            session: 'US',
            dateKey: shiftedDate,
            startTime: c.time,
            endTime: c.time,
            color: '#F59E0B',
          });
        } else {
          cur.endTime = c.time;
        }
      }
    }
  }

  // Group candles by hourly block
  const hourBlocks = new Map<number, Candle[]>();
  for (const c of candles) {
    const hourKey = Math.floor(c.time / 3600);
    const arr = hourBlocks.get(hourKey) || [];
    arr.push(c);
    hourBlocks.set(hourKey, arr);
  }

  const signals: Licik15Signal[] = [];
  const tpDist = settings.tpPips * pipSize;

  for (const [, block] of Array.from(hourBlocks.entries()).sort((a, b) => a[0] - b[0])) {
    const c30 = block.find((c) => Math.floor((c.time % 3600) / 60) === 30);
    const c45 = block.find((c) => Math.floor((c.time % 3600) / 60) === 45);
    if (!c30 || !c45) continue;

    const len30 = c30.high - c30.low;
    const len45 = c45.high - c45.low;
    if (len45 > len30 && c45.close !== c45.open) {
      const signal: 'BUY' | 'SELL' = c45.close > c45.open ? 'BUY' : 'SELL';
      const entry = c45.close;
      signals.push({
        time: c45.time,
        signal,
        session: getMytSession(c45.time),
        len30Pips: len30 / pipSize,
        len45Pips: len45 / pipSize,
        entry,
        tp: signal === 'BUY' ? entry + tpDist : entry - tpDist,
        sl: signal === 'BUY' ? c45.low : c45.high,
      });
    }
  }

  const trimmed = signals.slice(-24);
  return {
    signals: trimmed,
    latest: trimmed.length ? trimmed[trimmed.length - 1] : null,
    sessions: Array.from(sessionMap.values()).slice(-16),
    activeSession: getMytSession(candles[candles.length - 1].time),
  };
}

export interface AlligatorSignal {
  time: number;
  type: 'BUY' | 'SELL' | 'EXIT';
  price: number;
}

export interface AlligatorResult {
  jaws: IndicatorPoint[];
  lips: IndicatorPoint[];
  teeth: IndicatorPoint[];
  signals: AlligatorSignal[];
  latestSignal: AlligatorSignal | null;
}

/**
 * 8. Alligator (3 EMA Preset)
 * Defaults: Jaws = 50 (Red), Lips = 13 (Blue), Teeth = 4 (Green), Shift = 0, Method = EMA, Apply = close
 */
export function calculateAlligator(
  candles: Candle[],
  settings: CoreIndicatorSettings['alligator']
): AlligatorResult {
  const jaws: IndicatorPoint[] = [];
  const lips: IndicatorPoint[] = [];
  const teeth: IndicatorPoint[] = [];
  const signals: AlligatorSignal[] = [];
  if (!candles.length) return { jaws, lips, teeth, signals, latestSignal: null };

  const src = extractSourceSeries(candles, settings.source);
  const calcFn =
    settings.method === 'SMA'
      ? calcSmaValues
      : settings.method === 'LWMA'
      ? calcLwmaValues
      : calcEmaValues;

  const jawsVals = calcFn(src, settings.jawsPeriod);
  const lipsVals = calcFn(src, settings.lipsPeriod);
  const teethVals = calcFn(src, settings.teethPeriod);

  const shift = Math.max(0, Math.floor(settings.shift));
  const interval =
    candles.length > 1
      ? Math.max(60, candles[candles.length - 1].time - candles[candles.length - 2].time)
      : 900;

  const timeAt = (idx: number): number => {
    const target = idx + shift;
    if (target < candles.length) return candles[target].time;
    return candles[candles.length - 1].time + (target - (candles.length - 1)) * interval;
  };

  for (let i = 0; i < candles.length; i++) {
    const t = timeAt(i);
    const jv = jawsVals[i];
    const lv = lipsVals[i];
    const tv = teethVals[i];
    if (jv !== null && Number.isFinite(jv)) jaws.push({ time: t, value: jv });
    if (lv !== null && Number.isFinite(lv)) lips.push({ time: t, value: lv });
    if (tv !== null && Number.isFinite(tv)) teeth.push({ time: t, value: tv });

    if (settings.showSignals && i > 0) {
      const pj = jawsVals[i - 1];
      const pl = lipsVals[i - 1];
      const pt = teethVals[i - 1];
      if (
        jv !== null &&
        lv !== null &&
        tv !== null &&
        pj !== null &&
        pl !== null &&
        pt !== null
      ) {
        const currBull = tv > jv && lv > jv;
        const prevBull = pt > pj && pl > pj;
        const currBear = tv < jv && lv < jv;
        const prevBear = pt < pj && pl < pj;
        const crossGreenBlue = (pt <= pl && tv > lv) || (pt >= pl && tv < lv);

        if (currBull && !prevBull) {
          signals.push({ time: candles[i].time, type: 'BUY', price: candles[i].close });
        } else if (currBear && !prevBear) {
          signals.push({ time: candles[i].time, type: 'SELL', price: candles[i].close });
        } else if (crossGreenBlue) {
          signals.push({ time: candles[i].time, type: 'EXIT', price: candles[i].close });
        }
      }
    }
  }

  const trimmedSignals = signals.slice(-24);
  return {
    jaws,
    lips,
    teeth,
    signals: trimmedSignals,
    latestSignal: trimmedSignals.length ? trimmedSignals[trimmedSignals.length - 1] : null,
  };
}

export interface AutoFibLevel {
  pct: number;
  label: string;
  price: number;
  isPivot: boolean;
  isExtension: boolean;
}

export interface AutoFibResult {
  lookbackDays: number;
  startTime: number;
  endTime: number;
  highPrice: number;
  lowPrice: number;
  levels: AutoFibLevel[];
}

/**
 * 9. Fibonacci (Auto-Retracement H1/Daily)
 * Default: Previous day's High (100.0) and Low (0.0) with levels 0.0, 23.6, 38.2, 50.0 (Pivot), 61.8, 100.0, 161.8, 261.8.
 */
export function calculateAutoFib(
  candles: Candle[],
  settings: CoreIndicatorSettings['autoFib']
): AutoFibResult | null {
  if (candles.length < 2) return null;

  const dayGroups = new Map<string, Candle[]>();
  for (const c of candles) {
    const chartDate = new Date((c.time + 3 * 3600) * 1000).toISOString().slice(0, 10);
    const arr = dayGroups.get(chartDate) || [];
    arr.push(c);
    dayGroups.set(chartDate, arr);
  }

  const days = Array.from(dayGroups.keys()).sort();
  const lbDays = Math.max(1, Math.floor(settings.lookbackDays));

  let lookbackCandles: Candle[] = [];
  if (days.length >= 2) {
    const endIdx = days.length - 1;
    const startIdx = Math.max(0, endIdx - lbDays);
    for (let d = startIdx; d < endIdx; d++) {
      lookbackCandles.push(...(dayGroups.get(days[d]) || []));
    }
  } else {
    lookbackCandles = candles.slice(0, -1);
  }

  if (!lookbackCandles.length) return null;

  let highPrice = -Infinity;
  let lowPrice = Infinity;
  for (const c of lookbackCandles) {
    if (c.high > highPrice) highPrice = c.high;
    if (c.low < lowPrice) lowPrice = c.low;
  }

  const range = highPrice - lowPrice;
  if (range <= 0) return null;

  const pcts = settings.showExtensions
    ? [0, 23.6, 38.2, 50, 61.8, 100, 161.8, 261.8]
    : [0, 23.6, 38.2, 50, 61.8, 100];

  const levels: AutoFibLevel[] = pcts.map((pct) => {
    const price =
      settings.orientation === 'high_to_low'
        ? highPrice - (pct / 100) * range
        : lowPrice + (pct / 100) * range;
    const isPivot = pct === 50;
    const isExtension = pct > 100;
    return {
      pct,
      label: isPivot ? '50.0 (Pivot)' : pct.toFixed(1),
      price,
      isPivot,
      isExtension,
    };
  });

  return {
    lookbackDays: lbDays,
    startTime: lookbackCandles[0].time,
    endTime: lookbackCandles[lookbackCandles.length - 1].time,
    highPrice,
    lowPrice,
    levels,
  };
}

export interface PitchforkAnchor {
  time: number;
  price: number;
}

export interface AndrewsPitchforkResult {
  p0: PitchforkAnchor;
  p1: PitchforkAnchor;
  p2: PitchforkAnchor;
  upperAnchor: PitchforkAnchor;
  lowerAnchor: PitchforkAnchor;
  midpoint: PitchforkAnchor;
  slopePerSec: number;
  endTime: number;
  showChannel: boolean;
}

/**
 * 10. Serampang Andrews (Andrews' Pitchfork / AML)
 * Auto-calculates 3 pivot points (Handle, Upper High, Lower Low) using default lookback = 3 days.
 */
export function calculateAndrewsPitchfork(
  candles: Candle[],
  settings: CoreIndicatorSettings['andrewsPitchfork']
): AndrewsPitchforkResult | null {
  if (candles.length < 6) return null;

  let windowStartIdx = 0;
  const val = Math.max(1, Math.floor(settings.lookbackValue));

  if (settings.lookbackUnit === 'bars') {
    windowStartIdx = Math.max(0, candles.length - Math.max(6, val));
  } else {
    const dayGroups = new Map<string, number>();
    for (let i = 0; i < candles.length; i++) {
      const chartDate = new Date((candles[i].time + 3 * 3600) * 1000).toISOString().slice(0, 10);
      if (!dayGroups.has(chartDate)) dayGroups.set(chartDate, i);
    }
    const days = Array.from(dayGroups.keys()).sort();
    if (days.length > val) {
      const targetDay = days[days.length - val];
      windowStartIdx = dayGroups.get(targetDay) ?? 0;
    } else {
      const cutoffSec = candles[candles.length - 1].time - val * 86400;
      const found = candles.findIndex((c) => c.time >= cutoffSec);
      windowStartIdx = found >= 0 ? found : 0;
    }
    if (candles.length - windowStartIdx < 6) {
      windowStartIdx = Math.max(0, candles.length - 6);
    }
  }

  const win = candles.slice(windowStartIdx);
  const n = win.length;
  if (n < 6) return null;

  // Find significant High and Low pivots in the later 75% of the window so P0 Handle precedes them
  const searchStart = Math.max(2, Math.floor(n * 0.25));
  let idxH = searchStart;
  let idxL = searchStart;
  for (let i = searchStart; i < n; i++) {
    if (win[i].high > win[idxH].high) idxH = i;
    if (win[i].low < win[idxL].low) idxL = i;
  }

  // Fallback if idxH === idxL (same bar): separate them to neighbor extreme
  if (idxH === idxL) {
    let secondIdx = searchStart;
    for (let i = searchStart; i < n; i++) {
      if (i !== idxH && win[i].low <= win[secondIdx].low) secondIdx = i;
    }
    idxL = secondIdx;
  }

  const pHigh: PitchforkAnchor = { time: win[idxH].time, price: win[idxH].high };
  const pLow: PitchforkAnchor = { time: win[idxL].time, price: win[idxL].low };

  const firstIdx = Math.min(idxH, idxL);
  const p1 = idxH < idxL ? pHigh : pLow;
  const p2 = idxH < idxL ? pLow : pHigh;

  // Handle P0 in [0 .. firstIdx - 1]: opposite extreme to P1
  let p0Idx = 0;
  if (idxH < idxL) {
    // P1 is High -> P0 should be lowest Low before P1
    for (let i = 1; i < firstIdx; i++) {
      if (win[i].low < win[p0Idx].low) p0Idx = i;
    }
  } else {
    // P1 is Low -> P0 should be highest High before P1
    for (let i = 1; i < firstIdx; i++) {
      if (win[i].high > win[p0Idx].high) p0Idx = i;
    }
  }

  const p0: PitchforkAnchor = {
    time: win[p0Idx].time,
    price: idxH < idxL ? win[p0Idx].low : win[p0Idx].high,
  };

  const midpoint: PitchforkAnchor = {
    time: (p1.time + p2.time) / 2,
    price: (p1.price + p2.price) / 2,
  };

  const dt = midpoint.time - p0.time;
  if (Math.abs(dt) < 1) return null;

  const slopePerSec = (midpoint.price - p0.price) / dt;
  const interval =
    candles.length > 1
      ? Math.max(60, candles[candles.length - 1].time - candles[candles.length - 2].time)
      : 900;

  return {
    p0,
    p1,
    p2,
    upperAnchor: pHigh,
    lowerAnchor: pLow,
    midpoint,
    slopePerSec,
    endTime: candles[candles.length - 1].time + 16 * interval,
    showChannel: settings.showChannel,
  };
}





