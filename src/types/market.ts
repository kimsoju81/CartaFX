export type Language = 'ms' | 'en';

export type Timeframe = '1m' | '5m' | '15m' | '30m' | '1H' | '4H' | '1D' | '1W';

export type PairGroup = 'major' | 'cross' | 'commodity_crypto';

export type WatchlistSymbolId =
  // Major Pairs (7)
  | 'EURUSD'
  | 'GBPUSD'
  | 'USDJPY'
  | 'AUDUSD'
  | 'NZDUSD'
  | 'USDCAD'
  | 'USDCHF'
  // Cross / Minor Pairs (12)
  | 'EURAUD'
  | 'EURCAD'
  | 'EURCHF'
  | 'EURGBP'
  | 'EURJPY'
  | 'GBPJPY'
  | 'GBPCHF'
  | 'AUDJPY'
  | 'AUDNZD'
  | 'CADJPY'
  | 'CHFJPY'
  | 'NZDJPY'
  // Commodities & Crypto (2)
  | 'XAUUSD'
  | 'BTCUSDT';

export interface WatchlistItemMeta {
  id: WatchlistSymbolId;
  displaySymbol: string;
  base: string;
  quote: string;
  decimals: number;
  pipSize: number;
  category: 'FX' | 'Metal' | 'Crypto';
  group: PairGroup;
}

export interface Candle {
  time: number; // Unix seconds UTC
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketQuote {
  symbol: WatchlistSymbolId;
  price: number | null;
  bid: number | null;
  ask: number | null;
  changePct: number | null;
  source: string;
  isLiveStream: boolean;
  updatedAt?: number;
}

export type ConnectionState = 'LIVE' | 'CONNECTING' | 'API_KEY_REQUIRED' | 'DISCONNECTED';

export type MarketFeedProvider = 'auto' | 'public' | 'twelvedata' | 'polygon' | 'finnhub';
export type CalendarFeedProvider = 'public' | 'finnhub' | 'custom';

export interface ApiConfig {
  marketProvider: MarketFeedProvider;
  twelvedataKey: string;
  polygonKey: string;
  calendarProvider: CalendarFeedProvider;
  finnhubKey: string;
  customCalendarUrl: string;
  customCalendarKey: string;
  preNewsLeadMinutes: number;
}

export type CalendarImpact = 'High' | 'Medium' | 'Low' | 'Holiday';

export interface CalendarEvent {
  id: string;
  time: number; // Unix ms UTC
  currency: string;
  impact: CalendarImpact;
  event: string;
  actual: string;
  forecast: string;
  previous: string;
}

export type CalendarDateFilter = 'today' | 'tomorrow' | 'week';
export type CalendarImpactFilter = 'ALL' | 'High' | 'Medium' | 'Low';

export type DrawingToolType =
  | 'select'
  | 'trendline'
  | 'ray'
  | 'hline'
  | 'vline'
  | 'fib'
  | 'rect'
  | 'long_rr'
  | 'short_rr';

export type LineStyleType = 'solid' | 'dashed' | 'dotted';

export interface ChartPoint {
  time: number; // Unix seconds (or projected timestamp)
  price: number;
}

export interface DrawingObject {
  id: string;
  type: Exclude<DrawingToolType, 'select'>;
  points: ChartPoint[]; // 1 point for hline/vline; 2 points for trendline/ray/fib/rect; 3 points [entry, sl, tp] for long_rr/short_rr
  color: string;
  lineWidth: number;
  lineStyle: LineStyleType;
  locked: boolean;
  fillOpacity?: number;
}

export type PriceSource = 'close' | 'open' | 'high' | 'low' | 'hl2' | 'hlc3' | 'ohlc4';

export interface CoreIndicatorSettings {
  ma: {
    enabled: boolean;
    type: 'SMA' | 'EMA' | 'LWMA';
    period: number;
    source: PriceSource;
    color: string;
    lineWidth: number;
  };
  bb: {
    enabled: boolean;
    period: number;
    stdDev: number;
    source: PriceSource;
    upperColor: string;
    middleColor: string;
    lowerColor: string;
  };
  ichimoku: {
    enabled: boolean;
    tenkanPeriod: number;
    kijunPeriod: number;
    senkouBPeriod: number;
    displacement: number;
    tenkanColor: string;
    kijunColor: string;
    senkouAColor: string;
    senkouBColor: string;
    chikouColor: string;
  };
  rsi: {
    enabled: boolean;
    period: number;
    source: PriceSource;
    overbought: number;
    oversold: number;
    color: string;
  };
  macd: {
    enabled: boolean;
    fastPeriod: number;
    slowPeriod: number;
    signalPeriod: number;
    source: PriceSource;
    macdColor: string;
    signalColor: string;
    histUpColor: string;
    histDownColor: string;
  };
  stoch: {
    enabled: boolean;
    kPeriod: number;
    kSmooth: number;
    dPeriod: number;
    method: 'SMA' | 'EMA';
    overbought: number;
    oversold: number;
    kColor: string;
    dColor: string;
  };
  atr: {
    enabled: boolean;
    period: number;
    color: string;
  };
  alligator: {
    enabled: boolean;
    jawsPeriod: number;
    lipsPeriod: number;
    teethPeriod: number;
    shift: number;
    method: 'EMA' | 'SMA' | 'LWMA';
    source: PriceSource;
    showSignals: boolean;
    jawsColor: string;
    lipsColor: string;
    teethColor: string;
  };
  autoFib: {
    enabled: boolean;
    lookbackDays: number;
    orientation: 'low_to_high' | 'high_to_low';
    showExtensions: boolean;
    lineColor: string;
    pivotColor: string;
  };
  andrewsPitchfork: {
    enabled: boolean;
    lookbackValue: number;
    lookbackUnit: 'days' | 'bars';
    showChannel: boolean;
    medianColor: string;
    upperColor: string;
    lowerColor: string;
  };
  gapTrading: {
    enabled: boolean;
    minGapPips: number;
    slDivisor: 2 | 3;
    buyColor: string;
    sellColor: string;
  };
  sundayBar: {
    enabled: boolean;
    minRangePips: number;
    entryOffsetPips: number;
    tpPips: number;
    buyColor: string;
    sellColor: string;
  };
  pivotH1: {
    enabled: boolean;
    pivotColor: string;
    resColor: string;
    supColor: string;
  };
  tripleBreakout: {
    enabled: boolean;
    aboColor: string;
    lboColor: string;
    usboColor: string;
    patternColor: string;
  };
  asianBreakout: {
    enabled: boolean;
    minRangePips: number;
    boxColor: string;
    buyColor: string;
    sellColor: string;
  };
  londonBreakout: {
    enabled: boolean;
    minRangePips: number;
    boxColor: string;
    buyColor: string;
    sellColor: string;
  };
  usBreakout: {
    enabled: boolean;
    minRangePips: number;
    slLevel: '0' | '50';
    boxColor: string;
    buyColor: string;
    sellColor: string;
  };
  senandungSemalam: {
    enabled: boolean;
    tpPips: number;
    buyColor: string;
    sellColor: string;
  };
  kaedah150: {
    enabled: boolean;
    minRangePips: number;
    tpPips: number;
    buyColor: string;
    sellColor: string;
  };
  subuhIsnin: {
    enabled: boolean;
    minRangePips: number;
    offsetPips: number;
    tpPips: number;
    buyColor: string;
    sellColor: string;
  };
  sehariSemalam: {
    enabled: boolean;
    minRangePips: number;
    tpPips: number;
    buyColor: string;
    sellColor: string;
  };
  caReS: {
    enabled: boolean;
    swingLookback: number;
    wickBodyRatio: number;
    tpMinPips: number;
    tpMaxPips: number;
    buyColor: string;
    sellColor: string;
  };
  kaedah00ke12: {
    enabled: boolean;
    tpPips: number;
    slPips: number;
    boxColor: string;
    buyColor: string;
    sellColor: string;
  };
  kaedah00ke08: {
    enabled: boolean;
    offsetPips: number;
    tpPips: number;
    buyColor: string;
    sellColor: string;
  };
  separuhSemalam: {
    enabled: boolean;
    offsetPips: number;
    tpPips: number;
    slMode: 'median' | '20p';
    medianColor: string;
    buyColor: string;
    sellColor: string;
  };
  lilinJepun4: {
    enabled: boolean;
    tpPips: number;
    boxColor: string;
    buyColor: string;
    sellColor: string;
  };
  lilinBritish4: {
    enabled: boolean;
    tpPips: number;
    boxColor: string;
    buyColor: string;
    sellColor: string;
  };
  lilinAmerika3: {
    enabled: boolean;
    tpPips: number;
    boxColor: string;
    buyColor: string;
    sellColor: string;
  };
  kaedahMalas: {
    enabled: boolean;
    offsetPips: number;
    tpPips: number;
    nfpEnabled: boolean;
    markerColor: string;
    buyColor: string;
    sellColor: string;
  };
  xlitangMalas: {
    enabled: boolean;
    minBodyPips: number;
    slPips: number;
    tpPips: number;
    buyColor: string;
    sellColor: string;
  };
  rugi1000: {
    enabled: boolean;
    direction: 'BUY' | 'SELL';
    tpMinPips: number;
    tpMaxPips: number;
    slPips: number;
    buyColor: string;
    sellColor: string;
  };
  licik15: {
    enabled: boolean;
    tpPips: number;
    highlightSessions: boolean;
    buyColor: string;
    sellColor: string;
  };
}

export type CoreSignalId =
  | 'ma'
  | 'rsi'
  | 'macd'
  | 'bb'
  | 'stoch'
  | 'atr'
  | 'ichimoku'
  | 'alligator'
  | 'autoFib'
  | 'andrewsPitchfork'
  | 'chartPatterns'
  | 'candlestickPatterns';

export type ScbSignalId =
  | 'gapTrading'
  | 'sundayBar'
  | 'pivotH1'
  | 'tripleBreakout'
  | 'asianBreakout'
  | 'londonBreakout'
  | 'usBreakout'
  | 'senandungSemalam'
  | 'kaedah150'
  | 'subuhIsnin'
  | 'sehariSemalam'
  | 'caReS'
  | 'kaedah00ke12'
  | 'kaedah00ke08'
  | 'separuhSemalam'
  | 'lilinJepun4'
  | 'lilinBritish4'
  | 'lilinAmerika3'
  | 'kaedahMalas'
  | 'xlitangMalas'
  | 'rugi1000'
  | 'licik15';

export interface SignalSelectionConfig {
  core: CoreSignalId[];
  scb: ScbSignalId[];
}

export type SignalVoteDirection = 'BUY' | 'SELL' | 'NEUTRAL';

export type SignalTradingMode = 'scalper' | 'risky' | 'intraday';

export interface IndicatorSignalVote {
  id: CoreSignalId | ScbSignalId;
  group: 'core' | 'scb';
  nameMs: string;
  nameEn: string;
  recommendedTf: string;
  vote: SignalVoteDirection;
  reasonMs: string;
  reasonEn: string;
  tpPips?: number;
  slPips?: number;
}

export interface NewsGuardStatus {
  active: boolean;
  cautiousMode: boolean;
  phase: 'PRE_NEWS' | 'POST_NEWS' | null;
  event: CalendarEvent | null;
  countdownLabel: string;
  diffMs: number;
  cappedTpMaxPips: number;
}

export interface ConfluenceSignalResult {
  isValidSelection: boolean;
  validationErrorMs: string | null;
  validationErrorEn: string | null;
  direction: SignalVoteDirection;
  agreeCount: number;
  totalSelected: number;
  buyCount: number;
  sellCount: number;
  coreBuyCount: number;
  coreSellCount: number;
  neutralCount: number;
  currentPrice: number | null;
  entryPrice: number | null;
  spreadPips: number;
  tpPips: number | null;
  slPips: number | null;
  tpPrice: number | null;
  slPrice: number | null;
  rawTpPips: number | null;
  atrPips: number | null;
  votes: IndicatorSignalVote[];
  newsGuard: NewsGuardStatus;
  requiredAgreeCount: number;
  opposingCount: number;
  rrRatio: number | null;
  filterReasonCode: 'LOW_RR' | 'LOW_CONFLUENCE' | 'OPPOSING_VOTE' | null;
  filterReasonMs: string | null;
  filterReasonEn: string | null;
}

export type SignalLifecycleStatus = 'IDLE' | 'ACTIVE' | 'EXPIRED' | 'INVALIDATED';

export type SignalInvalidationCode =
  | 'EXPIRED'
  | 'TP_HIT'
  | 'SL_BREACH'
  | 'CONFLUENCE_DROP'
  | 'ABNORMAL_SPIKE'
  | 'MIN_5_PROFIT'
  | 'MIN_5_LOSS';

export interface TrackedSignalState {
  signalId: string | null;
  status: SignalLifecycleStatus;
  direction: 'BUY' | 'SELL' | null;
  entryDirection?: 'BUY' | 'SELL' | null;
  entryPrice: number | null;
  tpPrice: number | null;
  slPrice: number | null;
  tpPips: number | null;
  slPips: number | null;
  signalTimestamp: number | null;
  expiresAt: number | null;
  durationMs: number;
  candleTime: number | null;
  isLateChasing: boolean;
  progressToTpPct: number;
  invalidationCode: SignalInvalidationCode | null;
  invalidationReasonMs: string | null;
  invalidationReasonEn: string | null;
  closedOutcome?: 'PROFIT' | 'LOSS' | 'NEUTRAL' | null;
  closedPrice?: number | null;
  closedPips?: number | null;
  closedReasonTagMs?: string | null;
  closedReasonTagEn?: string | null;
  closedAt?: number | null;
  hasRecordedOutcome: boolean;
  updatedAt: number;
}

export type SignalOutcomeResult = 'PROFIT' | 'LOSS';

export interface SignalOutcomeRecord {
  id: string;
  pair: string;
  timeframe: string;
  direction: 'BUY' | 'SELL';
  entry: number;
  tp: number;
  sl: number;
  result: SignalOutcomeResult;
  reason?: string;
  timestamp: number;
}

export type SignalOutcomeHistoryByTf = Record<string, SignalOutcomeRecord[]>;

export interface BookChapter {
  id: string;
  chapterNumber: number;
  title: string;
  category: string;
  pageRef: string;
  content: string;
  keyRules: string[];
  formulas: string[];
  linkedIndicatorKey?: keyof CoreIndicatorSettings;
}

