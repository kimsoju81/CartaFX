import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Language, MarketQuote, PairGroup, WatchlistSymbolId } from '../../types/market';
import { PAIR_GROUP_ORDER, WATCHLIST_ITEMS } from '../../services/marketFeed';
import { getTranslations } from '../../i18n/translations';

interface WatchlistPanelProps {
  lang: Language;
  activeSymbol: WatchlistSymbolId;
  quotes: Record<string, MarketQuote>;
  onSelectSymbol: (symbol: WatchlistSymbolId) => void;
}

export const WatchlistPanel: React.FC<WatchlistPanelProps> = ({
  lang,
  activeSymbol,
  quotes,
  onSelectSymbol,
}) => {
  const t = getTranslations(lang);
  const [query, setQuery] = useState('');

  const getGroupLabel = (group: PairGroup) => {
    switch (group) {
      case 'major':
        return t.pairGroupMajor;
      case 'cross':
        return t.pairGroupCross;
      case 'commodity_crypto':
        return t.pairGroupCommodityCrypto;
    }
  };

  const groupedItems = useMemo(() => {
    const q = query.trim().toLowerCase().replace('/', '');
    return PAIR_GROUP_ORDER.map((group) => {
      const items = WATCHLIST_ITEMS.filter((item) => {
        if (item.group !== group) return false;
        if (!q) return true;
        return (
          item.id.toLowerCase().includes(q) ||
          item.displaySymbol.toLowerCase().replace('/', '').includes(q) ||
          item.base.toLowerCase().includes(q) ||
          item.quote.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      });
      return { group, items };
    }).filter((section) => section.items.length > 0);
  }, [query]);

  return (
    <div className="flex flex-col h-full bg-[#0F141F] border-r border-[#1E2638]">
      <div className="px-3.5 py-2.5 border-b border-[#1E2638] flex items-center justify-between shrink-0">
        <h2 className="text-xs font-semibold text-slate-200 tracking-wide">{t.watchlist}</h2>
        <span className="text-[11px] font-mono-tabular text-slate-400">
          {WATCHLIST_ITEMS.length}
        </span>
      </div>

      {/* Quick Search */}
      <div className="px-2.5 py-2 border-b border-[#1E2638] bg-[#0B0E14]/60 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPairPlaceholder}
            className="w-full min-h-[36px] pl-8 pr-8 rounded-md bg-[#0B0E14] border border-[#1E2638] focus:border-blue-500 focus:outline-none text-xs text-slate-100 placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear"
              className="p-1 rounded text-slate-400 hover:text-white absolute right-1 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto terminal-scroll">
        {groupedItems.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-400">{t.noPairMatch}</div>
        ) : (
          groupedItems.map(({ group, items }) => (
            <div key={group}>
              <div className="sticky top-0 z-10 px-3.5 py-1.5 bg-[#0B0E14]/95 backdrop-blur border-y border-[#1E2638]/80 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {getGroupLabel(group)}
                </span>
                <span className="text-[10px] font-mono-tabular text-slate-500">{items.length}</span>
              </div>

              <div className="divide-y divide-[#1E2638]/70">
                {items.map((item) => {
                  const q = quotes[item.id];
                  const isActive = activeSymbol === item.id;
                  const change = q?.changePct ?? null;
                  const isUp = change !== null && change >= 0;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectSymbol(item.id)}
                      className={`w-full min-h-[56px] px-3.5 py-2 text-left transition-colors flex items-center justify-between gap-2 ${
                        isActive ? 'bg-[#192235]' : 'hover:bg-[#141B29]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm font-semibold whitespace-nowrap ${
                              isActive ? 'text-white' : 'text-slate-200'
                            }`}
                          >
                            {item.displaySymbol}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{q?.source || '—'}</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-sm font-mono-tabular font-semibold text-slate-100">
                          {q?.price !== null && q?.price !== undefined
                            ? q.price.toFixed(item.decimals)
                            : '—'}
                        </div>
                        <div className="flex items-center justify-end gap-2 text-[11px] font-mono-tabular mt-0.5">
                          {q?.bid !== null &&
                          q?.ask !== null &&
                          q?.bid !== undefined &&
                          q?.ask !== undefined ? (
                            <span className="text-slate-400 hidden sm:inline">
                              {q.bid.toFixed(item.decimals)} / {q.ask.toFixed(item.decimals)}
                            </span>
                          ) : null}
                          <span
                            className={
                              change === null
                                ? 'text-slate-500'
                                : isUp
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }
                          >
                            {change === null ? '—' : `${isUp ? '+' : ''}${change.toFixed(2)}%`}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
