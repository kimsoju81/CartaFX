import {
  ApiConfig,
  Candle,
  ConnectionState,
  MarketQuote,
  PairGroup,
  Timeframe,
  WatchlistItemMeta,
  WatchlistSymbolId,
} from '../../types/market';

export const PAIR_GROUP_ORDER: PairGroup[] = ['major', 'cross', 'commodity_crypto'];

export const WATCHLIST_ITEMS: WatchlistItemMeta[] = [
  // Major Pairs (7)
  { id: 'EURUSD', displaySymbol: 'EUR/USD', base: 'EUR', quote: 'USD', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'major' },
  { id: 'GBPUSD', displaySymbol: 'GBP/USD', base: 'GBP', quote: 'USD', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'major' },
  { id: 'USDJPY', displaySymbol: 'USD/JPY', base: 'USD', quote: 'JPY', decimals: 3, pipSize: 0.01, category: 'FX', group: 'major' },
  { id: 'AUDUSD', displaySymbol: 'AUD/USD', base: 'AUD', quote: 'USD', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'major' },
  { id: 'NZDUSD', displaySymbol: 'NZD/USD', base: 'NZD', quote: 'USD', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'major' },
  { id: 'USDCAD', displaySymbol: 'USD/CAD', base: 'USD', quote: 'CAD', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'major' },
  { id: 'USDCHF', displaySymbol: 'USD/CHF', base: 'USD', quote: 'CHF', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'major' },

  // Cross / Minor Pairs (12)
  { id: 'EURAUD', displaySymbol: 'EUR/AUD', base: 'EUR', quote: 'AUD', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'cross' },
  { id: 'EURCAD', displaySymbol: 'EUR/CAD', base: 'EUR', quote: 'CAD', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'cross' },
  { id: 'EURCHF', displaySymbol: 'EUR/CHF', base: 'EUR', quote: 'CHF', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'cross' },
  { id: 'EURGBP', displaySymbol: 'EUR/GBP', base: 'EUR', quote: 'GBP', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'cross' },
  { id: 'EURJPY', displaySymbol: 'EUR/JPY', base: 'EUR', quote: 'JPY', decimals: 3, pipSize: 0.01, category: 'FX', group: 'cross' },
  { id: 'GBPJPY', displaySymbol: 'GBP/JPY', base: 'GBP', quote: 'JPY', decimals: 3, pipSize: 0.01, category: 'FX', group: 'cross' },
  { id: 'GBPCHF', displaySymbol: 'GBP/CHF', base: 'GBP', quote: 'CHF', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'cross' },
  { id: 'AUDJPY', displaySymbol: 'AUD/JPY', base: 'AUD', quote: 'JPY', decimals: 3, pipSize: 0.01, category: 'FX', group: 'cross' },
  { id: 'AUDNZD', displaySymbol: 'AUD/NZD', base: 'AUD', quote: 'NZD', decimals: 5, pipSize: 0.0001, category: 'FX', group: 'cross' },
  { id: 'CADJPY', displaySymbol: 'CAD/JPY', base: 'CAD', quote: 'JPY', decimals: 3, pipSize: 0.01, category: 'FX', group: 'cross' },
  { id: 'CHFJPY', displaySymbol: 'CHF/JPY', base: 'CHF', quote: 'JPY', decimals: 3, pipSize: 0.01, category: 'FX', group: 'cross' },
  { id: 'NZDJPY', displaySymbol: 'NZD/JPY', base: 'NZD', quote: 'JPY', decimals: 3, pipSize: 0.01, category: 'FX', group: 'cross' },

  // Commodities & Crypto (2)
  { id: 'XAUUSD', displaySymbol: 'XAU/USD', base: 'XAU', quote: 'USD', decimals: 2, pipSize: 0.1, category: 'Metal', group: 'commodity_crypto' },
  { id: 'BTCUSDT', displaySymbol: 'BTC/USDT', base: 'BTC', quote: 'USDT', decimals: 2, pipSize: 1, category: 'Crypto', group: 'commodity_crypto' },
];

export const TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '30m', '1H', '4H', '1D', '1W'];

export interface TimeframeOptionMeta {
  id: Timeframe;
  labelMs: string;
  labelEn: string;
}

export const TIMEFRAME_OPTIONS: TimeframeOptionMeta[] = [
  { id: '1m', labelMs: '1 Minit', labelEn: '1 Minute' },
  { id: '5m', labelMs: '5 Minit', labelEn: '5 Minutes' },
  { id: '15m', labelMs: '15 Minit', labelEn: '15 Minutes' },
  { id: '30m', labelMs: '30 Minit', labelEn: '30 Minutes' },
  { id: '1H', labelMs: '1 Jam', labelEn: '1 Hour' },
  { id: '4H', labelMs: '4 Jam', labelEn: '4 Hours' },
  { id: '1D', labelMs: '1 Hari', labelEn: '1 Day' },
  { id: '1W', labelMs: '1 Minggu', labelEn: '1 Week' },
];

export function getSymbolMeta(symbol: WatchlistSymbolId): WatchlistItemMeta {
  return WATCHLIST_ITEMS.find((s) => s.id === symbol) || WATCHLIST_ITEMS[0];
}

export function timeframeToSeconds(tf: Timeframe): number {
  switch (tf) {
    case '1m':
      return 60;
    case '5m':
      return 300;
    case '15m':
      return 900;
    case '30m':
      return 1800;
    case '1H':
      return 3600;
    case '4H':
      return 14400;
    case '1D':
      return 86400;
    case '1W':
      return 604800;
  }
}

function intervalToBinanceStream(tf: Timeframe): string {
  switch (tf) {
    case '1m':
      return '1m';
    case '5m':
      return '5m';
    case '15m':
      return '15m';
    case '30m':
      return '30m';
    case '1H':
      return '1h';
    case '4H':
      return '4h';
    case '1D':
      return '1d';
    case '1W':
      return '1w';
  }
}

export interface ServerEnvStatus {
  envKeys: {
    twelvedata: boolean;
    polygon: boolean;
    finnhub: boolean;
    customCalendar: boolean;
    customCalendarKey?: boolean;
  };
}

export async function fetchServerStatus(): Promise<ServerEnvStatus> {
  const res = await fetch('/api/market/status');
  if (!res.ok) {
    return {
      envKeys: {
        twelvedata: false,
        polygon: false,
        finnhub: false,
        customCalendar: false,
        customCalendarKey: false,
      },
    };
  }
  return res.json();
}

export async function fetchWatchlistSnapshot(): Promise<Record<string, MarketQuote>> {
  const res = await fetch('/api/market/watchlist');
  if (!res.ok) {
    throw new Error(`Watchlist HTTP ${res.status}`);
  }
  const data = (await res.json()) as { quotes: Record<string, MarketQuote> };
  return data.quotes || {};
}

export interface HistoricalKlinesResult {
  candles: Candle[];
  provider: string;
  streamSymbol: string;
  isProxy: boolean;
  errorCode?: 'API_KEY_REQUIRED' | 'UPSTREAM_ERROR';
  errorMessage?: string;
}

export async function fetchHistoricalKlines(
  symbol: WatchlistSymbolId,
  interval: Timeframe,
  apiConfig: ApiConfig,
  limit = 300
): Promise<HistoricalKlinesResult> {
  const headers: Record<string, string> = {};
  if (apiConfig.twelvedataKey.trim()) {
    headers['x-twelvedata-key'] = apiConfig.twelvedataKey.trim();
  }
  if (apiConfig.polygonKey.trim()) {
    headers['x-polygon-key'] = apiConfig.polygonKey.trim();
  }
  if (apiConfig.finnhubKey.trim()) {
    headers['x-finnhub-key'] = apiConfig.finnhubKey.trim();
  }

  const url = `/api/market/klines?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(
    interval
  )}&provider=${encodeURIComponent(apiConfig.marketProvider)}&limit=${limit}`;

  const res = await fetch(url, { headers });
  const data = await res.json();

  if (!res.ok) {
    return {
      candles: [],
      provider: data.provider || apiConfig.marketProvider,
      streamSymbol: '',
      isProxy: false,
      errorCode: data.code === 'API_KEY_REQUIRED' ? 'API_KEY_REQUIRED' : 'UPSTREAM_ERROR',
      errorMessage: data.message || `HTTP ${res.status}`,
    };
  }

  return {
    candles: Array.isArray(data.candles) ? data.candles : [],
    provider: data.provider || 'public',
    streamSymbol: data.streamSymbol || symbol,
    isProxy: Boolean(data.isProxy),
  };
}

export interface LiveStreamCallbacks {
  onStatusChange: (status: ConnectionState) => void;
  onCandleUpdate: (candle: Candle) => void;
  onQuoteTick: (tick: { symbol: WatchlistSymbolId; price: number; bid?: number; ask?: number }) => void;
}

export function subscribeLiveMarketStream(
  symbol: WatchlistSymbolId,
  interval: Timeframe,
  provider: string,
  streamSymbol: string,
  apiConfig: ApiConfig,
  lastCandle: Candle | undefined,
  callbacks: LiveStreamCallbacks
): () => void {
  let disposed = false;
  let ws: WebSocket | null = null;
  let pollTimer: ReturnType<typeof setInterval> | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let currentCandle = lastCandle ? { ...lastCandle } : undefined;

  // 1. Public Spot & FX-Proxy WebSocket (Binance public WS)
  if (provider === 'public' && streamSymbol) {
    const lowerSym = streamSymbol.toLowerCase();
    const bTf = intervalToBinanceStream(interval);
    const endpoints = [
      `wss://data-stream.binance.vision/stream?streams=${lowerSym}@kline_${bTf}/${lowerSym}@bookTicker`,
      `wss://stream.binance.com:9443/stream?streams=${lowerSym}@kline_${bTf}/${lowerSym}@bookTicker`,
    ];
    let endpointIdx = 0;

    const connectWs = () => {
      if (disposed) return;
      callbacks.onStatusChange('CONNECTING');
      const url = endpoints[endpointIdx % endpoints.length];
      ws = new WebSocket(url);

      ws.onopen = () => {
        if (!disposed) callbacks.onStatusChange('LIVE');
      };

      ws.onmessage = (evt) => {
        if (disposed) return;
        try {
          const msg = JSON.parse(evt.data);
          const streamName: string = msg.stream || '';
          const payload = msg.data;
          if (!payload) return;

          if (streamName.includes('@kline_') && payload.k) {
            const k = payload.k;
            const candle: Candle = {
              time: Math.floor(Number(k.t) / 1000),
              open: Number(k.o),
              high: Number(k.h),
              low: Number(k.l),
              close: Number(k.c),
              volume: Number(k.v),
            };
            currentCandle = candle;
            callbacks.onCandleUpdate(candle);
          } else if (streamName.includes('@bookTicker') && payload.b && payload.a) {
            const bid = Number(payload.b);
            const ask = Number(payload.a);
            const mid = (bid + ask) / 2;
            callbacks.onQuoteTick({ symbol, price: mid, bid, ask });
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        if (disposed) return;
        ws?.close();
      };

      ws.onclose = () => {
        if (disposed) return;
        callbacks.onStatusChange('DISCONNECTED');
        endpointIdx += 1;
        reconnectTimer = setTimeout(connectWs, 3500);
      };
    };

    connectWs();

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }

  // 2. Twelve Data WebSocket (when user configures key in Settings)
  if (provider === 'twelvedata' && apiConfig.twelvedataKey.trim()) {
    const tfSec = timeframeToSeconds(interval);
    const key = apiConfig.twelvedataKey.trim();

    const connectTd = () => {
      if (disposed) return;
      callbacks.onStatusChange('CONNECTING');
      ws = new WebSocket(`wss://ws.twelvedata.com/v1/quotes/price?apikey=${encodeURIComponent(key)}`);

      ws.onopen = () => {
        if (disposed) return;
        ws?.send(
          JSON.stringify({
            action: 'subscribe',
            params: { symbols: streamSymbol },
          })
        );
        callbacks.onStatusChange('LIVE');
      };

      ws.onmessage = (evt) => {
        if (disposed) return;
        try {
          const msg = JSON.parse(evt.data);
          if (msg.event === 'price' && typeof msg.price === 'number') {
            const price = Number(msg.price);
            const ts = Number(msg.timestamp || Math.floor(Date.now() / 1000));
            const bucket = Math.floor(ts / tfSec) * tfSec;

            if (!currentCandle || currentCandle.time < bucket) {
              currentCandle = {
                time: bucket,
                open: price,
                high: price,
                low: price,
                close: price,
                volume: Number(msg.day_volume || 0),
              };
            } else {
              currentCandle = {
                ...currentCandle,
                high: Math.max(currentCandle.high, price),
                low: Math.min(currentCandle.low, price),
                close: price,
              };
            }
            callbacks.onCandleUpdate(currentCandle);
            callbacks.onQuoteTick({ symbol, price, bid: price, ask: price });
          }
        } catch {
          // Ignore malformed message
        }
      };

      ws.onerror = () => {
        if (!disposed) ws?.close();
      };

      ws.onclose = () => {
        if (disposed) return;
        callbacks.onStatusChange('DISCONNECTED');
        reconnectTimer = setTimeout(connectTd, 5000);
      };
    };

    connectTd();

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }

  // 3. Keyless Public FX (Yahoo FX) & Server-key Twelve Data / Polygon / Finnhub live refresh loop
  if (
    provider === 'yahoo_fx' ||
    provider === 'twelvedata' ||
    provider === 'polygon' ||
    provider === 'finnhub'
  ) {
    callbacks.onStatusChange('LIVE');
    pollTimer = setInterval(async () => {
      if (disposed) return;
      try {
        const latest = await fetchHistoricalKlines(symbol, interval, apiConfig, 5);
        if (!disposed && latest.candles.length > 0) {
          const last = latest.candles[latest.candles.length - 1];
          callbacks.onCandleUpdate(last);
          callbacks.onQuoteTick({ symbol, price: last.close, bid: last.close, ask: last.close });
          callbacks.onStatusChange('LIVE');
        }
      } catch {
        if (!disposed) callbacks.onStatusChange('DISCONNECTED');
      }
    }, 10000);

    return () => {
      disposed = true;
      if (pollTimer) clearInterval(pollTimer);
    };
  }

  callbacks.onStatusChange('DISCONNECTED');
  return () => {
    disposed = true;
  };
}

/**
 * Live WebSocket stream for Watchlist tickers (BTCUSDT, EURUSDT -> EURUSD, PAXGUSDT -> XAUUSD)
 */
export function subscribeWatchlistStream(
  onTick: (symbol: WatchlistSymbolId, data: { price: number; changePct?: number }) => void
): () => void {
  let disposed = false;
  let ws: WebSocket | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  const connect = () => {
    if (disposed) return;
    ws = new WebSocket(
      'wss://data-stream.binance.vision/stream?streams=btcusdt@miniTicker/eurusdt@miniTicker/paxgusdt@miniTicker'
    );

    ws.onmessage = (evt) => {
      if (disposed) return;
      try {
        const msg = JSON.parse(evt.data);
        const d = msg.data;
        if (!d || !d.s || !d.c) return;
        const close = Number(d.c);
        const open = Number(d.o);
        const changePct = open > 0 ? ((close - open) / open) * 100 : undefined;

        if (d.s === 'BTCUSDT') onTick('BTCUSDT', { price: close, changePct });
        else if (d.s === 'EURUSDT') onTick('EURUSD', { price: close, changePct });
        else if (d.s === 'PAXGUSDT') onTick('XAUUSD', { price: close, changePct });
      } catch {
        // Ignore parse error
      }
    };

    ws.onclose = () => {
      if (disposed) return;
      reconnectTimer = setTimeout(connect, 5000);
    };
  };

  connect();

  return () => {
    disposed = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (ws) ws.close();
  };
}
