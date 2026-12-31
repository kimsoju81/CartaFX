import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Settings2, AlertTriangle } from 'lucide-react';
import {
  CalendarDateFilter,
  CalendarEvent,
  CalendarImpact,
  CalendarImpactFilter,
  Language,
} from '../../types/market';
import { filterCalendarEvents } from '../../services/calendarFeed';
import { getTranslations } from '../../i18n/translations';

interface EconomicCalendarPanelProps {
  lang: Language;
  events: CalendarEvent[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onOpenSettings: () => void;
  highlightedEventId?: string | null;
}

const CURRENCIES = ['ALL', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD', 'CNY'];

export const EconomicCalendarPanel: React.FC<EconomicCalendarPanelProps> = ({
  lang,
  events,
  loading,
  error,
  onRefresh,
  onOpenSettings,
  highlightedEventId = null,
}) => {
  const t = getTranslations(lang);
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');
  const [impactFilter, setImpactFilter] = useState<CalendarImpactFilter>('ALL');
  const [dateFilter, setDateFilter] = useState<CalendarDateFilter>('week');
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!highlightedEventId) return;
    setCurrencyFilter('ALL');
    setImpactFilter('ALL');
    setDateFilter('week');
    const timer = window.setTimeout(() => {
      const el = itemRefs.current[highlightedEventId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [highlightedEventId]);

  const filtered = useMemo(
    () => filterCalendarEvents(events, currencyFilter, impactFilter, dateFilter),
    [events, currencyFilter, impactFilter, dateFilter]
  );

  const timeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    [lang]
  );

  const renderImpactBadge = (impact: CalendarImpact) => {
    if (impact === 'High') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400">
          <span className="w-2 h-2 rounded-sm bg-rose-500 shrink-0" />
          <span>{t.impactHigh}</span>
        </span>
      );
    }
    if (impact === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-400">
          <span className="w-2 h-2 rounded-sm bg-orange-500 shrink-0" />
          <span>{t.impactMedium}</span>
        </span>
      );
    }
    if (impact === 'Holiday') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
          <span className="w-2 h-2 rounded-sm bg-slate-500 shrink-0" />
          <span>{t.impactHoliday}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-yellow-400">
        <span className="w-2 h-2 rounded-sm bg-yellow-400 shrink-0" />
        <span>{t.impactLow}</span>
      </span>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#0F141F] border-l border-[#1E2638]">
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-[#1E2638] flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold text-slate-200 tracking-wide truncate">
          {t.calendar}
        </h2>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title={t.retry}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-[#1A2234] transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            title={t.settings}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-[#1A2234] transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="p-2.5 border-b border-[#1E2638] space-y-2 bg-[#111622]">
        {/* Date Segmented Filter */}
        <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#0B0E14] border border-[#1E2638]">
          {(
            [
              { id: 'today', label: t.filterToday },
              { id: 'tomorrow', label: t.filterTomorrow },
              { id: 'week', label: t.filterWeek },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDateFilter(item.id)}
              className={`min-h-[32px] px-2 py-1 text-[11px] font-medium rounded-md whitespace-nowrap transition-colors ${
                dateFilter === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Currency & Impact Row */}
        <div className="flex items-center gap-2">
          <select
            value={currencyFilter}
            onChange={(e) => setCurrencyFilter(e.target.value)}
            aria-label={t.currency}
            className="flex-1 min-h-[36px] px-2.5 rounded-md bg-[#0B0E14] border border-[#1E2638] text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? t.allCurrencies : c}
              </option>
            ))}
          </select>

          <select
            value={impactFilter}
            onChange={(e) => setImpactFilter(e.target.value as CalendarImpactFilter)}
            aria-label={t.impact}
            className="flex-1 min-h-[36px] px-2.5 rounded-md bg-[#0B0E14] border border-[#1E2638] text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">{t.allImpacts}</option>
            <option value="High">{t.impactHigh}</option>
            <option value="Medium">{t.impactMedium}</option>
            <option value="Low">{t.impactLow}</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto terminal-scroll">
        {loading && events.length === 0 ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 rounded-md bg-[#161C2C] animate-pulse" />
            ))}
            <p className="text-xs text-slate-400 text-center">{t.calendarLoading}</p>
          </div>
        ) : error ? (
          <div className="p-5 text-center space-y-3">
            <AlertTriangle className="w-7 h-7 text-amber-400 mx-auto" />
            <div className="text-sm font-medium text-slate-200">{t.calendarErrorTitle}</div>
            <p className="text-xs text-slate-400 break-words">{error}</p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={onRefresh}
                className="min-h-[40px] px-3.5 py-2 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-500 transition-colors"
              >
                {t.retry}
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-[40px] px-3.5 py-2 rounded-md bg-[#161C2C] border border-[#1E2638] text-slate-200 text-xs font-medium hover:bg-[#1E2638] transition-colors"
              >
                {t.configureApi}
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">{t.noCalendarEvents}</div>
        ) : (
          <div className="divide-y divide-[#1E2638]/70">
            {filtered.map((ev) => (
              <div
                key={ev.id}
                ref={(el) => {
                  itemRefs.current[ev.id] = el;
                }}
                className={`px-3.5 py-2.5 transition-colors ${
                  highlightedEventId === ev.id
                    ? 'bg-blue-500/15 ring-1 ring-inset ring-blue-500/60'
                    : 'hover:bg-[#141B29]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2 font-mono-tabular text-slate-400">
                    <span>{timeFormatter.format(new Date(ev.time))}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-200">{ev.currency}</span>
                  </div>
                  {renderImpactBadge(ev.impact)}
                </div>

                <div className="text-xs font-medium text-slate-100 mt-1 leading-snug">
                  {ev.event}
                </div>

                <div className="grid grid-cols-3 gap-2 mt-1.5 text-[11px] font-mono-tabular">
                  <div>
                    <span className="text-slate-500 block text-[10px]">{t.actual}</span>
                    <span className="text-slate-100 font-medium">{ev.actual || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">{t.forecast}</span>
                    <span className="text-slate-300">{ev.forecast || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">{t.previous}</span>
                    <span className="text-slate-400">{ev.previous || '—'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
