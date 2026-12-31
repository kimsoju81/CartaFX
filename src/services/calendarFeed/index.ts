import {
  ApiConfig,
  CalendarDateFilter,
  CalendarEvent,
  CalendarImpactFilter,
  Candle,
  WatchlistSymbolId,
} from '../../types/market';
import { getSymbolMeta } from '../marketFeed';

export interface CalendarFetchResult {
  events: CalendarEvent[];
  provider: string;
  errorCode?: string;
  errorMessage?: string;
}

export async function fetchEconomicCalendar(apiConfig: ApiConfig): Promise<CalendarFetchResult> {
  const headers: Record<string, string> = {};
  if (apiConfig.finnhubKey.trim()) {
    headers['x-finnhub-key'] = apiConfig.finnhubKey.trim();
  }
  if (apiConfig.customCalendarUrl.trim()) {
    headers['x-calendar-url'] = apiConfig.customCalendarUrl.trim();
  }
  if (apiConfig.customCalendarKey.trim()) {
    headers['x-calendar-key'] = apiConfig.customCalendarKey.trim();
  }

  const res = await fetch(
    `/api/calendar?provider=${encodeURIComponent(apiConfig.calendarProvider)}`,
    { headers }
  );
  const data = await res.json();

  if (!res.ok) {
    return {
      events: [],
      provider: apiConfig.calendarProvider,
      errorCode: data.code || 'UPSTREAM_ERROR',
      errorMessage: data.message || `HTTP ${res.status}`,
    };
  }

  return {
    events: Array.isArray(data.events) ? data.events : [],
    provider: data.provider || apiConfig.calendarProvider,
  };
}

export function filterCalendarEvents(
  events: CalendarEvent[],
  currencyFilter: string,
  impactFilter: CalendarImpactFilter,
  dateFilter: CalendarDateFilter
): CalendarEvent[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endOfToday = startOfToday + 86400_000 - 1;
  const startOfTomorrow = endOfToday + 1;
  const endOfTomorrow = startOfTomorrow + 86400_000 - 1;

  return events
    .filter((ev) => {
      if (currencyFilter !== 'ALL' && ev.currency !== currencyFilter) return false;
      if (impactFilter !== 'ALL' && ev.impact !== impactFilter) return false;
      if (dateFilter === 'today') {
        return ev.time >= startOfToday && ev.time <= endOfToday;
      }
      if (dateFilter === 'tomorrow') {
        return ev.time >= startOfTomorrow && ev.time <= endOfTomorrow;
      }
      return true;
    })
    .sort((a, b) => a.time - b.time);
}

export interface ChartNewsMarker {
  candleTime: number; // Snapped candle time in unix seconds
  events: CalendarEvent[];
}

/**
 * Matches High-Impact macro events affecting the active pair's base/quote currencies
 * and snaps them to the nearest available candle timestamp for timeline plotting.
 */
export function getHighImpactMarkersForSymbol(
  events: CalendarEvent[],
  symbol: WatchlistSymbolId,
  candles: Candle[]
): ChartNewsMarker[] {
  if (!candles.length || !events.length) return [];

  const meta = getSymbolMeta(symbol);
  const relevantCurrencies = new Set<string>([meta.base, meta.quote]);
  if (meta.quote === 'USDT') relevantCurrencies.add('USD');
  if (meta.base === 'XAU') relevantCurrencies.add('USD');

  const highEvents = events.filter(
    (ev) => ev.impact === 'High' && relevantCurrencies.has(ev.currency)
  );
  if (!highEvents.length) return [];

  const firstTime = candles[0].time;
  const lastTime = candles[candles.length - 1].time;
  const candleInterval =
    candles.length > 1 ? Math.max(60, candles[1].time - candles[0].time) : 900;

  const grouped = new Map<number, CalendarEvent[]>();

  for (const ev of highEvents) {
    const evSec = Math.floor(ev.time / 1000);
    if (evSec < firstTime - candleInterval || evSec > lastTime + candleInterval) {
      continue;
    }
    // Binary search nearest candle
    let lo = 0;
    let hi = candles.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (candles[mid].time < evSec) lo = mid + 1;
      else hi = mid;
    }
    let bestIdx = lo;
    if (
      lo > 0 &&
      Math.abs(candles[lo - 1].time - evSec) < Math.abs(candles[lo].time - evSec)
    ) {
      bestIdx = lo - 1;
    }
    const snapped = candles[bestIdx].time;
    const arr = grouped.get(snapped) || [];
    arr.push(ev);
    grouped.set(snapped, arr);
  }

  return Array.from(grouped.entries())
    .map(([candleTime, evs]) => ({ candleTime, events: evs }))
    .sort((a, b) => a.candleTime - b.candleTime);
}

export function getImpactRank(impact: CalendarEvent['impact']): number {
  switch (impact) {
    case 'High':
      return 0;
    case 'Medium':
      return 1;
    case 'Low':
      return 2;
    case 'Holiday':
    default:
      return 3;
  }
}

export function doesEventMatchSymbol(ev: CalendarEvent, symbol: WatchlistSymbolId): boolean {
  const meta = getSymbolMeta(symbol);
  const relevantCurrencies = new Set<string>([meta.base, meta.quote]);
  if (meta.quote === 'USDT') relevantCurrencies.add('USD');
  if (meta.base === 'XAU') relevantCurrencies.add('USD');
  return relevantCurrencies.has(ev.currency.toUpperCase());
}

export function formatCountdownLabel(diffMs: number): string {
  const isPost = diffMs <= 0;
  const totalSec = Math.max(0, Math.floor(Math.abs(diffMs) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return isPost ? `+${mm}:${ss}` : `${mm}:${ss}`;
}

export interface PreNewsChartMarker {
  timeSec: number;
  event: CalendarEvent;
  countdownLabel: string;
  color: string;
}

export function getImpactColorHex(impact: CalendarEvent['impact']): string {
  switch (impact) {
    case 'High':
      return '#ef4444';
    case 'Medium':
      return '#f97316';
    case 'Low':
      return '#eab308';
    case 'Holiday':
    default:
      return '#64748b';
  }
}

/**
 * Returns upcoming/active pre-news events whose currency matches the active chart pair
 * so a subtle vertical marker/label is plotted on the active chart timeline.
 */
export function getPreNewsChartMarkers(
  events: CalendarEvent[],
  symbol: WatchlistSymbolId,
  nowMs: number,
  leadMinutes: number
): PreNewsChartMarker[] {
  if (!events.length) return [];
  const leadMs = Math.max(1, leadMinutes) * 60_000;
  const postMs = 5 * 60_000;

  return events
    .filter((ev) => {
      const diff = ev.time - nowMs;
      return diff <= leadMs && diff >= -postMs && doesEventMatchSymbol(ev, symbol);
    })
    .sort((a, b) => {
      const rDiff = getImpactRank(a.impact) - getImpactRank(b.impact);
      return rDiff !== 0 ? rDiff : a.time - b.time;
    })
    .map((ev) => ({
      timeSec: Math.floor(ev.time / 1000),
      event: ev,
      countdownLabel: formatCountdownLabel(ev.time - nowMs),
      color: getImpactColorHex(ev.impact),
    }));
}

