import { Candle, SignalVoteDirection } from '../types/market';

export type ChartPatternCategory =
  | 'reversal_bearish'
  | 'reversal_bullish'
  | 'continuation_breakout';

export type ChartPatternId =
  // Reversal (Bearish / SELL)
  | 'head_and_shoulders'
  | 'double_top'
  | 'triple_top'
  | 'rising_wedge'
  | 'inverted_cup_and_handle'
  | 'rounding_top'
  | 'diamond_top'
  // Reversal (Bullish / BUY)
  | 'inverse_head_and_shoulders'
  | 'double_bottom'
  | 'triple_bottom'
  | 'falling_wedge'
  | 'cup_and_handle'
  | 'rounding_bottom'
  | 'diamond_bottom'
  // Continuation / Breakout
  | 'ascending_triangle'
  | 'descending_triangle'
  | 'symmetrical_triangle'
  | 'bullish_flag'
  | 'bearish_flag'
  | 'bullish_pennant'
  | 'bearish_pennant'
  | 'rectangle'
  | 'broadening_wedge'
  | 'megaphone'
  | 'channel';

export interface ChartPatternMeta {
  id: ChartPatternId;
  name: string;
  nameMs: string;
  category: ChartPatternCategory;
  bias: SignalVoteDirection;
  ruleSummary: string;
}

export const CHART_PATTERNS_REGISTRY: readonly ChartPatternMeta[] = [
  // Reversal (Bearish / SELL) - 7
  {
    id: 'head_and_shoulders',
    name: 'Head and Shoulders',
    nameMs: 'Head and Shoulders (Bahu-Kepala-Bahu)',
    category: 'reversal_bearish',
    bias: 'SELL',
    ruleSummary: 'Three swing highs (center peak highest, two balanced shoulders) breaking neckline support.',
  },
  {
    id: 'double_top',
    name: 'Double Top',
    nameMs: 'Double Top (Puncak Berkembar)',
    category: 'reversal_bearish',
    bias: 'SELL',
    ruleSummary: 'Two nearly equal swing highs within 0.35 ATR separated by a trough, breaking/rejecting neckline.',
  },
  {
    id: 'triple_top',
    name: 'Triple Top',
    nameMs: 'Triple Top (Tiga Puncak)',
    category: 'reversal_bearish',
    bias: 'SELL',
    ruleSummary: 'Three nearly equal swing highs within ATR tolerance testing resistance before breaking support.',
  },
  {
    id: 'rising_wedge',
    name: 'Rising Wedge',
    nameMs: 'Rising Wedge (Baji Menaik)',
    category: 'reversal_bearish',
    bias: 'SELL',
    ruleSummary: 'Both swing high & low trendlines slope upward and converge (slopeLow > slopeHigh).',
  },
  {
    id: 'inverted_cup_and_handle',
    name: 'Inverted Cup and Handle',
    nameMs: 'Inverted Cup & Handle (Cawan Terbalik)',
    category: 'reversal_bearish',
    bias: 'SELL',
    ruleSummary: 'Rounded dome top followed by a shallow upward handle pullback and breakdown.',
  },
  {
    id: 'rounding_top',
    name: 'Rounding Top',
    nameMs: 'Rounding Top (Melengkung Atas)',
    category: 'reversal_bearish',
    bias: 'SELL',
    ruleSummary: 'Gradual inverted-U dome distribution rolling downward below left support.',
  },
  {
    id: 'diamond_top',
    name: 'Diamond Top',
    nameMs: 'Diamond Top (Berlian Atas)',
    category: 'reversal_bearish',
    bias: 'SELL',
    ruleSummary: 'After an uptrend, volatility widens then narrows into a diamond before breaking down.',
  },

  // Reversal (Bullish / BUY) - 7
  {
    id: 'inverse_head_and_shoulders',
    name: 'Inverse Head and Shoulders',
    nameMs: 'Inverse Head and Shoulders (Songsang)',
    category: 'reversal_bullish',
    bias: 'BUY',
    ruleSummary: 'Three swing lows (center trough lowest, two balanced shoulders) breaking neckline resistance.',
  },
  {
    id: 'double_bottom',
    name: 'Double Bottom',
    nameMs: 'Double Bottom (Dasar Berkembar)',
    category: 'reversal_bullish',
    bias: 'BUY',
    ruleSummary: 'Two nearly equal swing lows within 0.35 ATR separated by a peak, breaking/bouncing neckline.',
  },
  {
    id: 'triple_bottom',
    name: 'Triple Bottom',
    nameMs: 'Triple Bottom (Tiga Dasar)',
    category: 'reversal_bullish',
    bias: 'BUY',
    ruleSummary: 'Three nearly equal swing lows within ATR tolerance holding support before breaking resistance.',
  },
  {
    id: 'falling_wedge',
    name: 'Falling Wedge',
    nameMs: 'Falling Wedge (Baji Menurun)',
    category: 'reversal_bullish',
    bias: 'BUY',
    ruleSummary: 'Both swing high & low trendlines slope downward and converge (|slopeHigh| > |slopeLow|).',
  },
  {
    id: 'cup_and_handle',
    name: 'Cup and Handle',
    nameMs: 'Cup & Handle (Cawan & Pemegang)',
    category: 'reversal_bullish',
    bias: 'BUY',
    ruleSummary: 'Rounded U-shaped base followed by a shallow downward handle consolidation and breakout.',
  },
  {
    id: 'rounding_bottom',
    name: 'Rounding Bottom',
    nameMs: 'Rounding Bottom (Melengkung Bawah)',
    category: 'reversal_bullish',
    bias: 'BUY',
    ruleSummary: 'Gradual U-shaped accumulation base curving upward toward resistance.',
  },
  {
    id: 'diamond_bottom',
    name: 'Diamond Bottom',
    nameMs: 'Diamond Bottom (Berlian Bawah)',
    category: 'reversal_bullish',
    bias: 'BUY',
    ruleSummary: 'After a downtrend, volatility widens then narrows into a diamond before breaking upward.',
  },

  // Continuation / Breakout - 11 (Total = 25)
  {
    id: 'ascending_triangle',
    name: 'Ascending Triangle',
    nameMs: 'Ascending Triangle (Segi Tiga Menaik)',
    category: 'continuation_breakout',
    bias: 'BUY',
    ruleSummary: 'Flat upper resistance within ATR tolerance with rising swing lows.',
  },
  {
    id: 'descending_triangle',
    name: 'Descending Triangle',
    nameMs: 'Descending Triangle (Segi Tiga Menurun)',
    category: 'continuation_breakout',
    bias: 'SELL',
    ruleSummary: 'Flat lower support within ATR tolerance with falling swing highs.',
  },
  {
    id: 'symmetrical_triangle',
    name: 'Symmetrical Triangle',
    nameMs: 'Symmetrical Triangle (Segi Tiga Simetri)',
    category: 'continuation_breakout',
    bias: 'NEUTRAL',
    ruleSummary: 'Falling highs and rising lows converging symmetrically; votes on breakout direction.',
  },
  {
    id: 'bullish_flag',
    name: 'Bullish Flag',
    nameMs: 'Bullish Flag (Bendera Bullish)',
    category: 'continuation_breakout',
    bias: 'BUY',
    ruleSummary: 'Sharp bullish flagpole followed by tight parallel/downward consolidation channel.',
  },
  {
    id: 'bearish_flag',
    name: 'Bearish Flag',
    nameMs: 'Bearish Flag (Bendera Bearish)',
    category: 'continuation_breakout',
    bias: 'SELL',
    ruleSummary: 'Sharp bearish flagpole followed by tight parallel/upward consolidation channel.',
  },
  {
    id: 'bullish_pennant',
    name: 'Bullish Pennant',
    nameMs: 'Bullish Pennant (Pennant Bullish)',
    category: 'continuation_breakout',
    bias: 'BUY',
    ruleSummary: 'Sharp bullish flagpole followed by small converging symmetrical triangle.',
  },
  {
    id: 'bearish_pennant',
    name: 'Bearish Pennant',
    nameMs: 'Bearish Pennant (Pennant Bearish)',
    category: 'continuation_breakout',
    bias: 'SELL',
    ruleSummary: 'Sharp bearish flagpole followed by small converging symmetrical triangle.',
  },
  {
    id: 'rectangle',
    name: 'Rectangle',
    nameMs: 'Rectangle (Segi Empat Tepat)',
    category: 'continuation_breakout',
    bias: 'NEUTRAL',
    ruleSummary: 'Horizontal support & resistance boundaries; votes on breakout direction or NEUTRAL inside range.',
  },
  {
    id: 'broadening_wedge',
    name: 'Broadening Wedge',
    nameMs: 'Broadening Wedge (Baji Melebar)',
    category: 'continuation_breakout',
    bias: 'NEUTRAL',
    ruleSummary: 'Expanding upper and lower trendlines increasing range volatility; votes on boundary break.',
  },
  {
    id: 'megaphone',
    name: 'Megaphone',
    nameMs: 'Megaphone (Corak Meluas)',
    category: 'continuation_breakout',
    bias: 'NEUTRAL',
    ruleSummary: 'Successive higher highs and lower lows forming a widening 5-point megaphone structure.',
  },
  {
    id: 'channel',
    name: 'Channel',
    nameMs: 'Channel (Saluran Selari)',
    category: 'continuation_breakout',
    bias: 'NEUTRAL',
    ruleSummary: 'Parallel sloped upper and lower trendlines guiding price action.',
  },
] as const;

const PATTERN_META_MAP = new Map<ChartPatternId, ChartPatternMeta>(
  CHART_PATTERNS_REGISTRY.map((p) => [p.id, p])
);

export interface SwingPivot {
  index: number;
  price: number;
  time: number;
}

export interface LinearFit {
  slope: number;
  intercept: number;
}

export interface ChartPatternDetectionResult {
  patternName: string | null;
  vote: SignalVoteDirection;
  patternId: ChartPatternId | null;
  confidence: number;
  reasonMs: string;
  reasonEn: string;
}

interface CandidateMatch {
  id: ChartPatternId;
  vote: SignalVoteDirection;
  confidence: number;
  detailMs: string;
  detailEn: string;
}

function computeAtrValue(candles: Candle[], period = 14): number {
  if (candles.length < 2) {
    return candles[0] ? Math.max(1e-6, candles[0].high - candles[0].low) : 0.001;
  }
  const trs: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    const prevClose = candles[i - 1].close;
    const tr = Math.max(
      c.high - c.low,
      Math.abs(c.high - prevClose),
      Math.abs(c.low - prevClose)
    );
    if (Number.isFinite(tr) && tr >= 0) {
      trs.push(tr);
    }
  }
  if (trs.length === 0) return 0.001;
  const slice = trs.slice(-Math.min(period, trs.length));
  const avg = slice.reduce((a, b) => a + b, 0) / slice.length;
  const lastClose = Math.abs(candles[candles.length - 1].close) || 1;
  return Math.max(avg, lastClose * 0.0001);
}

function detectSwingHighs(candles: Candle[], lookback = 3): SwingPivot[] {
  const pivots: SwingPivot[] = [];
  for (let i = lookback; i < candles.length - lookback; i++) {
    const curr = candles[i].high;
    let isPeak = true;
    let hasStrictSide = false;
    for (let j = i - lookback; j <= i + lookback; j++) {
      if (j === i) continue;
      if (candles[j].high > curr) {
        isPeak = false;
        break;
      }
      if (candles[j].high < curr) {
        hasStrictSide = true;
      }
    }
    if (isPeak && hasStrictSide) {
      pivots.push({ index: i, price: curr, time: candles[i].time });
    }
  }
  return pivots;
}

function detectSwingLows(candles: Candle[], lookback = 3): SwingPivot[] {
  const pivots: SwingPivot[] = [];
  for (let i = lookback; i < candles.length - lookback; i++) {
    const curr = candles[i].low;
    let isTrough = true;
    let hasStrictSide = false;
    for (let j = i - lookback; j <= i + lookback; j++) {
      if (j === i) continue;
      if (candles[j].low < curr) {
        isTrough = false;
        break;
      }
      if (candles[j].low > curr) {
        hasStrictSide = true;
      }
    }
    if (isTrough && hasStrictSide) {
      pivots.push({ index: i, price: curr, time: candles[i].time });
    }
  }
  return pivots;
}

function linearRegression(points: { x: number; y: number }[]): LinearFit | null {
  if (points.length < 2) return null;
  let sumX = 0;
  let sumY = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
  }
  const n = points.length;
  const meanX = sumX / n;
  const meanY = sumY / n;
  let num = 0;
  let den = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    num += dx * (p.y - meanY);
    den += dx * dx;
  }
  if (Math.abs(den) < 1e-12) return null;
  const slope = num / den;
  const intercept = meanY - slope * meanX;
  return { slope, intercept };
}

function lineVal(fit: LinearFit, x: number): number {
  return fit.slope * x + fit.intercept;
}

function minBetween(candles: Candle[], startIdx: number, endIdx: number): { price: number; index: number } {
  let minP = Infinity;
  let minI = startIdx;
  for (let i = Math.max(0, startIdx); i <= Math.min(candles.length - 1, endIdx); i++) {
    if (candles[i].low < minP) {
      minP = candles[i].low;
      minI = i;
    }
  }
  return { price: minP, index: minI };
}

function maxBetween(candles: Candle[], startIdx: number, endIdx: number): { price: number; index: number } {
  let maxP = -Infinity;
  let maxI = startIdx;
  for (let i = Math.max(0, startIdx); i <= Math.min(candles.length - 1, endIdx); i++) {
    if (candles[i].high > maxP) {
      maxP = candles[i].high;
      maxI = i;
    }
  }
  return { price: maxP, index: maxI };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * 100% Client-side, deterministic, NON-AI OHLC geometric chart pattern detector.
 * Evaluates the latest 60–100 closed candles across all 25 classic chart patterns.
 */
export function detectChartPattern(candles: Candle[]): ChartPatternDetectionResult {
  const data = candles.slice(-100);
  if (data.length < 30) {
    return {
      patternName: null,
      vote: 'NEUTRAL',
      patternId: null,
      confidence: 0,
      reasonMs: 'Data lilin tidak cukup untuk pengesanan paten carta (< 30 lilin tutup)',
      reasonEn: 'Insufficient closed candles for chart pattern detection (< 30 bars)',
    };
  }

  const atr = computeAtrValue(data, 14);
  const tol = 0.35 * atr; // ATR-scaled tolerance for equal highs/lows
  const n = data.length;
  const lastIdx = n - 1;
  const lastCandle = data[lastIdx];
  const close = lastCandle.close;

  const swingHighs = detectSwingHighs(data, 3);
  const swingLows = detectSwingLows(data, 3);
  const candidates: CandidateMatch[] = [];

  const pushCandidate = (c: CandidateMatch) => {
    if (Number.isFinite(c.confidence) && c.confidence >= 0.62) {
      candidates.push(c);
    }
  };

  // =========================================================================
  // 1. DOUBLE TOP (SELL) & TRIPLE TOP (SELL) & HEAD AND SHOULDERS (SELL)
  // =========================================================================
  if (swingHighs.length >= 2) {
    const h2 = swingHighs[swingHighs.length - 1];
    const h1 = swingHighs[swingHighs.length - 2];
    const sep = h2.index - h1.index;
    const isFresh = lastIdx - h2.index <= 22;

    if (sep >= 5 && isFresh && Math.abs(h1.price - h2.price) <= tol) {
      const trough = minBetween(data, h1.index + 1, h2.index - 1);
      const depth = Math.min(h1.price, h2.price) - trough.price;
      if (depth >= 1.2 * atr && close <= Math.max(h1.price, h2.price)) {
        const eqScore = 1 - Math.abs(h1.price - h2.price) / Math.max(tol, 1e-9);
        const brokeNeck = close < trough.price;
        const nearNeck = close <= trough.price + 0.45 * atr;
        const rejectingTop = lastCandle.close < lastCandle.open && close < Math.max(h1.price, h2.price) - 0.25 * atr;
        if (brokeNeck || nearNeck || rejectingTop) {
          const conf = 0.66 + 0.16 * eqScore + (brokeNeck ? 0.15 : nearNeck ? 0.08 : 0.03);
          pushCandidate({
            id: 'double_top',
            vote: 'SELL',
            confidence: clamp01(conf),
            detailMs: brokeNeck ? 'Pecah garis leher Double Top' : 'Rintangan Double Top aktif',
            detailEn: brokeNeck ? 'Double Top neckline breakdown' : 'Double Top resistance rejection',
          });
        }
      }
    }
  }

  if (swingHighs.length >= 3) {
    const h3 = swingHighs[swingHighs.length - 1];
    const h2 = swingHighs[swingHighs.length - 2];
    const h1 = swingHighs[swingHighs.length - 3];
    const isFresh = lastIdx - h3.index <= 20;

    if (isFresh && h2.index - h1.index >= 4 && h3.index - h2.index >= 4) {
      const avgTop = (h1.price + h2.price + h3.price) / 3;
      const maxDev = Math.max(
        Math.abs(h1.price - avgTop),
        Math.abs(h2.price - avgTop),
        Math.abs(h3.price - avgTop)
      );
      const t1 = minBetween(data, h1.index + 1, h2.index - 1);
      const t2 = minBetween(data, h2.index + 1, h3.index - 1);
      const neckline = Math.min(t1.price, t2.price);
      const height = avgTop - neckline;

      // Triple Top: 3 equal peaks
      if (maxDev <= tol * 1.15 && height >= 1.1 * atr && close <= avgTop - 0.2 * atr) {
        const eqScore = 1 - maxDev / Math.max(tol * 1.15, 1e-9);
        const broke = close < neckline;
        pushCandidate({
          id: 'triple_top',
          vote: 'SELL',
          confidence: clamp01(0.72 + 0.14 * eqScore + (broke ? 0.12 : 0.04)),
          detailMs: broke ? 'Pecah sokongan Triple Top' : 'Tiga puncak rintangan sejajar',
          detailEn: broke ? 'Triple Top support breakdown' : 'Three aligned resistance peaks',
        });
      }

      // Head and Shoulders: Center peak significantly higher than shoulders
      const shDiff = Math.abs(h1.price - h3.price);
      const headClearance = Math.min(h2.price - h1.price, h2.price - h3.price);
      if (headClearance >= 0.55 * atr && shDiff <= tol * 1.6 && Math.abs(t1.price - t2.price) <= tol * 1.8) {
        const neckAtEnd =
          t2.index > t1.index
            ? t1.price + ((t2.price - t1.price) / (t2.index - t1.index)) * (lastIdx - t1.index)
            : (t1.price + t2.price) / 2;
        if (close <= neckAtEnd + 0.45 * atr) {
          const symScore = 1 - shDiff / Math.max(tol * 1.6, 1e-9);
          const broke = close < neckAtEnd;
          pushCandidate({
            id: 'head_and_shoulders',
            vote: 'SELL',
            confidence: clamp01(0.73 + 0.14 * symScore + (broke ? 0.11 : 0.03)),
            detailMs: broke ? 'Pecah garis leher H&S' : 'Formasi Head & Shoulders menguji leher',
            detailEn: broke ? 'H&S neckline breakdown' : 'Head & Shoulders testing neckline',
          });
        }
      }
    }
  }

  // =========================================================================
  // 2. DOUBLE BOTTOM (BUY), TRIPLE BOTTOM (BUY), INVERSE H&S (BUY)
  // =========================================================================
  if (swingLows.length >= 2) {
    const l2 = swingLows[swingLows.length - 1];
    const l1 = swingLows[swingLows.length - 2];
    const sep = l2.index - l1.index;
    const isFresh = lastIdx - l2.index <= 22;

    if (sep >= 5 && isFresh && Math.abs(l1.price - l2.price) <= tol) {
      const peak = maxBetween(data, l1.index + 1, l2.index - 1);
      const height = peak.price - Math.max(l1.price, l2.price);
      if (height >= 1.2 * atr && close >= Math.min(l1.price, l2.price)) {
        const eqScore = 1 - Math.abs(l1.price - l2.price) / Math.max(tol, 1e-9);
        const brokeNeck = close > peak.price;
        const nearNeck = close >= peak.price - 0.45 * atr;
        const bouncingBottom = lastCandle.close > lastCandle.open && close > Math.min(l1.price, l2.price) + 0.25 * atr;
        if (brokeNeck || nearNeck || bouncingBottom) {
          const conf = 0.66 + 0.16 * eqScore + (brokeNeck ? 0.15 : nearNeck ? 0.08 : 0.03);
          pushCandidate({
            id: 'double_bottom',
            vote: 'BUY',
            confidence: clamp01(conf),
            detailMs: brokeNeck ? 'Tembus garis leher Double Bottom' : 'Lantunan sokongan Double Bottom',
            detailEn: brokeNeck ? 'Double Bottom neckline breakout' : 'Double Bottom support bounce',
          });
        }
      }
    }
  }

  if (swingLows.length >= 3) {
    const l3 = swingLows[swingLows.length - 1];
    const l2 = swingLows[swingLows.length - 2];
    const l1 = swingLows[swingLows.length - 3];
    const isFresh = lastIdx - l3.index <= 20;

    if (isFresh && l2.index - l1.index >= 4 && l3.index - l2.index >= 4) {
      const avgBot = (l1.price + l2.price + l3.price) / 3;
      const maxDev = Math.max(
        Math.abs(l1.price - avgBot),
        Math.abs(l2.price - avgBot),
        Math.abs(l3.price - avgBot)
      );
      const p1 = maxBetween(data, l1.index + 1, l2.index - 1);
      const p2 = maxBetween(data, l2.index + 1, l3.index - 1);
      const neckline = Math.max(p1.price, p2.price);
      const height = neckline - avgBot;

      // Triple Bottom
      if (maxDev <= tol * 1.15 && height >= 1.1 * atr && close >= avgBot + 0.2 * atr) {
        const eqScore = 1 - maxDev / Math.max(tol * 1.15, 1e-9);
        const broke = close > neckline;
        pushCandidate({
          id: 'triple_bottom',
          vote: 'BUY',
          confidence: clamp01(0.72 + 0.14 * eqScore + (broke ? 0.12 : 0.04)),
          detailMs: broke ? 'Tembus rintangan Triple Bottom' : 'Tiga dasar sokongan sejajar',
          detailEn: broke ? 'Triple Bottom resistance breakout' : 'Three aligned support troughs',
        });
      }

      // Inverse Head and Shoulders
      const shDiff = Math.abs(l1.price - l3.price);
      const headClearance = Math.min(l1.price - l2.price, l3.price - l2.price);
      if (headClearance >= 0.55 * atr && shDiff <= tol * 1.6 && Math.abs(p1.price - p2.price) <= tol * 1.8) {
        const neckAtEnd =
          p2.index > p1.index
            ? p1.price + ((p2.price - p1.price) / (p2.index - p1.index)) * (lastIdx - p1.index)
            : (p1.price + p2.price) / 2;
        if (close >= neckAtEnd - 0.45 * atr) {
          const symScore = 1 - shDiff / Math.max(tol * 1.6, 1e-9);
          const broke = close > neckAtEnd;
          pushCandidate({
            id: 'inverse_head_and_shoulders',
            vote: 'BUY',
            confidence: clamp01(0.73 + 0.14 * symScore + (broke ? 0.11 : 0.03)),
            detailMs: broke ? 'Tembus garis leher Inverse H&S' : 'Formasi Inverse H&S menguji leher',
            detailEn: broke ? 'Inverse H&S neckline breakout' : 'Inverse H&S testing neckline',
          });
        }
      }
    }
  }

  // =========================================================================
  // 3. TRENDLINE GEOMETRY STRUCTURES (Triangles, Wedges, Rectangle, Channel, Broadening, Megaphone)
  // =========================================================================
  const recentHighs = swingHighs.filter((p) => p.index >= n - 65).slice(-5);
  const recentLows = swingLows.filter((p) => p.index >= n - 65).slice(-5);

  if (recentHighs.length >= 2 && recentLows.length >= 2) {
    const highFit = linearRegression(recentHighs.map((p) => ({ x: p.index, y: p.price })));
    const lowFit = linearRegression(recentLows.map((p) => ({ x: p.index, y: p.price })));

    if (highFit && lowFit) {
      const startX = Math.min(recentHighs[0].index, recentLows[0].index);
      const endX = lastIdx;
      const span = Math.max(10, endX - startX);

      const normSlopeHigh = highFit.slope / atr;
      const normSlopeLow = lowFit.slope / atr;
      const flatThresh = 0.028;

      const upperStart = lineVal(highFit, startX);
      const lowerStart = lineVal(lowFit, startX);
      const upperEnd = lineVal(highFit, endX);
      const lowerEnd = lineVal(lowFit, endX);

      const widthStart = upperStart - lowerStart;
      const widthEnd = upperEnd - lowerEnd;

      const highSpread =
        Math.max(...recentHighs.map((p) => p.price)) - Math.min(...recentHighs.map((p) => p.price));
      const lowSpread =
        Math.max(...recentLows.map((p) => p.price)) - Math.min(...recentLows.map((p) => p.price));

      if (widthStart > 0.6 * atr && span >= 14) {
        const isConverging = widthEnd > 0.1 * atr && widthEnd < widthStart * 0.82;
        const isWidening = widthEnd > widthStart * 1.35;
        const brokeUp = close > upperEnd + 0.12 * atr;
        const brokeDown = close < lowerEnd - 0.12 * atr;

        // Ascending Triangle (Flat resistance + rising lows -> BUY)
        if (
          Math.abs(normSlopeHigh) <= flatThresh &&
          highSpread <= 0.65 * atr &&
          normSlopeLow > flatThresh &&
          widthEnd < widthStart * 0.88
        ) {
          pushCandidate({
            id: 'ascending_triangle',
            vote: 'BUY',
            confidence: clamp01(0.68 + (brokeUp ? 0.18 : 0.06) + Math.min(0.1, normSlopeLow)),
            detailMs: brokeUp ? 'Pecah atas Segi Tiga Menaik' : 'Segi Tiga Menaik menekan rintangan',
            detailEn: brokeUp ? 'Ascending Triangle upside breakout' : 'Ascending Triangle pressing resistance',
          });
        }

        // Descending Triangle (Flat support + falling highs -> SELL)
        if (
          Math.abs(normSlopeLow) <= flatThresh &&
          lowSpread <= 0.65 * atr &&
          normSlopeHigh < -flatThresh &&
          widthEnd < widthStart * 0.88
        ) {
          pushCandidate({
            id: 'descending_triangle',
            vote: 'SELL',
            confidence: clamp01(0.68 + (brokeDown ? 0.18 : 0.06) + Math.min(0.1, Math.abs(normSlopeHigh))),
            detailMs: brokeDown ? 'Pecah bawah Segi Tiga Menurun' : 'Segi Tiga Menurun menekan sokongan',
            detailEn: brokeDown ? 'Descending Triangle downside breakdown' : 'Descending Triangle pressing support',
          });
        }

        // Symmetrical Triangle (Converging opposite slopes -> breakout or NEUTRAL)
        if (normSlopeHigh < -flatThresh && normSlopeLow > flatThresh && isConverging) {
          const vote: SignalVoteDirection = brokeUp ? 'BUY' : brokeDown ? 'SELL' : 'NEUTRAL';
          pushCandidate({
            id: 'symmetrical_triangle',
            vote,
            confidence: clamp01(0.65 + (brokeUp || brokeDown ? 0.17 : 0.04)),
            detailMs:
              vote === 'NEUTRAL'
                ? 'Segi Tiga Simetri menyempit (tunggu pecah keluar)'
                : `Pecah keluar ${vote} dari Segi Tiga Simetri`,
            detailEn:
              vote === 'NEUTRAL'
                ? 'Symmetrical Triangle apex squeeze (await breakout)'
                : `Symmetrical Triangle ${vote} breakout`,
          });
        }

        // Rising Wedge (Both slope up & converge -> SELL)
        if (
          normSlopeHigh > flatThresh * 0.6 &&
          normSlopeLow > normSlopeHigh * 1.15 &&
          isConverging
        ) {
          pushCandidate({
            id: 'rising_wedge',
            vote: 'SELL',
            confidence: clamp01(0.68 + (brokeDown ? 0.19 : 0.05)),
            detailMs: brokeDown ? 'Pecah bawah Rising Wedge' : 'Baji Menaik menyempit (isyarat beruang)',
            detailEn: brokeDown ? 'Rising Wedge support breakdown' : 'Rising Wedge narrowing (bearish)',
          });
        }

        // Falling Wedge (Both slope down & converge -> BUY)
        if (
          normSlopeLow < -flatThresh * 0.6 &&
          normSlopeHigh < normSlopeLow * 1.15 &&
          isConverging
        ) {
          pushCandidate({
            id: 'falling_wedge',
            vote: 'BUY',
            confidence: clamp01(0.68 + (brokeUp ? 0.19 : 0.05)),
            detailMs: brokeUp ? 'Pecah atas Falling Wedge' : 'Baji Menurun menyempit (isyarat lembu)',
            detailEn: brokeUp ? 'Falling Wedge resistance breakout' : 'Falling Wedge narrowing (bullish)',
          });
        }

        // Rectangle (Both flat, height >= 1.2 ATR)
        if (
          Math.abs(normSlopeHigh) <= flatThresh &&
          Math.abs(normSlopeLow) <= flatThresh &&
          highSpread <= 0.6 * atr &&
          lowSpread <= 0.6 * atr &&
          widthEnd >= 1.1 * atr
        ) {
          const vote: SignalVoteDirection = brokeUp ? 'BUY' : brokeDown ? 'SELL' : 'NEUTRAL';
          pushCandidate({
            id: 'rectangle',
            vote,
            confidence: clamp01(0.64 + (brokeUp || brokeDown ? 0.18 : 0.03)),
            detailMs:
              vote === 'NEUTRAL'
                ? 'Konsolidasi Segi Empat Tepat mendatar'
                : `Pecah keluar ${vote} kotak Segi Empat Tepat`,
            detailEn:
              vote === 'NEUTRAL'
                ? 'Horizontal Rectangle consolidation range'
                : `Rectangle ${vote} breakout`,
          });
        }

        // Parallel Channel (Ascending or Descending parallel lines)
        const sameSign =
          (normSlopeHigh > flatThresh && normSlopeLow > flatThresh) ||
          (normSlopeHigh < -flatThresh && normSlopeLow < -flatThresh);
        const slopeGap = Math.abs(normSlopeHigh - normSlopeLow);
        if (sameSign && slopeGap <= 0.035 && widthEnd >= 0.9 * atr) {
          const isUpChannel = normSlopeHigh > 0;
          const midLine = (upperEnd + lowerEnd) / 2;
          const vote: SignalVoteDirection = brokeUp
            ? 'BUY'
            : brokeDown
            ? 'SELL'
            : isUpChannel && close <= lowerEnd + 0.45 * atr
            ? 'BUY'
            : !isUpChannel && close >= upperEnd - 0.45 * atr
            ? 'SELL'
            : close > midLine && isUpChannel
            ? 'BUY'
            : close < midLine && !isUpChannel
            ? 'SELL'
            : 'NEUTRAL';
          pushCandidate({
            id: 'channel',
            vote,
            confidence: clamp01(0.63 + (brokeUp || brokeDown ? 0.12 : 0.04)),
            detailMs: isUpChannel ? 'Saluran Selari Menaik' : 'Saluran Selari Menurun',
            detailEn: isUpChannel ? 'Ascending Parallel Channel' : 'Descending Parallel Channel',
          });
        }

        // Broadening Wedge & Megaphone (Expanding range)
        if (isWidening) {
          const hasExpandingPivots =
            recentHighs.length >= 2 &&
            recentLows.length >= 2 &&
            recentHighs[recentHighs.length - 1].price > recentHighs[0].price + 0.3 * atr &&
            recentLows[recentLows.length - 1].price < recentLows[0].price - 0.3 * atr;

          if (
            hasExpandingPivots &&
            recentHighs.length + recentLows.length >= 5 &&
            widthEnd > widthStart * 1.45
          ) {
            const vote: SignalVoteDirection = brokeUp ? 'BUY' : brokeDown ? 'SELL' : 'NEUTRAL';
            pushCandidate({
              id: 'megaphone',
              vote,
              confidence: clamp01(0.64 + (brokeUp || brokeDown ? 0.15 : 0.03)),
              detailMs: 'Corak Megaphone (ayunan meluas 5 titik)',
              detailEn: 'Megaphone widening 5-swing structure',
            });
          } else if (normSlopeHigh > 0.02 && normSlopeLow < -0.02) {
            const vote: SignalVoteDirection = brokeDown
              ? 'SELL'
              : brokeUp
              ? 'BUY'
              : 'NEUTRAL';
            pushCandidate({
              id: 'broadening_wedge',
              vote,
              confidence: clamp01(0.63 + (brokeUp || brokeDown ? 0.14 : 0.02)),
              detailMs: 'Baji Melebar (Broadening Wedge)',
              detailEn: 'Broadening Wedge expanding lines',
            });
          }
        }
      }
    }
  }

  // =========================================================================
  // 4. FLAGS & PENNANTS (Strong Flagpole + Tight Short Consolidation)
  // =========================================================================
  if (n >= 26) {
    for (const consLen of [10, 14, 18]) {
      const consStart = n - consLen;
      const poleLen = 8;
      const poleStart = consStart - poleLen;
      if (poleStart < 0) continue;

      const poleOpen = data[poleStart].open;
      const poleEndHigh = maxBetween(data, poleStart, consStart).price;
      const poleEndLow = minBetween(data, poleStart, consStart).price;
      const bullMove = poleEndHigh - poleOpen;
      const bearMove = poleOpen - poleEndLow;

      const consSlice = data.slice(consStart);
      const consHighs = consSlice.map((c, idx) => ({ x: idx, y: c.high }));
      const consLows = consSlice.map((c, idx) => ({ x: idx, y: c.low }));
      const chFit = linearRegression(consHighs);
      const clFit = linearRegression(consLows);
      if (!chFit || !clFit) continue;

      const consMax = Math.max(...consSlice.map((c) => c.high));
      const consMin = Math.min(...consSlice.map((c) => c.low));
      const consHeight = consMax - consMin;
      const slopeH = chFit.slope / atr;
      const slopeL = clFit.slope / atr;

      // Bullish Flag / Bullish Pennant
      if (bullMove >= 2.6 * atr && consHeight <= bullMove * 0.52) {
        const wStart = lineVal(chFit, 0) - lineVal(clFit, 0);
        const wEnd = lineVal(chFit, consLen - 1) - lineVal(clFit, consLen - 1);
        const isParallelPullback =
          slopeH <= 0.02 && slopeL <= 0.02 && Math.abs(slopeH - slopeL) <= 0.06;
        const isPennant =
          slopeH < -0.02 && slopeL > 0.015 && wEnd > 0 && wEnd < wStart * 0.72;

        if (isPennant) {
          pushCandidate({
            id: 'bullish_pennant',
            vote: 'BUY',
            confidence: clamp01(0.71 + (close >= consMax - 0.25 * atr ? 0.14 : 0.03)),
            detailMs: 'Tiang lembu + Pennant menyempit',
            detailEn: 'Bullish flagpole + converging Pennant',
          });
        } else if (isParallelPullback) {
          pushCandidate({
            id: 'bullish_flag',
            vote: 'BUY',
            confidence: clamp01(0.70 + (close >= consMax - 0.25 * atr ? 0.14 : 0.03)),
            detailMs: 'Tiang lembu + saluran bendera menurun',
            detailEn: 'Bullish flagpole + parallel Flag pullback',
          });
        }
      }

      // Bearish Flag / Bearish Pennant
      if (bearMove >= 2.6 * atr && consHeight <= bearMove * 0.52) {
        const wStart = lineVal(chFit, 0) - lineVal(clFit, 0);
        const wEnd = lineVal(chFit, consLen - 1) - lineVal(clFit, consLen - 1);
        const isParallelPullback =
          slopeH >= -0.02 && slopeL >= -0.02 && Math.abs(slopeH - slopeL) <= 0.06;
        const isPennant =
          slopeH < -0.015 && slopeL > 0.02 && wEnd > 0 && wEnd < wStart * 0.72;

        if (isPennant) {
          pushCandidate({
            id: 'bearish_pennant',
            vote: 'SELL',
            confidence: clamp01(0.71 + (close <= consMin + 0.25 * atr ? 0.14 : 0.03)),
            detailMs: 'Tiang beruang + Pennant menyempit',
            detailEn: 'Bearish flagpole + converging Pennant',
          });
        } else if (isParallelPullback) {
          pushCandidate({
            id: 'bearish_flag',
            vote: 'SELL',
            confidence: clamp01(0.70 + (close <= consMin + 0.25 * atr ? 0.14 : 0.03)),
            detailMs: 'Tiang beruang + saluran bendera menaik',
            detailEn: 'Bearish flagpole + parallel Flag pullback',
          });
        }
      }
    }
  }

  // =========================================================================
  // 5. ROUNDING & CUP-AND-HANDLE STRUCTURES (4-Bucket Curve Analysis)
  // =========================================================================
  if (n >= 40) {
    const win = data.slice(-Math.min(n, 72));
    const wn = win.length;
    const q = Math.floor(wn / 4);
    const meanClose = (from: number, to: number) => {
      const s = win.slice(from, to);
      return s.reduce((acc, c) => acc + c.close, 0) / Math.max(1, s.length);
    };
    const b1 = meanClose(0, q);
    const b2 = meanClose(q, q * 2);
    const b3 = meanClose(q * 2, q * 3);
    const b4 = meanClose(q * 3, wn);

    const leftHigh = maxBetween(win, 0, Math.floor(wn * 0.28)).price;
    const midLow = minBetween(win, Math.floor(wn * 0.25), Math.floor(wn * 0.75)).price;
    const rightHigh = maxBetween(win, Math.floor(wn * 0.65), wn - 6).price;
    const cupDepth = Math.min(leftHigh, rightHigh) - midLow;

    // Rounding Bottom & Cup and Handle (BUY)
    if (b1 > b2 && b4 > b3 && Math.min(b2, b3) < Math.min(b1, b4) - 0.6 * atr && cupDepth >= 2.0 * atr) {
      const handleSlice = win.slice(-Math.min(12, Math.floor(wn * 0.2)));
      const handleLow = Math.min(...handleSlice.map((c) => c.low));
      const pullback = rightHigh - handleLow;

      if (
        Math.abs(leftHigh - rightHigh) <= tol * 1.6 &&
        pullback >= 0.35 * atr &&
        pullback <= cupDepth * 0.45 &&
        close >= handleLow + 0.25 * atr
      ) {
        pushCandidate({
          id: 'cup_and_handle',
          vote: 'BUY',
          confidence: clamp01(0.69 + (close >= rightHigh - 0.25 * atr ? 0.16 : 0.04)),
          detailMs: 'Dasar Cawan melengkung + Pemegang cetek',
          detailEn: 'Rounded Cup base + shallow Handle consolidation',
        });
      } else if (close >= b3 + 0.3 * atr) {
        pushCandidate({
          id: 'rounding_bottom',
          vote: 'BUY',
          confidence: clamp01(0.66 + (close > leftHigh - 0.4 * atr ? 0.12 : 0.03)),
          detailMs: 'Pembalikan Melengkung Bawah (U-shape)',
          detailEn: 'U-shaped Rounding Bottom accumulation',
        });
      }
    }

    const leftLow = minBetween(win, 0, Math.floor(wn * 0.28)).price;
    const midHigh = maxBetween(win, Math.floor(wn * 0.25), Math.floor(wn * 0.75)).price;
    const rightLow = minBetween(win, Math.floor(wn * 0.65), wn - 6).price;
    const domeHeight = midHigh - Math.max(leftLow, rightLow);

    // Rounding Top & Inverted Cup and Handle (SELL)
    if (b1 < b2 && b4 < b3 && Math.max(b2, b3) > Math.max(b1, b4) + 0.6 * atr && domeHeight >= 2.0 * atr) {
      const handleSlice = win.slice(-Math.min(12, Math.floor(wn * 0.2)));
      const handleHigh = Math.max(...handleSlice.map((c) => c.high));
      const pullback = handleHigh - rightLow;

      if (
        Math.abs(leftLow - rightLow) <= tol * 1.6 &&
        pullback >= 0.35 * atr &&
        pullback <= domeHeight * 0.45 &&
        close <= handleHigh - 0.25 * atr
      ) {
        pushCandidate({
          id: 'inverted_cup_and_handle',
          vote: 'SELL',
          confidence: clamp01(0.69 + (close <= rightLow + 0.25 * atr ? 0.16 : 0.04)),
          detailMs: 'Kubah Cawan Terbalik + Pemegang atas cetek',
          detailEn: 'Inverted Cup dome + shallow upward Handle',
        });
      } else if (close <= b3 - 0.3 * atr) {
        pushCandidate({
          id: 'rounding_top',
          vote: 'SELL',
          confidence: clamp01(0.66 + (close < leftLow + 0.4 * atr ? 0.12 : 0.03)),
          detailMs: 'Pembalikan Melengkung Atas (Dome)',
          detailEn: 'Dome-shaped Rounding Top distribution',
        });
      }
    }
  }

  // =========================================================================
  // 6. DIAMOND TOP (SELL) & DIAMOND BOTTOM (BUY)
  // =========================================================================
  if (n >= 45) {
    const winLen = Math.min(42, n - 12);
    const startIdx = n - winLen;
    const seg1End = startIdx + Math.floor(winLen / 3);
    const seg2End = startIdx + Math.floor((winLen * 2) / 3);

    const rangeOf = (from: number, to: number) => {
      const hi = maxBetween(data, from, to).price;
      const lo = minBetween(data, from, to).price;
      return { hi, lo, width: hi - lo };
    };

    const r1 = rangeOf(startIdx, seg1End);
    const r2 = rangeOf(seg1End, seg2End);
    const r3 = rangeOf(seg2End, lastIdx);

    const isDiamondEnvelope =
      r2.width > r1.width * 1.25 &&
      r2.width > r3.width * 1.25 &&
      r2.hi > r1.hi &&
      r2.hi > r3.hi &&
      r2.lo < r1.lo &&
      r2.lo < r3.lo;

    if (isDiamondEnvelope) {
      const priorStart = Math.max(0, startIdx - 16);
      const priorChange = data[startIdx].close - data[priorStart].open;

      if (priorChange >= 1.8 * atr && close <= r3.hi - 0.2 * atr) {
        pushCandidate({
          id: 'diamond_top',
          vote: 'SELL',
          confidence: clamp01(0.68 + (close < r3.lo ? 0.17 : 0.05)),
          detailMs: 'Struktur Berlian Atas selepas aliran naik',
          detailEn: 'Diamond Top structure after uptrend',
        });
      } else if (priorChange <= -1.8 * atr && close >= r3.lo + 0.2 * atr) {
        pushCandidate({
          id: 'diamond_bottom',
          vote: 'BUY',
          confidence: clamp01(0.68 + (close > r3.hi ? 0.17 : 0.05)),
          detailMs: 'Struktur Berlian Bawah selepas aliran turun',
          detailEn: 'Diamond Bottom structure after downtrend',
        });
      }
    }
  }

  // Pick highest-confidence candidate
  if (candidates.length === 0) {
    return {
      patternName: null,
      vote: 'NEUTRAL',
      patternId: null,
      confidence: 0,
      reasonMs: `Tiada daripada 25 paten carta klasik aktif dikesan (${data.length} lilin)`,
      reasonEn: `None of the 25 classic chart patterns active (${data.length} candles)`,
    };
  }

  candidates.sort((a, b) => b.confidence - a.confidence);
  const best = candidates[0];
  const meta = PATTERN_META_MAP.get(best.id)!;
  const confPct = Math.round(best.confidence * 100);

  return {
    patternName: meta.name,
    vote: best.vote,
    patternId: meta.id,
    confidence: best.confidence,
    reasonMs: `Paten ${meta.name} (${confPct}%) — ${best.detailMs}`,
    reasonEn: `${meta.name} pattern (${confPct}%) — ${best.detailEn}`,
  };
}
