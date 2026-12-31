import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

export interface NormalizedCandle {
  time: number; // Unix seconds UTC
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CalendarEventRaw {
  id: string;
  time: number; // Unix ms UTC
  currency: string;
  impact: 'High' | 'Medium' | 'Low' | 'Holiday';
  event: string;
  actual: string;
  forecast: string;
  previous: string;
}

// In-memory cache for public economic calendar feed (15 min TTL)
let calendarCache: {
  key: string;
  fetchedAt: number;
  events: CalendarEventRaw[];
} | null = null;

const BINANCE_ENDPOINTS = [
  'https://data-api.binance.vision',
  'https://api.binance.com',
];

const YAHOO_ENDPOINTS = [
  'https://query1.finance.yahoo.com',
  'https://query2.finance.yahoo.com',
];

const PUBLIC_BINANCE_MAP: Record<string, { binanceSymbol: string; isProxy: boolean }> = {
  BTCUSDT: { binanceSymbol: 'BTCUSDT', isProxy: false },
  XAUUSD: { binanceSymbol: 'PAXGUSDT', isProxy: true },
};

const PUBLIC_YAHOO_FX_MAP: Record<string, string> = {
  // Major Pairs (7)
  EURUSD: 'EURUSD=X',
  GBPUSD: 'GBPUSD=X',
  USDJPY: 'USDJPY=X',
  AUDUSD: 'AUDUSD=X',
  NZDUSD: 'NZDUSD=X',
  USDCAD: 'USDCAD=X',
  USDCHF: 'USDCHF=X',
  // Cross / Minor Pairs (12)
  EURAUD: 'EURAUD=X',
  EURCAD: 'EURCAD=X',
  EURCHF: 'EURCHF=X',
  EURGBP: 'EURGBP=X',
  EURJPY: 'EURJPY=X',
  GBPJPY: 'GBPJPY=X',
  GBPCHF: 'GBPCHF=X',
  AUDJPY: 'AUDJPY=X',
  AUDNZD: 'AUDNZD=X',
  CADJPY: 'CADJPY=X',
  CHFJPY: 'CHFJPY=X',
  NZDJPY: 'NZDJPY=X',
};

// In-memory cache for watchlist snapshot (10s TTL) to avoid upstream rate limits across 21 pairs
let watchlistCache: {
  fetchedAt: number;
  quotes: Record<
    string,
    {
      symbol: string;
      price: number | null;
      bid: number | null;
      ask: number | null;
      changePct: number | null;
      source: string;
      isLiveStream: boolean;
    }
  >;
} | null = null;

const INTERVAL_TO_BINANCE: Record<string, string> = {
  '1m': '1m',
  '5m': '5m',
  '15m': '15m',
  '30m': '30m',
  '1H': '1h',
  '4H': '4h',
  '1D': '1d',
  '1W': '1w',
};

const INTERVAL_TO_TWELVEDATA: Record<string, string> = {
  '1m': '1min',
  '5m': '5min',
  '15m': '15min',
  '30m': '30min',
  '1H': '1h',
  '4H': '4h',
  '1D': '1day',
  '1W': '1week',
};

const SYMBOL_TO_TWELVEDATA: Record<string, string> = {
  EURUSD: 'EUR/USD',
  GBPUSD: 'GBP/USD',
  USDJPY: 'USD/JPY',
  AUDUSD: 'AUD/USD',
  NZDUSD: 'NZD/USD',
  USDCAD: 'USD/CAD',
  USDCHF: 'USD/CHF',
  EURAUD: 'EUR/AUD',
  EURCAD: 'EUR/CAD',
  EURCHF: 'EUR/CHF',
  EURGBP: 'EUR/GBP',
  EURJPY: 'EUR/JPY',
  GBPJPY: 'GBP/JPY',
  GBPCHF: 'GBP/CHF',
  AUDJPY: 'AUD/JPY',
  AUDNZD: 'AUD/NZD',
  CADJPY: 'CAD/JPY',
  CHFJPY: 'CHF/JPY',
  NZDJPY: 'NZD/JPY',
  XAUUSD: 'XAU/USD',
  BTCUSDT: 'BTC/USD',
};

const SYMBOL_TO_POLYGON: Record<string, string> = {
  EURUSD: 'C:EURUSD',
  GBPUSD: 'C:GBPUSD',
  USDJPY: 'C:USDJPY',
  AUDUSD: 'C:AUDUSD',
  NZDUSD: 'C:NZDUSD',
  USDCAD: 'C:USDCAD',
  USDCHF: 'C:USDCHF',
  EURAUD: 'C:EURAUD',
  EURCAD: 'C:EURCAD',
  EURCHF: 'C:EURCHF',
  EURGBP: 'C:EURGBP',
  EURJPY: 'C:EURJPY',
  GBPJPY: 'C:GBPJPY',
  GBPCHF: 'C:GBPCHF',
  AUDJPY: 'C:AUDJPY',
  AUDNZD: 'C:AUDNZD',
  CADJPY: 'C:CADJPY',
  CHFJPY: 'C:CHFJPY',
  NZDJPY: 'C:NZDJPY',
  XAUUSD: 'C:XAUUSD',
  BTCUSDT: 'X:BTCUSD',
};

function intervalToPolygon(tf: string): { multiplier: number; timespan: string; lookbackDays: number } {
  switch (tf) {
    case '1m':
      return { multiplier: 1, timespan: 'minute', lookbackDays: 2 };
    case '5m':
      return { multiplier: 5, timespan: 'minute', lookbackDays: 5 };
    case '15m':
      return { multiplier: 15, timespan: 'minute', lookbackDays: 10 };
    case '30m':
      return { multiplier: 30, timespan: 'minute', lookbackDays: 20 };
    case '1H':
      return { multiplier: 1, timespan: 'hour', lookbackDays: 30 };
    case '4H':
      return { multiplier: 4, timespan: 'hour', lookbackDays: 90 };
    case '1W':
      return { multiplier: 1, timespan: 'week', lookbackDays: 1825 };
    case '1D':
    default:
      return { multiplier: 1, timespan: 'day', lookbackDays: 365 };
  }
}

const SYMBOL_TO_FINNHUB: Record<string, { endpoint: 'forex' | 'crypto'; symbol: string }> = {
  EURUSD: { endpoint: 'forex', symbol: 'OANDA:EUR_USD' },
  GBPUSD: { endpoint: 'forex', symbol: 'OANDA:GBP_USD' },
  USDJPY: { endpoint: 'forex', symbol: 'OANDA:USD_JPY' },
  AUDUSD: { endpoint: 'forex', symbol: 'OANDA:AUD_USD' },
  NZDUSD: { endpoint: 'forex', symbol: 'OANDA:NZD_USD' },
  USDCAD: { endpoint: 'forex', symbol: 'OANDA:USD_CAD' },
  USDCHF: { endpoint: 'forex', symbol: 'OANDA:USD_CHF' },
  EURAUD: { endpoint: 'forex', symbol: 'OANDA:EUR_AUD' },
  EURCAD: { endpoint: 'forex', symbol: 'OANDA:EUR_CAD' },
  EURCHF: { endpoint: 'forex', symbol: 'OANDA:EUR_CHF' },
  EURGBP: { endpoint: 'forex', symbol: 'OANDA:EUR_GBP' },
  EURJPY: { endpoint: 'forex', symbol: 'OANDA:EUR_JPY' },
  GBPJPY: { endpoint: 'forex', symbol: 'OANDA:GBP_JPY' },
  GBPCHF: { endpoint: 'forex', symbol: 'OANDA:GBP_CHF' },
  AUDJPY: { endpoint: 'forex', symbol: 'OANDA:AUD_JPY' },
  AUDNZD: { endpoint: 'forex', symbol: 'OANDA:AUD_NZD' },
  CADJPY: { endpoint: 'forex', symbol: 'OANDA:CAD_JPY' },
  CHFJPY: { endpoint: 'forex', symbol: 'OANDA:CHF_JPY' },
  NZDJPY: { endpoint: 'forex', symbol: 'OANDA:NZD_JPY' },
  XAUUSD: { endpoint: 'forex', symbol: 'OANDA:XAU_USD' },
  BTCUSDT: { endpoint: 'crypto', symbol: 'BINANCE:BTCUSDT' },
};

function intervalToFinnhub(tf: string): { resolution: string; lookbackSec: number; aggregate4H: boolean } {
  switch (tf) {
    case '1m':
      return { resolution: '1', lookbackSec: 60 * 400, aggregate4H: false };
    case '5m':
      return { resolution: '5', lookbackSec: 5 * 60 * 400, aggregate4H: false };
    case '15m':
      return { resolution: '15', lookbackSec: 15 * 60 * 400, aggregate4H: false };
    case '30m':
      return { resolution: '30', lookbackSec: 30 * 60 * 400, aggregate4H: false };
    case '1H':
      return { resolution: '60', lookbackSec: 60 * 60 * 400, aggregate4H: false };
    case '4H':
      return { resolution: '60', lookbackSec: 60 * 60 * 900, aggregate4H: true };
    case '1W':
      return { resolution: 'W', lookbackSec: 7 * 86400 * 260, aggregate4H: false };
    case '1D':
    default:
      return { resolution: 'D', lookbackSec: 86400 * 365, aggregate4H: false };
  }
}

function isSafeExternalCalendarUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
      return false;
    }
    if (host === '::1' || host === '[::1]' || host.startsWith('fe80:') || host.startsWith('fc') || host.startsWith('fd')) {
      return false;
    }
    // Block IPv4 loopback, private RFC1918, link-local / cloud metadata, and unspecified ranges
    const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (ipv4Match) {
      const a = Number(ipv4Match[1]);
      const b = Number(ipv4Match[2]);
      if (
        a === 0 ||
        a === 10 ||
        a === 127 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168)
      ) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

async function fetchJsonWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function aggregate4HCandles(hourly: NormalizedCandle[]): NormalizedCandle[] {
  const buckets = new Map<number, NormalizedCandle>();
  const FOUR_H = 14400;
  for (const c of hourly) {
    const bucketTime = Math.floor(c.time / FOUR_H) * FOUR_H;
    const existing = buckets.get(bucketTime);
    if (!existing) {
      buckets.set(bucketTime, { ...c, time: bucketTime });
    } else {
      existing.high = Math.max(existing.high, c.high);
      existing.low = Math.min(existing.low, c.low);
      existing.close = c.close;
      existing.volume += c.volume;
    }
  }
  return Array.from(buckets.values()).sort((a, b) => a.time - b.time);
}

async function fetchYahooFxKlines(
  yahooSymbol: string,
  interval: string,
  limit: number
): Promise<{ candles: NormalizedCandle[]; price: number | null; prevClose: number | null }> {
  let yInterval = '15m';
  let yRange = '5d';
  switch (interval) {
    case '1m':
      yInterval = '1m';
      yRange = '1d';
      break;
    case '5m':
      yInterval = '5m';
      yRange = '5d';
      break;
    case '15m':
      yInterval = '15m';
      yRange = '1mo';
      break;
    case '30m':
      yInterval = '30m';
      yRange = '1mo';
      break;
    case '1H':
      yInterval = '1h';
      yRange = '1mo';
      break;
    case '4H':
      yInterval = '1h';
      yRange = '3mo';
      break;
    case '1D':
      yInterval = '1d';
      yRange = '1y';
      break;
    case '1W':
      yInterval = '1wk';
      yRange = '5y';
      break;
  }

  let lastErr = '';
  for (const base of YAHOO_ENDPOINTS) {
    try {
      const url = `${base}/v8/finance/chart/${encodeURIComponent(
        yahooSymbol
      )}?interval=${yInterval}&range=${yRange}`;
      const r = await fetchJsonWithTimeout(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      if (!r.ok) {
        lastErr = `HTTP ${r.status}`;
        continue;
      }
      const json = (await r.json()) as {
        chart?: {
          result?: Array<{
            meta?: { regularMarketPrice?: number; chartPreviousClose?: number };
            timestamp?: number[];
            indicators?: {
              quote?: Array<{
                open?: Array<number | null>;
                high?: Array<number | null>;
                low?: Array<number | null>;
                close?: Array<number | null>;
                volume?: Array<number | null>;
              }>;
            };
          }>;
        };
      };

      const res0 = json.chart?.result?.[0];
      const timestamps = res0?.timestamp || [];
      const quote = res0?.indicators?.quote?.[0];
      if (!timestamps.length || !quote) {
        lastErr = 'Empty chart result';
        continue;
      }

      const rawCandles: NormalizedCandle[] = [];
      for (let i = 0; i < timestamps.length; i++) {
        const o = quote.open?.[i];
        const h = quote.high?.[i];
        const l = quote.low?.[i];
        const c = quote.close?.[i];
        const v = quote.volume?.[i] ?? 0;
        if (
          o !== null &&
          o !== undefined &&
          h !== null &&
          h !== undefined &&
          l !== null &&
          l !== undefined &&
          c !== null &&
          c !== undefined &&
          Number.isFinite(o) &&
          Number.isFinite(c)
        ) {
          rawCandles.push({
            time: Number(timestamps[i]),
            open: Number(o),
            high: Number(h),
            low: Number(l),
            close: Number(c),
            volume: Number(v || 0),
          });
        }
      }

      let candles = interval === '4H' ? aggregate4HCandles(rawCandles) : rawCandles;
      if (candles.length > limit) {
        candles = candles.slice(candles.length - limit);
      }

      return {
        candles,
        price: res0?.meta?.regularMarketPrice ?? null,
        prevClose: res0?.meta?.chartPreviousClose ?? null,
      };
    } catch (err) {
      lastErr = err instanceof Error ? err.message : 'Network error';
    }
  }

  throw new Error(lastErr || 'Failed to fetch keyless FX chart');
}

function normalizeImpact(raw: string): 'High' | 'Medium' | 'Low' | 'Holiday' {
  const val = String(raw || '').toLowerCase();
  if (val.includes('high') || val === '3') return 'High';
  if (val.includes('med') || val === '2') return 'Medium';
  if (val.includes('hol')) return 'Holiday';
  return 'Low';
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // 1. Server configuration status (booleans only, never returns keys)
  app.get('/api/market/status', (_req: Request, res: Response) => {
    res.json({
      envKeys: {
        twelvedata: Boolean(process.env.TWELVE_DATA_API_KEY),
        polygon: Boolean(process.env.POLYGON_API_KEY),
        finnhub: Boolean(process.env.FINNHUB_API_KEY),
        customCalendar: Boolean(
          process.env.ECONOMIC_CALENDAR_URL || process.env.ECONOMIC_CALENDAR_API_URL
        ),
        customCalendarKey: Boolean(process.env.ECONOMIC_CALENDAR_API_KEY),
      },
    });
  });

  // 2. Live Klines / OHLCV endpoint (Keyless public feeds by default; optional pro API keys)
  app.get('/api/market/klines', async (req: Request, res: Response) => {
    const symbol = String(req.query.symbol || 'BTCUSDT').toUpperCase();
    const interval = String(req.query.interval || '15m');
    const providerParam = String(req.query.provider || 'auto').toLowerCase();
    const limit = Math.min(Math.max(Number(req.query.limit || 300), 50), 1000);

    const tdKey = String(req.headers['x-twelvedata-key'] || process.env.TWELVE_DATA_API_KEY || '').trim();
    const polyKey = String(req.headers['x-polygon-key'] || process.env.POLYGON_API_KEY || '').trim();
    const finnhubKey = String(req.headers['x-finnhub-key'] || process.env.FINNHUB_API_KEY || '').trim();

    // Determine effective provider; gracefully fall back to keyless public feeds whenever a key is empty
    let effectiveProvider = providerParam;
    if (effectiveProvider === 'auto') {
      if (tdKey && !PUBLIC_BINANCE_MAP[symbol]) {
        effectiveProvider = 'twelvedata';
      } else if (polyKey && !PUBLIC_BINANCE_MAP[symbol]) {
        effectiveProvider = 'polygon';
      } else if (finnhubKey && !PUBLIC_BINANCE_MAP[symbol]) {
        effectiveProvider = 'finnhub';
      } else {
        effectiveProvider = 'public';
      }
    } else if (
      (effectiveProvider === 'twelvedata' && !tdKey) ||
      (effectiveProvider === 'polygon' && !polyKey) ||
      (effectiveProvider === 'finnhub' && !finnhubKey)
    ) {
      effectiveProvider = 'public';
    }

    try {
      // Optional Twelve Data provider
      if (effectiveProvider === 'twelvedata') {
        const tdSymbol = SYMBOL_TO_TWELVEDATA[symbol] || symbol;
        const tdInterval = INTERVAL_TO_TWELVEDATA[interval] || '15min';
        const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(
          tdSymbol
        )}&interval=${encodeURIComponent(tdInterval)}&outputsize=${limit}&timezone=UTC&apikey=${encodeURIComponent(
          tdKey
        )}`;

        const r = await fetchJsonWithTimeout(url);
        const data = (await r.json()) as {
          status?: string;
          message?: string;
          code?: number;
          values?: Array<{
            datetime: string;
            open: string;
            high: string;
            low: string;
            close: string;
            volume?: string;
          }>;
        };

        if (!r.ok || data.status === 'error' || !Array.isArray(data.values)) {
          return res.status(data.code === 401 ? 401 : 502).json({
            code: data.code === 401 ? 'API_KEY_REQUIRED' : 'UPSTREAM_ERROR',
            provider: 'twelvedata',
            message: data.message || 'Failed to fetch from Twelve Data',
          });
        }

        const candles: NormalizedCandle[] = data.values
          .map((v) => {
            const iso = v.datetime.includes('T') ? v.datetime : v.datetime.replace(' ', 'T') + 'Z';
            return {
              time: Math.floor(new Date(iso).getTime() / 1000),
              open: Number(v.open),
              high: Number(v.high),
              low: Number(v.low),
              close: Number(v.close),
              volume: Number(v.volume || 0),
            };
          })
          .filter((c) => Number.isFinite(c.time) && Number.isFinite(c.close))
          .sort((a, b) => a.time - b.time);

        return res.json({
          symbol,
          interval,
          provider: 'twelvedata',
          streamSymbol: tdSymbol,
          isProxy: false,
          candles,
        });
      }

      // Optional Polygon.io provider
      if (effectiveProvider === 'polygon') {
        if (!polyKey) {
          return res.status(401).json({
            code: 'API_KEY_REQUIRED',
            provider: 'polygon',
            message: 'Polygon API key required when Polygon provider is selected.',
          });
        }
        const polySymbol = SYMBOL_TO_POLYGON[symbol] || `C:${symbol}`;
        const { multiplier, timespan, lookbackDays } = intervalToPolygon(interval);
        const toDate = new Date();
        const fromDate = new Date(toDate.getTime() - lookbackDays * 86400_000);
        const toStr = toDate.toISOString().slice(0, 10);
        const fromStr = fromDate.toISOString().slice(0, 10);

        const url = `https://api.polygon.io/v2/aggs/ticker/${encodeURIComponent(
          polySymbol
        )}/range/${multiplier}/${timespan}/${fromStr}/${toStr}?adjusted=true&sort=asc&limit=${limit}&apiKey=${encodeURIComponent(
          polyKey
        )}`;

        const r = await fetchJsonWithTimeout(url);
        const data = (await r.json()) as {
          status?: string;
          error?: string;
          results?: Array<{ t: number; o: number; h: number; l: number; c: number; v?: number }>;
        };

        if (!r.ok || !Array.isArray(data.results)) {
          return res.status(r.status === 401 || r.status === 403 ? 401 : 502).json({
            code: r.status === 401 || r.status === 403 ? 'API_KEY_REQUIRED' : 'UPSTREAM_ERROR',
            provider: 'polygon',
            message: data.error || 'Failed to fetch from Polygon',
          });
        }

        const candles: NormalizedCandle[] = data.results
          .map((item) => ({
            time: Math.floor(item.t / 1000),
            open: Number(item.o),
            high: Number(item.h),
            low: Number(item.l),
            close: Number(item.c),
            volume: Number(item.v || 0),
          }))
          .sort((a, b) => a.time - b.time);

        return res.json({
          symbol,
          interval,
          provider: 'polygon',
          streamSymbol: polySymbol,
          isProxy: false,
          candles,
        });
      }

      // Optional Finnhub provider
      if (effectiveProvider === 'finnhub' && finnhubKey) {
        const fhMeta = SYMBOL_TO_FINNHUB[symbol];
        if (fhMeta) {
          const { resolution, lookbackSec, aggregate4H } = intervalToFinnhub(interval);
          const toSec = Math.floor(Date.now() / 1000);
          const fromSec = toSec - lookbackSec;
          const url = `https://finnhub.io/api/v1/${fhMeta.endpoint}/candle?symbol=${encodeURIComponent(
            fhMeta.symbol
          )}&resolution=${encodeURIComponent(resolution)}&from=${fromSec}&to=${toSec}&token=${encodeURIComponent(
            finnhubKey
          )}`;

          const r = await fetchJsonWithTimeout(url);
          const data = (await r.json()) as {
            s?: string;
            t?: number[];
            o?: number[];
            h?: number[];
            l?: number[];
            c?: number[];
            v?: number[];
            error?: string;
          };

          if (r.ok && data.s === 'ok' && Array.isArray(data.t) && data.t.length > 0) {
            let candles: NormalizedCandle[] = [];
            for (let i = 0; i < data.t.length; i++) {
              const t = Number(data.t[i]);
              const o = Number(data.o?.[i]);
              const h = Number(data.h?.[i]);
              const l = Number(data.l?.[i]);
              const c = Number(data.c?.[i]);
              const v = Number(data.v?.[i] ?? 0);
              if (Number.isFinite(t) && Number.isFinite(o) && Number.isFinite(h) && Number.isFinite(l) && Number.isFinite(c)) {
                candles.push({ time: t, open: o, high: h, low: l, close: c, volume: Number.isFinite(v) ? v : 0 });
              }
            }
            candles.sort((a, b) => a.time - b.time);
            if (aggregate4H) {
              candles = aggregate4HCandles(candles);
            }
            if (candles.length > limit) {
              candles = candles.slice(-limit);
            }
            if (candles.length > 0) {
              return res.json({
                symbol,
                interval,
                provider: 'finnhub',
                streamSymbol: fhMeta.symbol,
                isProxy: false,
                candles,
              });
            }
          }
          // Fall through gracefully to default keyless public feed if Finnhub tier lacks forex candle access
        }
      }

      // Default Keyless Public Feeds:
      // A) Forex pairs (EURUSD, GBPUSD, USDJPY) via keyless Public FX Feed
      const yahooSym = PUBLIC_YAHOO_FX_MAP[symbol];
      if (yahooSym) {
        try {
          const fx = await fetchYahooFxKlines(yahooSym, interval, limit);
          if (fx.candles.length > 0) {
            return res.json({
              symbol,
              interval,
              provider: 'yahoo_fx',
              streamSymbol: yahooSym,
              isProxy: false,
              candles: fx.candles,
            });
          }
        } catch (err) {
          // Weekend/holiday fallback for EURUSD using 24/7 EURUSDT Binance stream if Yahoo FX is empty
          if (symbol !== 'EURUSD') {
            return res.status(502).json({
              code: 'UPSTREAM_ERROR',
              provider: 'yahoo_fx',
              message: err instanceof Error ? err.message : 'Unable to reach public FX feed',
            });
          }
        }
      }

      // B) Crypto / Gold Spot Streams via Binance Public Spot REST + WebSocket
      const mapping =
        PUBLIC_BINANCE_MAP[symbol] ||
        (symbol === 'EURUSD' ? { binanceSymbol: 'EURUSDT', isProxy: true } : undefined);

      if (!mapping) {
        return res.status(502).json({
          code: 'UPSTREAM_ERROR',
          provider: 'public',
          message: `No public candle feed available for ${symbol}.`,
        });
      }

      const bInterval = INTERVAL_TO_BINANCE[interval] || '15m';
      let lastErr = '';
      for (const base of BINANCE_ENDPOINTS) {
        try {
          const url = `${base}/api/v3/klines?symbol=${mapping.binanceSymbol}&interval=${bInterval}&limit=${limit}`;
          const r = await fetchJsonWithTimeout(url);
          if (!r.ok) {
            lastErr = `HTTP ${r.status}`;
            continue;
          }
          const rows = (await r.json()) as Array<[number, string, string, string, string, string]>;
          const candles: NormalizedCandle[] = rows.map((row) => ({
            time: Math.floor(row[0] / 1000),
            open: Number(row[1]),
            high: Number(row[2]),
            low: Number(row[3]),
            close: Number(row[4]),
            volume: Number(row[5]),
          }));

          return res.json({
            symbol,
            interval,
            provider: 'public',
            streamSymbol: mapping.binanceSymbol,
            isProxy: mapping.isProxy,
            candles,
          });
        } catch (err) {
          lastErr = err instanceof Error ? err.message : 'Network error';
        }
      }

      return res.status(502).json({
        code: 'UPSTREAM_ERROR',
        provider: 'public',
        message: lastErr || 'Unable to reach public market stream',
      });
    } catch (err) {
      return res.status(500).json({
        code: 'UPSTREAM_ERROR',
        message: err instanceof Error ? err.message : 'Unexpected server error',
      });
    }
  });

  // 3. Live Watchlist Snapshot (Binance 24hr + Keyless Public FX Quotes + Frankfurter cross fallback)
  app.get('/api/market/watchlist', async (_req: Request, res: Response) => {
    try {
      const now = Date.now();
      if (watchlistCache && now - watchlistCache.fetchedAt < 10_000) {
        return res.json({ quotes: watchlistCache.quotes, updatedAt: watchlistCache.fetchedAt });
      }

      const results: Record<
        string,
        {
          symbol: string;
          price: number | null;
          bid: number | null;
          ask: number | null;
          changePct: number | null;
          source: string;
          isLiveStream: boolean;
        }
      > = {};

      // Fetch Binance 24hr tickers for BTCUSDT & PAXGUSDT (XAUUSD)
      let binanceTickers: Array<{
        symbol: string;
        lastPrice: string;
        bidPrice: string;
        askPrice: string;
        priceChangePercent: string;
      }> = [];

      for (const base of BINANCE_ENDPOINTS) {
        try {
          const url = `${base}/api/v3/ticker/24hr?symbols=${encodeURIComponent(
            JSON.stringify(['BTCUSDT', 'PAXGUSDT'])
          )}`;
          const r = await fetchJsonWithTimeout(url, {}, 7000);
          if (r.ok) {
            binanceTickers = (await r.json()) as typeof binanceTickers;
            break;
          }
        } catch {
          // Try next mirror
        }
      }

      const bySym = new Map(binanceTickers.map((t) => [t.symbol, t]));

      const btc = bySym.get('BTCUSDT');
      if (btc) {
        results['BTCUSDT'] = {
          symbol: 'BTCUSDT',
          price: Number(btc.lastPrice),
          bid: Number(btc.bidPrice) || Number(btc.lastPrice),
          ask: Number(btc.askPrice) || Number(btc.lastPrice),
          changePct: Number(btc.priceChangePercent),
          source: 'Spot WS',
          isLiveStream: true,
        };
      }

      const paxg = bySym.get('PAXGUSDT');
      if (paxg) {
        results['XAUUSD'] = {
          symbol: 'XAUUSD',
          price: Number(paxg.lastPrice),
          bid: Number(paxg.bidPrice) || Number(paxg.lastPrice),
          ask: Number(paxg.askPrice) || Number(paxg.lastPrice),
          changePct: Number(paxg.priceChangePercent),
          source: 'PAXG WS',
          isLiveStream: true,
        };
      }

      // Fetch Keyless Public FX Quotes for all 19 FX pairs in small parallel batches
      const fxEntries = Object.entries(PUBLIC_YAHOO_FX_MAP);
      const batchSize = 6;
      for (let i = 0; i < fxEntries.length; i += batchSize) {
        const batch = fxEntries.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async ([sym, ySym]) => {
            try {
              const url = `${YAHOO_ENDPOINTS[0]}/v8/finance/chart/${encodeURIComponent(
                ySym
              )}?interval=1d&range=5d`;
              const r = await fetchJsonWithTimeout(
                url,
                { headers: { 'User-Agent': 'Mozilla/5.0' } },
                6000
              );
              if (!r.ok) return;
              const data = (await r.json()) as {
                chart?: {
                  result?: Array<{
                    meta?: {
                      regularMarketPrice?: number;
                      chartPreviousClose?: number;
                      previousClose?: number;
                    };
                    indicators?: {
                      quote?: Array<{ close?: Array<number | null> }>;
                    };
                  }>;
                };
              };
              const r0 = data.chart?.result?.[0];
              const price = r0?.meta?.regularMarketPrice ?? null;
              const closes = (r0?.indicators?.quote?.[0]?.close || []).filter(
                (n): n is number => n !== null && Number.isFinite(n)
              );
              const prev =
                closes.length >= 2
                  ? closes[closes.length - 2]
                  : r0?.meta?.chartPreviousClose ?? r0?.meta?.previousClose ?? null;
              const changePct =
                price !== null && prev !== null && prev > 0 ? ((price - prev) / prev) * 100 : null;

              if (price !== null) {
                results[sym] = {
                  symbol: sym,
                  price,
                  bid: price,
                  ask: price,
                  changePct,
                  source: 'Public FX',
                  isLiveStream: true,
                };
              }
            } catch {
              // Cross-rate fallback below
            }
          })
        );
      }

      // Frankfurter ECB cross-rate fallback if any of the 19 FX pairs were missing
      const missingFx = Object.keys(PUBLIC_YAHOO_FX_MAP).filter((sym) => !results[sym]);
      if (missingFx.length > 0) {
        try {
          const latestRes = await fetchJsonWithTimeout(
            'https://api.frankfurter.app/latest?from=USD&to=EUR,GBP,JPY,AUD,NZD,CAD,CHF',
            {},
            6000
          );
          if (latestRes.ok) {
            const latest = (await latestRes.json()) as {
              rates: Record<string, number>;
            };
            const usdRates: Record<string, number> = { USD: 1, ...latest.rates };
            for (const sym of missingFx) {
              const base = sym.slice(0, 3);
              const quote = sym.slice(3, 6);
              const rBase = usdRates[base];
              const rQuote = usdRates[quote];
              if (rBase && rQuote) {
                const p = rQuote / rBase;
                results[sym] = {
                  symbol: sym,
                  price: p,
                  bid: p,
                  ask: p,
                  changePct: null,
                  source: 'ECB Ref',
                  isLiveStream: false,
                };
              }
            }
          }
        } catch {
          // Ignore
        }
      }

      watchlistCache = { fetchedAt: now, quotes: results };
      res.json({ quotes: results, updatedAt: now });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to fetch watchlist' });
    }
  });

  // 4. Economic Calendar Proxy (Real API feeds, zero mock fallback)
  app.get('/api/calendar', async (req: Request, res: Response) => {
    const provider = String(req.query.provider || 'public').toLowerCase();
    const customUrl = String(
      req.headers['x-calendar-url'] ||
        process.env.ECONOMIC_CALENDAR_URL ||
        process.env.ECONOMIC_CALENDAR_API_URL ||
        ''
    ).trim();
    const customKey = String(
      req.headers['x-calendar-key'] || process.env.ECONOMIC_CALENDAR_API_KEY || ''
    ).trim();
    const finnhubKey = String(
      req.headers['x-finnhub-key'] || process.env.FINNHUB_API_KEY || ''
    ).trim();

    try {
      // Custom JSON endpoint (falls back gracefully to public feed when URL is empty)
      if (provider === 'custom' && customUrl) {
        if (!isSafeExternalCalendarUrl(customUrl)) {
          return res.status(400).json({
            code: 'INVALID_CALENDAR_URL',
            message: 'Custom economic calendar URL must be a valid public HTTPS endpoint.',
          });
        }
        const headers: Record<string, string> = {};
        if (customKey) {
          headers['Authorization'] = `Bearer ${customKey}`;
          headers['X-API-Key'] = customKey;
        }
        const r = await fetchJsonWithTimeout(customUrl, { headers });
        if (!r.ok) {
          return res.status(r.status).json({
            code: 'UPSTREAM_ERROR',
            message: `Custom calendar endpoint returned HTTP ${r.status}`,
          });
        }
        const raw = (await r.json()) as unknown;
        const list = Array.isArray(raw)
          ? raw
          : Array.isArray((raw as { economicCalendar?: unknown[] })?.economicCalendar)
          ? (raw as { economicCalendar: unknown[] }).economicCalendar
          : Array.isArray((raw as { data?: unknown[] })?.data)
          ? (raw as { data: unknown[] }).data
          : [];

        const events: CalendarEventRaw[] = list.map((item: any, idx: number) => {
          const ts = new Date(item.date || item.time || item.datetime || Date.now()).getTime();
          return {
            id: String(item.id || `custom_${idx}_${ts}`),
            time: Number.isFinite(ts) ? ts : Date.now(),
            currency: String(item.currency || item.country || 'USD').toUpperCase().slice(0, 3),
            impact: normalizeImpact(item.impact || item.importance),
            event: String(item.event || item.title || item.name || 'Macro Event'),
            actual: String(item.actual ?? ''),
            forecast: String(item.forecast ?? item.estimate ?? ''),
            previous: String(item.previous ?? item.prev ?? ''),
          };
        });

        return res.json({ provider: 'custom', events });
      }

      // Finnhub Economic Calendar (falls back gracefully to public feed when key is empty)
      if (provider === 'finnhub' && finnhubKey) {
        const now = new Date();
        const from = new Date(now.getTime() - 2 * 86400_000).toISOString().slice(0, 10);
        const to = new Date(now.getTime() + 7 * 86400_000).toISOString().slice(0, 10);
        const url = `https://finnhub.io/api/v1/calendar/economic?from=${from}&to=${to}&token=${encodeURIComponent(
          finnhubKey
        )}`;
        const r = await fetchJsonWithTimeout(url);
        const data = (await r.json()) as {
          error?: string;
          economicCalendar?: Array<{
            time: string;
            country: string;
            impact: string;
            event: string;
            actual?: number | string | null;
            estimate?: number | string | null;
            prev?: number | string | null;
            unit?: string;
          }>;
        };

        if (!r.ok || data.error || !Array.isArray(data.economicCalendar)) {
          return res.status(r.status === 401 || r.status === 403 ? 401 : 502).json({
            code: r.status === 401 || r.status === 403 ? 'API_KEY_REQUIRED' : 'UPSTREAM_ERROR',
            message: data.error || 'Failed to fetch Finnhub calendar',
          });
        }

        const events: CalendarEventRaw[] = data.economicCalendar.map((item, idx) => {
          const ts = new Date(item.time.replace(' ', 'T') + 'Z').getTime();
          const unit = item.unit || '';
          return {
            id: `fh_${idx}_${ts}`,
            time: Number.isFinite(ts) ? ts : Date.now(),
            currency: String(item.country || 'USD').toUpperCase().slice(0, 3),
            impact: normalizeImpact(item.impact),
            event: item.event,
            actual: item.actual !== null && item.actual !== undefined ? `${item.actual}${unit}` : '',
            forecast: item.estimate !== null && item.estimate !== undefined ? `${item.estimate}${unit}` : '',
            previous: item.prev !== null && item.prev !== undefined ? `${item.prev}${unit}` : '',
          };
        });

        return res.json({ provider: 'finnhub', events });
      }

      // Default Public Weekly Macro Calendar Feed (cached 15 mins to respect rate limits)
      const nowMs = Date.now();
      if (calendarCache && calendarCache.key === 'public' && nowMs - calendarCache.fetchedAt < 15 * 60_000) {
        return res.json({ provider: 'public', events: calendarCache.events, cached: true });
      }

      const r = await fetchJsonWithTimeout('https://nfs.faireconomy.media/ff_calendar_thisweek.json');
      if (!r.ok) {
        if (calendarCache?.events?.length) {
          return res.json({ provider: 'public', events: calendarCache.events, cached: true });
        }
        return res.status(r.status).json({
          code: 'UPSTREAM_ERROR',
          message: `Macro calendar upstream returned HTTP ${r.status}`,
        });
      }

      const raw = (await r.json()) as Array<{
        title: string;
        country: string;
        date: string;
        impact: string;
        forecast?: string;
        previous?: string;
        actual?: string;
      }>;

      const events: CalendarEventRaw[] = (Array.isArray(raw) ? raw : []).map((item, idx) => {
        const ts = new Date(item.date).getTime();
        return {
          id: `pub_${idx}_${ts}`,
          time: Number.isFinite(ts) ? ts : Date.now(),
          currency: String(item.country || 'USD').toUpperCase(),
          impact: normalizeImpact(item.impact),
          event: item.title,
          actual: item.actual || '',
          forecast: item.forecast || '',
          previous: item.previous || '',
        };
      });

      calendarCache = {
        key: 'public',
        fetchedAt: nowMs,
        events,
      };

      return res.json({ provider: 'public', events });
    } catch (err) {
      return res.status(500).json({
        code: 'UPSTREAM_ERROR',
        message: err instanceof Error ? err.message : 'Calendar fetch failed',
      });
    }
  });

  // Always serve Service Worker without HTTP caching so updates apply immediately
  app.use('/sw.js', (_req: Request, res: Response, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
  });

  // Mount Vite middleware in development or serve built files in production
  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const shouldServeProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event === 'start' && fs.existsSync(distIndex));

  if (!shouldServeProd) {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ...(disableHmr ? { hmr: false, ws: false } : {}),
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(distIndex)) {
        res.sendFile(distIndex);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
