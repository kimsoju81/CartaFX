import { Candle, SignalVoteDirection } from '../types/market';

export type CandlestickGroup = '1-candle' | '2-candle' | '3-candle' | 'multi-candle';

export interface CandlestickPatternMeta {
  id: string;
  name: string;
  nameMs: string;
  group: CandlestickGroup;
  defaultBias: SignalVoteDirection;
}

export const CANDLESTICK_PATTERNS_REGISTRY: readonly CandlestickPatternMeta[] = [
  // 1-Candle Patterns
  { id: 'long_green', name: 'Long Green Candle', nameMs: 'Lilin Hijau Panjang', group: '1-candle', defaultBias: 'BUY' },
  { id: 'long_red', name: 'Long Red Candle', nameMs: 'Lilin Merah Panjang', group: '1-candle', defaultBias: 'SELL' },
  { id: 'short_green', name: 'Short Green Candle', nameMs: 'Lilin Hijau Pendek', group: '1-candle', defaultBias: 'NEUTRAL' },
  { id: 'short_red', name: 'Short Red Candle', nameMs: 'Lilin Merah Pendek', group: '1-candle', defaultBias: 'NEUTRAL' },
  { id: 'marubozu_bull_full', name: 'Full Bullish Marubozu', nameMs: 'Marubozu Hijau Penuh', group: '1-candle', defaultBias: 'BUY' },
  { id: 'marubozu_bear_full', name: 'Full Bearish Marubozu', nameMs: 'Marubozu Merah Penuh', group: '1-candle', defaultBias: 'SELL' },
  { id: 'marubozu_bull_open', name: 'Opening Bullish Marubozu', nameMs: 'Marubozu Buka Hijau', group: '1-candle', defaultBias: 'BUY' },
  { id: 'marubozu_bear_open', name: 'Opening Bearish Marubozu', nameMs: 'Marubozu Buka Merah', group: '1-candle', defaultBias: 'SELL' },
  { id: 'marubozu_bull_close', name: 'Closing Bullish Marubozu', nameMs: 'Marubozu Tutup Hijau', group: '1-candle', defaultBias: 'BUY' },
  { id: 'marubozu_bear_close', name: 'Closing Bearish Marubozu', nameMs: 'Marubozu Tutup Merah', group: '1-candle', defaultBias: 'SELL' },
  { id: 'doji_standard', name: 'Standard Doji', nameMs: 'Doji Standard', group: '1-candle', defaultBias: 'NEUTRAL' },
  { id: 'doji_long_legged', name: 'Long-Legged Doji', nameMs: 'Doji Kaki Panjang', group: '1-candle', defaultBias: 'NEUTRAL' },
  { id: 'doji_cross', name: 'Cross Doji', nameMs: 'Doji Palang', group: '1-candle', defaultBias: 'NEUTRAL' },
  { id: 'doji_inverted_cross', name: 'Inverted Cross Doji', nameMs: 'Doji Palang Terbalik', group: '1-candle', defaultBias: 'NEUTRAL' },
  { id: 'doji_dragonfly', name: 'Dragonfly Doji', nameMs: 'Doji Pepatung', group: '1-candle', defaultBias: 'BUY' },
  { id: 'doji_gravestone', name: 'Gravestone Doji', nameMs: 'Doji Batu Nisan', group: '1-candle', defaultBias: 'SELL' },
  { id: 'spinning_top', name: 'Spinning Top', nameMs: 'Gasing (Spinning Top)', group: '1-candle', defaultBias: 'NEUTRAL' },
  { id: 'hammer', name: 'Hammer', nameMs: 'Tukul (Hammer)', group: '1-candle', defaultBias: 'BUY' },
  { id: 'hanging_man', name: 'Hanging Man', nameMs: 'Orang Gantung (Hanging Man)', group: '1-candle', defaultBias: 'SELL' },
  { id: 'inverted_hammer', name: 'Inverted Hammer', nameMs: 'Tukul Terbalik', group: '1-candle', defaultBias: 'BUY' },
  { id: 'shooting_star', name: 'Shooting Star', nameMs: 'Bintang Jatuh (Shooting Star)', group: '1-candle', defaultBias: 'SELL' },
  { id: 'belt_hold_bull', name: 'Bullish Belt Hold', nameMs: 'Belt Hold Bullish', group: '1-candle', defaultBias: 'BUY' },
  { id: 'belt_hold_bear', name: 'Bearish Belt Hold', nameMs: 'Belt Hold Bearish', group: '1-candle', defaultBias: 'SELL' },

  // 2-Candle Patterns
  { id: 'engulfing_bull', name: 'Bullish Engulfing', nameMs: 'Engulfing Bullish (Menyelubungi)', group: '2-candle', defaultBias: 'BUY' },
  { id: 'engulfing_bear', name: 'Bearish Engulfing', nameMs: 'Engulfing Bearish (Menyelubungi)', group: '2-candle', defaultBias: 'SELL' },
  { id: 'piercing_pattern', name: 'Piercing Pattern', nameMs: 'Paten Penembusan (Piercing)', group: '2-candle', defaultBias: 'BUY' },
  { id: 'dark_cloud_cover', name: 'Dark Cloud Cover', nameMs: 'Litupan Awan Gelap', group: '2-candle', defaultBias: 'SELL' },
  { id: 'harami_bull', name: 'Bullish Harami', nameMs: 'Harami Bullish (Kandungan)', group: '2-candle', defaultBias: 'BUY' },
  { id: 'harami_bear', name: 'Bearish Harami', nameMs: 'Harami Bearish (Kandungan)', group: '2-candle', defaultBias: 'SELL' },
  { id: 'kicker_bull', name: 'Bullish Kicker', nameMs: 'Kicker Bullish (Sepakan)', group: '2-candle', defaultBias: 'BUY' },
  { id: 'kicker_bear', name: 'Bearish Kicker', nameMs: 'Kicker Bearish (Sepakan)', group: '2-candle', defaultBias: 'SELL' },
  { id: 'tweezer_bottom', name: 'Tweezer Bottom', nameMs: 'Penyepit Bawah (Tweezer Bottom)', group: '2-candle', defaultBias: 'BUY' },
  { id: 'tweezer_top', name: 'Tweezer Top', nameMs: 'Penyepit Atas (Tweezer Top)', group: '2-candle', defaultBias: 'SELL' },
  { id: 'matching_low', name: 'Matching Low', nameMs: 'Matching Low (Sokongan Sama)', group: '2-candle', defaultBias: 'BUY' },
  { id: 'matching_high', name: 'Matching High', nameMs: 'Matching High (Rintangan Sama)', group: '2-candle', defaultBias: 'SELL' },
  { id: 'meeting_line_bull', name: 'Bullish Meeting Line', nameMs: 'Garisan Temu Bullish', group: '2-candle', defaultBias: 'BUY' },
  { id: 'meeting_line_bear', name: 'Bearish Meeting Line', nameMs: 'Garisan Temu Bearish', group: '2-candle', defaultBias: 'SELL' },
  { id: 'separating_lines_bull', name: 'Bullish Separating Lines', nameMs: 'Garisan Pemisah Bullish', group: '2-candle', defaultBias: 'BUY' },
  { id: 'separating_lines_bear', name: 'Bearish Separating Lines', nameMs: 'Garisan Pemisah Bearish', group: '2-candle', defaultBias: 'SELL' },
  { id: 'side_by_side_white_bull', name: 'Bullish Side-by-Side White Lines', nameMs: 'Garis Putih Sejajar Bullish', group: '2-candle', defaultBias: 'BUY' },
  { id: 'side_by_side_white_bear', name: 'Bearish Side-by-Side White Lines', nameMs: 'Garis Putih Sejajar Bearish', group: '2-candle', defaultBias: 'SELL' },

  // 3-Candle Patterns
  { id: 'morning_star', name: 'Morning Star', nameMs: 'Bintang Pagi (Morning Star)', group: '3-candle', defaultBias: 'BUY' },
  { id: 'evening_star', name: 'Evening Star', nameMs: 'Bintang Malam (Evening Star)', group: '3-candle', defaultBias: 'SELL' },
  { id: 'abandoned_baby_bull', name: 'Bullish Abandoned Baby', nameMs: 'Bayi Terbiar Bullish', group: '3-candle', defaultBias: 'BUY' },
  { id: 'abandoned_baby_bear', name: 'Bearish Abandoned Baby', nameMs: 'Bayi Terbiar Bearish', group: '3-candle', defaultBias: 'SELL' },
  { id: 'tri_star_bull', name: 'Bullish Tri Star', nameMs: 'Tri Star Bullish', group: '3-candle', defaultBias: 'BUY' },
  { id: 'tri_star_bear', name: 'Bearish Tri Star', nameMs: 'Tri Star Bearish', group: '3-candle', defaultBias: 'SELL' },
  { id: 'three_white_soldiers', name: 'Three White Soldiers', nameMs: '3 Askar Putih', group: '3-candle', defaultBias: 'BUY' },
  { id: 'three_black_crows', name: 'Three Black Crows', nameMs: '3 Gagak Hitam', group: '3-candle', defaultBias: 'SELL' },
  { id: 'three_inside_up', name: 'Three Inside Up', nameMs: 'Three Inside Up', group: '3-candle', defaultBias: 'BUY' },
  { id: 'three_inside_down', name: 'Three Inside Down', nameMs: 'Three Inside Down', group: '3-candle', defaultBias: 'SELL' },
  { id: 'three_outside_up', name: 'Three Outside Up', nameMs: 'Three Outside Up', group: '3-candle', defaultBias: 'BUY' },
  { id: 'three_outside_down', name: 'Three Outside Down', nameMs: 'Three Outside Down', group: '3-candle', defaultBias: 'SELL' },
  { id: 'upside_gap_two_crows', name: 'Upside Gap Two Crows', nameMs: 'Upside Gap Two Crows', group: '3-candle', defaultBias: 'SELL' },
  { id: 'two_crows', name: 'Two Crows', nameMs: 'Two Crows', group: '3-candle', defaultBias: 'SELL' },
  { id: 'three_stars_south', name: 'Three Stars in the South', nameMs: 'Tiga Bintang di Selatan', group: '3-candle', defaultBias: 'BUY' },
  { id: 'advance_block', name: 'Advance Block', nameMs: 'Halangan Depan (Advance Block)', group: '3-candle', defaultBias: 'SELL' },
  { id: 'stick_sandwich_bull', name: 'Bullish Stick Sandwich', nameMs: 'Stick Sandwich Bullish', group: '3-candle', defaultBias: 'BUY' },
  { id: 'stick_sandwich_bear', name: 'Bearish Stick Sandwich', nameMs: 'Stick Sandwich Bearish', group: '3-candle', defaultBias: 'SELL' },

  // Multi-Candle Continuation Patterns (3–5 Candles)
  { id: 'rising_three_methods', name: 'Rising Three Methods', nameMs: 'Kaedah Tiga Naik', group: 'multi-candle', defaultBias: 'BUY' },
  { id: 'falling_three_methods', name: 'Falling Three Methods', nameMs: 'Kaedah Tiga Turun', group: 'multi-candle', defaultBias: 'SELL' },
  { id: 'breakaway_bull', name: 'Bullish Breakaway', nameMs: 'Breakaway Bullish', group: 'multi-candle', defaultBias: 'BUY' },
  { id: 'breakaway_bear', name: 'Bearish Breakaway', nameMs: 'Breakaway Bearish', group: 'multi-candle', defaultBias: 'SELL' },
  { id: 'upside_tasuki_gap', name: 'Upside Tasuki Gap', nameMs: 'Jurang Tasuki Menaik', group: 'multi-candle', defaultBias: 'BUY' },
  { id: 'downside_tasuki_gap', name: 'Downside Tasuki Gap', nameMs: 'Jurang Tasuki Menurun', group: 'multi-candle', defaultBias: 'SELL' },
] as const;

export interface CandlestickDetectionResult {
  patternName: string | null;
  vote: SignalVoteDirection;
  patternId: string | null;
  group: CandlestickGroup | null;
  reasonMs: string;
  reasonEn: string;
}

interface CandleMetrics {
  open: number;
  high: number;
  low: number;
  close: number;
  body: number;
  bodyTop: number;
  bodyBottom: number;
  upperWick: number;
  lowerWick: number;
  range: number;
  isBull: boolean;
  isBear: boolean;
  isDoji: boolean;
  midBody: number;
}

function measureCandle(c: Candle, avgRange: number): CandleMetrics {
  const range = Math.max(0, c.high - c.low);
  const body = Math.abs(c.close - c.open);
  const bodyTop = Math.max(c.open, c.close);
  const bodyBottom = Math.min(c.open, c.close);
  const upperWick = Math.max(0, c.high - bodyTop);
  const lowerWick = Math.max(0, bodyBottom - c.low);
  const isBull = c.close > c.open;
  const isBear = c.close < c.open;
  const safeRange = Math.max(range, avgRange * 0.1, 1e-9);
  const isDoji = body <= safeRange * 0.12 && body <= avgRange * 0.16;

  return {
    open: c.open,
    high: c.high,
    low: c.low,
    close: c.close,
    body,
    bodyTop,
    bodyBottom,
    upperWick,
    lowerWick,
    range,
    isBull,
    isBear,
    isDoji,
    midBody: (c.open + c.close) / 2,
  };
}

type ShortTrend = 'UP' | 'DOWN' | 'FLAT';

function getPrecedingTrend(candles: Candle[], beforeCount: number, avgRange: number): ShortTrend {
  const endIdx = candles.length - 1 - beforeCount;
  if (endIdx < 3) return 'FLAT';
  const startIdx = Math.max(0, endIdx - 5);
  const netMove = candles[endIdx].close - candles[startIdx].open;
  let bullBars = 0;
  let bearBars = 0;
  for (let i = startIdx; i <= endIdx; i++) {
    if (candles[i].close > candles[i].open) bullBars += 1;
    else if (candles[i].close < candles[i].open) bearBars += 1;
  }
  if (netMove >= avgRange * 1.1 || (netMove > avgRange * 0.45 && bullBars >= bearBars + 2)) {
    return 'UP';
  }
  if (netMove <= -avgRange * 1.1 || (netMove < -avgRange * 0.45 && bearBars >= bullBars + 2)) {
    return 'DOWN';
  }
  return 'FLAT';
}

interface CandidatePattern {
  id: string;
  name: string;
  nameMs: string;
  group: CandlestickGroup;
  vote: SignalVoteDirection;
  priority: number; // Higher wins (Multi/3-candle reversal > 2-candle > 1-candle)
}

/**
 * 100% Client-side, deterministic, NON-AI candlestick pattern detector.
 * Inspects the latest 1 to 5 closed candles with preceding short-trend confirmation.
 */
export function detectCandlestickPattern(candles: Candle[]): CandlestickDetectionResult {
  if (!candles || candles.length === 0) {
    return {
      patternName: null,
      vote: 'NEUTRAL',
      patternId: null,
      group: null,
      reasonMs: 'Tiada data lilin tutup untuk analisis paten lilin',
      reasonEn: 'No closed candles for candlestick analysis',
    };
  }

  const recentWindow = candles.slice(-14);
  const ranges = recentWindow.map((c) => Math.max(0, c.high - c.low)).filter((r) => r > 0);
  const avgRange =
    ranges.length > 0
      ? ranges.reduce((a, b) => a + b, 0) / ranges.length
      : Math.max(1e-6, Math.abs(recentWindow[recentWindow.length - 1].close) * 0.0005);

  const tol = Math.max(avgRange * 0.08, 1e-9);
  const len = candles.length;
  const m = (offsetFromEnd: number) => measureCandle(candles[len - 1 - offsetFromEnd], avgRange);

  const c1 = m(0); // Latest closed candle
  const c2 = len >= 2 ? m(1) : null;
  const c3 = len >= 3 ? m(2) : null;
  const c4 = len >= 4 ? m(3) : null;
  const c5 = len >= 5 ? m(4) : null;

  const trendBefore1 = getPrecedingTrend(candles, 1, avgRange);
  const trendBefore2 = getPrecedingTrend(candles, 2, avgRange);
  const trendBefore3 = getPrecedingTrend(candles, 3, avgRange);
  const trendBefore5 = getPrecedingTrend(candles, 5, avgRange);

  const candidates: CandidatePattern[] = [];
  const add = (
    id: string,
    name: string,
    nameMs: string,
    group: CandlestickGroup,
    vote: SignalVoteDirection,
    priority: number
  ) => {
    candidates.push({ id, name, nameMs, group, vote, priority });
  };

  // =========================================================================
  // 1. MULTI-CANDLE CONTINUATION / REVERSAL PATTERNS (5 Candles)
  // =========================================================================
  if (c2 && c3 && c4 && c5) {
    // Rising Three Methods (Bullish continuation)
    if (
      c5.isBull &&
      c5.body >= avgRange * 0.75 &&
      c4.isBear &&
      c3.isBear &&
      c2.isBear &&
      c4.high <= c5.high + tol &&
      c3.high <= c5.high + tol &&
      c2.high <= c5.high + tol &&
      c4.low >= c5.low - tol &&
      c3.low >= c5.low - tol &&
      c2.low >= c5.low - tol &&
      c1.isBull &&
      c1.close > c5.high
    ) {
      add('rising_three_methods', 'Rising Three Methods', 'Kaedah Tiga Naik', 'multi-candle', 'BUY', 96);
    }

    // Falling Three Methods (Bearish continuation)
    if (
      c5.isBear &&
      c5.body >= avgRange * 0.75 &&
      c4.isBull &&
      c3.isBull &&
      c2.isBull &&
      c4.high <= c5.high + tol &&
      c3.high <= c5.high + tol &&
      c2.high <= c5.high + tol &&
      c4.low >= c5.low - tol &&
      c3.low >= c5.low - tol &&
      c2.low >= c5.low - tol &&
      c1.isBear &&
      c1.close < c5.low
    ) {
      add('falling_three_methods', 'Falling Three Methods', 'Kaedah Tiga Turun', 'multi-candle', 'SELL', 96);
    }

    // Bullish Breakaway
    if (
      trendBefore5 === 'DOWN' &&
      c5.isBear &&
      c5.body >= avgRange * 0.65 &&
      c4.isBear &&
      c4.bodyBottom < c5.bodyBottom &&
      c3.close <= c4.close + tol &&
      c2.close <= c4.high + tol &&
      c1.isBull &&
      c1.body >= avgRange * 0.65 &&
      c1.close > c4.open &&
      c1.close < c5.open
    ) {
      add('breakaway_bull', 'Bullish Breakaway', 'Breakaway Bullish', 'multi-candle', 'BUY', 94);
    }

    // Bearish Breakaway
    if (
      trendBefore5 === 'UP' &&
      c5.isBull &&
      c5.body >= avgRange * 0.65 &&
      c4.isBull &&
      c4.bodyTop > c5.bodyTop &&
      c3.close >= c4.close - tol &&
      c2.close >= c4.low - tol &&
      c1.isBear &&
      c1.body >= avgRange * 0.65 &&
      c1.close < c4.open &&
      c1.close > c5.open
    ) {
      add('breakaway_bear', 'Bearish Breakaway', 'Breakaway Bearish', 'multi-candle', 'SELL', 94);
    }
  }

  // =========================================================================
  // 2. 3-CANDLE PATTERNS (High-Conviction Reversals & Continuations)
  // =========================================================================
  if (c2 && c3) {
    const gapUp3to2 = c2.bodyBottom > c3.bodyTop;
    const gapDown3to2 = c2.bodyTop < c3.bodyBottom;
    const gapUp2to1 = c1.bodyBottom > c2.bodyTop;
    const gapDown2to1 = c1.bodyTop < c2.bodyBottom;

    // Bullish Abandoned Baby (gap down + doji + gap up)
    if (
      trendBefore3 === 'DOWN' &&
      c3.isBear &&
      c3.body >= avgRange * 0.55 &&
      c2.isDoji &&
      c2.high < c3.low &&
      c1.isBull &&
      c1.low > c2.high
    ) {
      add('abandoned_baby_bull', 'Bullish Abandoned Baby', 'Bayi Terbiar Bullish', '3-candle', 'BUY', 93);
    }

    // Bearish Abandoned Baby
    if (
      trendBefore3 === 'UP' &&
      c3.isBull &&
      c3.body >= avgRange * 0.55 &&
      c2.isDoji &&
      c2.low > c3.high &&
      c1.isBear &&
      c1.high < c2.low
    ) {
      add('abandoned_baby_bear', 'Bearish Abandoned Baby', 'Bayi Terbiar Bearish', '3-candle', 'SELL', 93);
    }

    // Morning Star (Bearish long + small star + Bullish closing above c3 midpoint)
    if (
      trendBefore3 === 'DOWN' &&
      c3.isBear &&
      c3.body >= avgRange * 0.55 &&
      c2.body <= c3.body * 0.45 &&
      c2.midBody <= c3.close + tol &&
      c1.isBull &&
      c1.body >= avgRange * 0.5 &&
      c1.close >= c3.midBody
    ) {
      add('morning_star', 'Morning Star', 'Bintang Pagi (Morning Star)', '3-candle', 'BUY', 90);
    }

    // Evening Star (Bullish long + small star + Bearish closing below c3 midpoint)
    if (
      trendBefore3 === 'UP' &&
      c3.isBull &&
      c3.body >= avgRange * 0.55 &&
      c2.body <= c3.body * 0.45 &&
      c2.midBody >= c3.close - tol &&
      c1.isBear &&
      c1.body >= avgRange * 0.5 &&
      c1.close <= c3.midBody
    ) {
      add('evening_star', 'Evening Star', 'Bintang Malam (Evening Star)', '3-candle', 'SELL', 90);
    }

    // Three White Soldiers
    if (
      c3.isBull &&
      c2.isBull &&
      c1.isBull &&
      c3.body >= avgRange * 0.45 &&
      c2.body >= avgRange * 0.45 &&
      c1.body >= avgRange * 0.45 &&
      c2.close > c3.close &&
      c1.close > c2.close &&
      c2.open >= c3.open &&
      c1.open >= c2.open &&
      c3.upperWick <= c3.body * 0.45 &&
      c2.upperWick <= c2.body * 0.45 &&
      c1.upperWick <= c1.body * 0.45
    ) {
      add('three_white_soldiers', 'Three White Soldiers', '3 Askar Putih', '3-candle', 'BUY', 89);
    }

    // Three Black Crows
    if (
      c3.isBear &&
      c2.isBear &&
      c1.isBear &&
      c3.body >= avgRange * 0.45 &&
      c2.body >= avgRange * 0.45 &&
      c1.body >= avgRange * 0.45 &&
      c2.close < c3.close &&
      c1.close < c2.close &&
      c2.open <= c3.open &&
      c1.open <= c2.open &&
      c3.lowerWick <= c3.body * 0.45 &&
      c2.lowerWick <= c2.body * 0.45 &&
      c1.lowerWick <= c1.body * 0.45
    ) {
      add('three_black_crows', 'Three Black Crows', '3 Gagak Hitam', '3-candle', 'SELL', 89);
    }

    // Three Inside Up (Bullish Harami confirmed by 3rd bullish close > c3.open)
    if (
      trendBefore3 === 'DOWN' &&
      c3.isBear &&
      c3.body >= avgRange * 0.55 &&
      c2.isBull &&
      c2.bodyTop <= c3.bodyTop + tol &&
      c2.bodyBottom >= c3.bodyBottom - tol &&
      c1.isBull &&
      c1.close > c3.open
    ) {
      add('three_inside_up', 'Three Inside Up', 'Three Inside Up', '3-candle', 'BUY', 87);
    }

    // Three Inside Down
    if (
      trendBefore3 === 'UP' &&
      c3.isBull &&
      c3.body >= avgRange * 0.55 &&
      c2.isBear &&
      c2.bodyTop <= c3.bodyTop + tol &&
      c2.bodyBottom >= c3.bodyBottom - tol &&
      c1.isBear &&
      c1.close < c3.open
    ) {
      add('three_inside_down', 'Three Inside Down', 'Three Inside Down', '3-candle', 'SELL', 87);
    }

    // Three Outside Up (Bullish Engulfing confirmed by 3rd higher close)
    if (
      trendBefore3 === 'DOWN' &&
      c3.isBear &&
      c2.isBull &&
      c2.bodyTop >= c3.bodyTop &&
      c2.bodyBottom <= c3.bodyBottom &&
      c2.body > c3.body &&
      c1.isBull &&
      c1.close > c2.close
    ) {
      add('three_outside_up', 'Three Outside Up', 'Three Outside Up', '3-candle', 'BUY', 87);
    }

    // Three Outside Down
    if (
      trendBefore3 === 'UP' &&
      c3.isBull &&
      c2.isBear &&
      c2.bodyTop >= c3.bodyTop &&
      c2.bodyBottom <= c3.bodyBottom &&
      c2.body > c3.body &&
      c1.isBear &&
      c1.close < c2.close
    ) {
      add('three_outside_down', 'Three Outside Down', 'Three Outside Down', '3-candle', 'SELL', 87);
    }

    // Tri Star (3 consecutive Dojis)
    if (c3.isDoji && c2.isDoji && c1.isDoji) {
      if (trendBefore3 === 'DOWN' && c2.low <= c3.low && c2.low <= c1.low) {
        add('tri_star_bull', 'Bullish Tri Star', 'Tri Star Bullish', '3-candle', 'BUY', 84);
      } else if (trendBefore3 === 'UP' && c2.high >= c3.high && c2.high >= c1.high) {
        add('tri_star_bear', 'Bearish Tri Star', 'Tri Star Bearish', '3-candle', 'SELL', 84);
      }
    }

    // Upside Gap Two Crows
    if (
      trendBefore3 === 'UP' &&
      c3.isBull &&
      c3.body >= avgRange * 0.55 &&
      c2.isBear &&
      gapUp3to2 &&
      c1.isBear &&
      c1.open >= c2.open &&
      c1.close <= c2.close &&
      c1.close > c3.close
    ) {
      add('upside_gap_two_crows', 'Upside Gap Two Crows', 'Upside Gap Two Crows', '3-candle', 'SELL', 85);
    }

    // Two Crows
    if (
      trendBefore3 === 'UP' &&
      c3.isBull &&
      c3.body >= avgRange * 0.55 &&
      c2.isBear &&
      gapUp3to2 &&
      c1.isBear &&
      c1.open >= c2.close &&
      c1.open <= c2.open &&
      c1.close < c3.close &&
      c1.close > c3.open
    ) {
      add('two_crows', 'Two Crows', 'Two Crows', '3-candle', 'SELL', 84);
    }

    // Upside Tasuki Gap & Downside Tasuki Gap
    if (c3.isBull && c2.isBull && gapUp3to2 && c1.isBear && c1.open <= c2.close && c1.close < c2.open && c1.close > c3.close) {
      add('upside_tasuki_gap', 'Upside Tasuki Gap', 'Jurang Tasuki Menaik', 'multi-candle', 'BUY', 86);
    }
    if (c3.isBear && c2.isBear && gapDown3to2 && c1.isBull && c1.open >= c2.close && c1.close > c2.open && c1.close < c3.close) {
      add('downside_tasuki_gap', 'Downside Tasuki Gap', 'Jurang Tasuki Menurun', 'multi-candle', 'SELL', 86);
    }

    // Three Stars in the South (Bullish)
    if (
      trendBefore3 === 'DOWN' &&
      c3.isBear &&
      c3.lowerWick >= c3.body * 0.4 &&
      c2.isBear &&
      c2.body < c3.body &&
      c2.low > c3.low &&
      c1.isBear &&
      c1.body <= avgRange * 0.45 &&
      c1.high <= c2.high &&
      c1.low >= c2.low
    ) {
      add('three_stars_south', 'Three Stars in the South', 'Tiga Bintang di Selatan', '3-candle', 'BUY', 83);
    }

    // Advance Block (3 bullish candles with weakening bodies / taller upper wicks -> bearish warning)
    if (
      trendBefore3 === 'UP' &&
      c3.isBull &&
      c2.isBull &&
      c1.isBull &&
      c2.close > c3.close &&
      c1.close > c2.close &&
      c1.body < c2.body &&
      c2.body < c3.body &&
      c1.upperWick >= c1.body * 0.6
    ) {
      add('advance_block', 'Advance Block', 'Halangan Depan (Advance Block)', '3-candle', 'SELL', 82);
    }

    // Stick Sandwich (Bullish: Bear - Bull - Bear with matching closes; Bearish: Bull - Bear - Bull with matching closes)
    if (
      trendBefore3 === 'DOWN' &&
      c3.isBear &&
      c2.isBull &&
      c2.low > c3.close &&
      c1.isBear &&
      Math.abs(c1.close - c3.close) <= tol
    ) {
      add('stick_sandwich_bull', 'Bullish Stick Sandwich', 'Stick Sandwich Bullish', '3-candle', 'BUY', 82);
    }
    if (
      trendBefore3 === 'UP' &&
      c3.isBull &&
      c2.isBear &&
      c2.high < c3.close &&
      c1.isBull &&
      Math.abs(c1.close - c3.close) <= tol
    ) {
      add('stick_sandwich_bear', 'Bearish Stick Sandwich', 'Stick Sandwich Bearish', '3-candle', 'SELL', 82);
    }

    // Side-by-Side White Lines (Bullish & Bearish continuation)
    if (
      c3.isBull &&
      c2.isBull &&
      c1.isBull &&
      gapUp3to2 &&
      Math.abs(c1.open - c2.open) <= tol &&
      Math.abs(c1.body - c2.body) <= avgRange * 0.25
    ) {
      add('side_by_side_white_bull', 'Bullish Side-by-Side White Lines', 'Garis Putih Sejajar Bullish', '2-candle', 'BUY', 80);
    }
    if (
      c3.isBear &&
      c2.isBull &&
      c1.isBull &&
      gapDown3to2 &&
      Math.abs(c1.open - c2.open) <= tol &&
      Math.abs(c1.body - c2.body) <= avgRange * 0.25 &&
      !gapUp2to1 &&
      !gapDown2to1
    ) {
      add('side_by_side_white_bear', 'Bearish Side-by-Side White Lines', 'Garis Putih Sejajar Bearish', '2-candle', 'SELL', 80);
    }
  }

  // =========================================================================
  // 3. 2-CANDLE PATTERNS
  // =========================================================================
  if (c2) {
    // Bullish & Bearish Kicker (strong reversal gap/momentum flip)
    if (
      c2.isBear &&
      c2.body >= avgRange * 0.5 &&
      c1.isBull &&
      c1.body >= avgRange * 0.65 &&
      c1.open >= c2.open &&
      c1.low >= c2.open - tol
    ) {
      add('kicker_bull', 'Bullish Kicker', 'Kicker Bullish (Sepakan)', '2-candle', 'BUY', 79);
    }
    if (
      c2.isBull &&
      c2.body >= avgRange * 0.5 &&
      c1.isBear &&
      c1.body >= avgRange * 0.65 &&
      c1.open <= c2.open &&
      c1.high <= c2.open + tol
    ) {
      add('kicker_bear', 'Bearish Kicker', 'Kicker Bearish (Sepakan)', '2-candle', 'SELL', 79);
    }

    // Bullish & Bearish Engulfing
    if (
      trendBefore2 === 'DOWN' &&
      c2.isBear &&
      c1.isBull &&
      c1.body >= avgRange * 0.45 &&
      c1.body > c2.body * 1.05 &&
      c1.close >= c2.open &&
      c1.open <= c2.close
    ) {
      add('engulfing_bull', 'Bullish Engulfing', 'Engulfing Bullish', '2-candle', 'BUY', 78);
    }
    if (
      trendBefore2 === 'UP' &&
      c2.isBull &&
      c1.isBear &&
      c1.body >= avgRange * 0.45 &&
      c1.body > c2.body * 1.05 &&
      c1.close <= c2.open &&
      c1.open >= c2.close
    ) {
      add('engulfing_bear', 'Bearish Engulfing', 'Engulfing Bearish', '2-candle', 'SELL', 78);
    }

    // Piercing Pattern & Dark Cloud Cover
    if (
      trendBefore2 === 'DOWN' &&
      c2.isBear &&
      c2.body >= avgRange * 0.55 &&
      c1.isBull &&
      c1.open <= c2.close + tol * 0.5 &&
      c1.close > c2.midBody &&
      c1.close < c2.open
    ) {
      add('piercing_pattern', 'Piercing Pattern', 'Paten Penembusan (Piercing)', '2-candle', 'BUY', 75);
    }
    if (
      trendBefore2 === 'UP' &&
      c2.isBull &&
      c2.body >= avgRange * 0.55 &&
      c1.isBear &&
      c1.open >= c2.close - tol * 0.5 &&
      c1.close < c2.midBody &&
      c1.close > c2.open
    ) {
      add('dark_cloud_cover', 'Dark Cloud Cover', 'Litupan Awan Gelap', '2-candle', 'SELL', 75);
    }

    // Tweezer Bottom & Tweezer Top
    if (
      trendBefore2 === 'DOWN' &&
      c2.isBear &&
      c1.isBull &&
      Math.abs(c1.low - c2.low) <= tol &&
      c1.range >= avgRange * 0.4
    ) {
      add('tweezer_bottom', 'Tweezer Bottom', 'Penyepit Bawah (Tweezer Bottom)', '2-candle', 'BUY', 74);
    }
    if (
      trendBefore2 === 'UP' &&
      c2.isBull &&
      c1.isBear &&
      Math.abs(c1.high - c2.high) <= tol &&
      c1.range >= avgRange * 0.4
    ) {
      add('tweezer_top', 'Tweezer Top', 'Penyepit Atas (Tweezer Top)', '2-candle', 'SELL', 74);
    }

    // Bullish & Bearish Harami
    if (
      trendBefore2 === 'DOWN' &&
      c2.isBear &&
      c2.body >= avgRange * 0.6 &&
      c1.isBull &&
      c1.body < c2.body * 0.6 &&
      c1.bodyTop <= c2.bodyTop &&
      c1.bodyBottom >= c2.bodyBottom
    ) {
      add('harami_bull', 'Bullish Harami', 'Harami Bullish', '2-candle', 'BUY', 72);
    }
    if (
      trendBefore2 === 'UP' &&
      c2.isBull &&
      c2.body >= avgRange * 0.6 &&
      c1.isBear &&
      c1.body < c2.body * 0.6 &&
      c1.bodyTop <= c2.bodyTop &&
      c1.bodyBottom >= c2.bodyBottom
    ) {
      add('harami_bear', 'Bearish Harami', 'Harami Bearish', '2-candle', 'SELL', 72);
    }

    // Matching Low & Matching High
    if (
      trendBefore2 === 'DOWN' &&
      c2.isBear &&
      c1.isBear &&
      c2.body >= avgRange * 0.4 &&
      Math.abs(c1.close - c2.close) <= tol
    ) {
      add('matching_low', 'Matching Low', 'Matching Low (Sokongan Sama)', '2-candle', 'BUY', 70);
    }
    if (
      trendBefore2 === 'UP' &&
      c2.isBull &&
      c1.isBull &&
      c2.body >= avgRange * 0.4 &&
      Math.abs(c1.close - c2.close) <= tol
    ) {
      add('matching_high', 'Matching High', 'Matching High (Rintangan Sama)', '2-candle', 'SELL', 70);
    }

    // Meeting Lines
    if (
      trendBefore2 === 'DOWN' &&
      c2.isBear &&
      c1.isBull &&
      c2.body >= avgRange * 0.5 &&
      c1.body >= avgRange * 0.5 &&
      Math.abs(c1.close - c2.close) <= tol
    ) {
      add('meeting_line_bull', 'Bullish Meeting Line', 'Garisan Temu Bullish', '2-candle', 'BUY', 71);
    }
    if (
      trendBefore2 === 'UP' &&
      c2.isBull &&
      c1.isBear &&
      c2.body >= avgRange * 0.5 &&
      c1.body >= avgRange * 0.5 &&
      Math.abs(c1.close - c2.close) <= tol
    ) {
      add('meeting_line_bear', 'Bearish Meeting Line', 'Garisan Temu Bearish', '2-candle', 'SELL', 71);
    }

    // Separating Lines (Trend continuation where opposite candle is followed by same-open continuation)
    if (
      trendBefore2 === 'UP' &&
      c2.isBear &&
      c1.isBull &&
      c1.body >= avgRange * 0.55 &&
      Math.abs(c1.open - c2.open) <= tol
    ) {
      add('separating_lines_bull', 'Bullish Separating Lines', 'Garisan Pemisah Bullish', '2-candle', 'BUY', 70);
    }
    if (
      trendBefore2 === 'DOWN' &&
      c2.isBull &&
      c1.isBear &&
      c1.body >= avgRange * 0.55 &&
      Math.abs(c1.open - c2.open) <= tol
    ) {
      add('separating_lines_bear', 'Bearish Separating Lines', 'Garisan Pemisah Bearish', '2-candle', 'SELL', 70);
    }
  }

  // =========================================================================
  // 4. 1-CANDLE PATTERNS (Single OHLC Geometry + Preceding Trend)
  // =========================================================================
  const wickTol = Math.max(c1.range * 0.06, avgRange * 0.04);

  // Doji variants (Indecision = NEUTRAL, Dragonfly/Gravestone at trend extreme = BUY/SELL)
  if (c1.isDoji && c1.range >= avgRange * 0.15) {
    if (c1.upperWick <= wickTol && c1.lowerWick >= c1.range * 0.65) {
      add(
        'doji_dragonfly',
        'Dragonfly Doji',
        'Doji Pepatung',
        '1-candle',
        trendBefore1 === 'DOWN' ? 'BUY' : 'NEUTRAL',
        trendBefore1 === 'DOWN' ? 66 : 55
      );
    } else if (c1.lowerWick <= wickTol && c1.upperWick >= c1.range * 0.65) {
      add(
        'doji_gravestone',
        'Gravestone Doji',
        'Doji Batu Nisan',
        '1-candle',
        trendBefore1 === 'UP' ? 'SELL' : 'NEUTRAL',
        trendBefore1 === 'UP' ? 66 : 55
      );
    } else if (c1.range >= avgRange * 1.15 && c1.upperWick > c1.range * 0.3 && c1.lowerWick > c1.range * 0.3) {
      add('doji_long_legged', 'Long-Legged Doji', 'Doji Kaki Panjang', '1-candle', 'NEUTRAL', 54);
    } else if (c1.lowerWick >= c1.upperWick * 1.8 && c1.upperWick > wickTol) {
      add('doji_cross', 'Cross Doji', 'Doji Palang', '1-candle', 'NEUTRAL', 52);
    } else if (c1.upperWick >= c1.lowerWick * 1.8 && c1.lowerWick > wickTol) {
      add('doji_inverted_cross', 'Inverted Cross Doji', 'Doji Palang Terbalik', '1-candle', 'NEUTRAL', 52);
    } else {
      add('doji_standard', 'Standard Doji', 'Doji Standard', '1-candle', 'NEUTRAL', 50);
    }
  }

  // Hammer / Hanging Man (long lower wick >= 2 * body, tiny upper wick)
  const isLowerPin =
    !c1.isDoji &&
    c1.body > 0 &&
    c1.lowerWick >= c1.body * 2.0 &&
    c1.upperWick <= Math.max(c1.body * 0.45, wickTol) &&
    c1.range >= avgRange * 0.45;
  if (isLowerPin) {
    if (trendBefore1 === 'DOWN') {
      add('hammer', 'Hammer', 'Tukul (Hammer)', '1-candle', 'BUY', 67);
    } else if (trendBefore1 === 'UP') {
      add('hanging_man', 'Hanging Man', 'Orang Gantung (Hanging Man)', '1-candle', 'SELL', 65);
    }
  }

  // Inverted Hammer / Shooting Star (long upper wick >= 2 * body, tiny lower wick)
  const isUpperPin =
    !c1.isDoji &&
    c1.body > 0 &&
    c1.upperWick >= c1.body * 2.0 &&
    c1.lowerWick <= Math.max(c1.body * 0.45, wickTol) &&
    c1.range >= avgRange * 0.45;
  if (isUpperPin) {
    if (trendBefore1 === 'UP') {
      add('shooting_star', 'Shooting Star', 'Bintang Jatuh (Shooting Star)', '1-candle', 'SELL', 67);
    } else if (trendBefore1 === 'DOWN') {
      add('inverted_hammer', 'Inverted Hammer', 'Tukul Terbalik', '1-candle', 'BUY', 65);
    }
  }

  // Marubozu (Full / Opening / Closing) & Belt Hold
  if (!c1.isDoji && c1.body >= avgRange * 0.85 && c1.range > 0) {
    const bodyRatio = c1.body / c1.range;
    if (c1.isBull) {
      if (c1.upperWick <= wickTol && c1.lowerWick <= wickTol) {
        add('marubozu_bull_full', 'Full Bullish Marubozu', 'Marubozu Hijau Penuh', '1-candle', 'BUY', 64);
      } else if (c1.lowerWick <= wickTol && bodyRatio >= 0.78) {
        if (trendBefore1 === 'DOWN') {
          add('belt_hold_bull', 'Bullish Belt Hold', 'Belt Hold Bullish', '1-candle', 'BUY', 63);
        } else {
          add('marubozu_bull_open', 'Opening Bullish Marubozu', 'Marubozu Buka Hijau', '1-candle', 'BUY', 61);
        }
      } else if (c1.upperWick <= wickTol && bodyRatio >= 0.78) {
        add('marubozu_bull_close', 'Closing Bullish Marubozu', 'Marubozu Tutup Hijau', '1-candle', 'BUY', 61);
      } else if (c1.body >= avgRange * 1.15 && bodyRatio >= 0.65) {
        add('long_green', 'Long Green Candle', 'Lilin Hijau Panjang', '1-candle', 'BUY', 58);
      }
    } else if (c1.isBear) {
      if (c1.upperWick <= wickTol && c1.lowerWick <= wickTol) {
        add('marubozu_bear_full', 'Full Bearish Marubozu', 'Marubozu Merah Penuh', '1-candle', 'SELL', 64);
      } else if (c1.upperWick <= wickTol && bodyRatio >= 0.78) {
        if (trendBefore1 === 'UP') {
          add('belt_hold_bear', 'Bearish Belt Hold', 'Belt Hold Bearish', '1-candle', 'SELL', 63);
        } else {
          add('marubozu_bear_open', 'Opening Bearish Marubozu', 'Marubozu Buka Merah', '1-candle', 'SELL', 61);
        }
      } else if (c1.lowerWick <= wickTol && bodyRatio >= 0.78) {
        add('marubozu_bear_close', 'Closing Bearish Marubozu', 'Marubozu Tutup Merah', '1-candle', 'SELL', 61);
      } else if (c1.body >= avgRange * 1.15 && bodyRatio >= 0.65) {
        add('long_red', 'Long Red Candle', 'Lilin Merah Panjang', '1-candle', 'SELL', 58);
      }
    }
  }

  // Spinning Top (Indecision -> NEUTRAL)
  if (
    !c1.isDoji &&
    c1.range >= avgRange * 0.3 &&
    c1.body <= c1.range * 0.32 &&
    c1.upperWick >= c1.body * 0.8 &&
    c1.lowerWick >= c1.body * 0.8
  ) {
    add('spinning_top', 'Spinning Top', 'Gasing (Spinning Top)', '1-candle', 'NEUTRAL', 45);
  }

  // Short Green / Short Red fallback if tiny body & low momentum (Indecision -> NEUTRAL)
  if (!c1.isDoji && c1.body < avgRange * 0.28 && c1.range < avgRange * 0.55) {
    if (c1.isBull) {
      add('short_green', 'Short Green Candle', 'Lilin Hijau Pendek', '1-candle', 'NEUTRAL', 40);
    } else if (c1.isBear) {
      add('short_red', 'Short Red Candle', 'Lilin Merah Pendek', '1-candle', 'NEUTRAL', 40);
    }
  }

  if (candidates.length === 0) {
    return {
      patternName: null,
      vote: 'NEUTRAL',
      patternId: null,
      group: null,
      reasonMs: 'Tiada paten lilin klasik ketara pada lilin tutup terkini',
      reasonEn: 'No decisive classic candlestick pattern on latest closed bars',
    };
  }

  candidates.sort((a, b) => b.priority - a.priority);
  const best = candidates[0];

  return {
    patternName: best.name,
    vote: best.vote,
    patternId: best.id,
    group: best.group,
    reasonMs: `Paten Lilin (${best.group}): ${best.nameMs} → ${best.vote}`,
    reasonEn: `Candlestick (${best.group}): ${best.name} → ${best.vote}`,
  };
}
