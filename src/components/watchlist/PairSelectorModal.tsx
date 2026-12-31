import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { Language, MarketQuote, PairGroup, WatchlistSymbolId } from '../../types/market';
import { PAIR_GROUP_ORDER, WATCHLIST_ITEMS } from '../../services/marketFeed';
import { getTranslations } from '../../i18n/translations';

interface PairSelectorModalProps {
  lang: Language;
  isOpen: boolean;
  activeSymbol: WatchlistSymbolId;
  quotes: Record<string, MarketQuote>;
  onSelectSymbol: (symbol: WatchlistSymbolId) => void;
  onClose: () => void;
}

export const PairSelectorModal: React.FC<PairSelectorModalProps> = ({
  lang,
  isOpen,
  activeSymbol,
  quotes,
  onSelectSymbol,
  onClose,
}) => {
  const t = getTranslations(lang);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.selectPairTitle}
    >
      <div
        className="w-full sm:max-w-md max-h-[85vh] flex flex-col bg-[#111622] border border-[#1E2638] rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#1E2638] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white">{t.selectPairTitle}</h2>
            <span className="text-[11px] font-mono-tabular px-1.5 py-0.5 rounded bg-[#0B0E14] border border-[#1E2638] text-slate-400">
              {WATCHLIST_ITEMS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-[#1A2234]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-[#1E2638] bg-[#0F141F] shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPairPlaceholder}
              className="w-full min-h-[42px] pl-9 pr-9 rounded-lg bg-[#0B0E14] border border-[#1E2638] focus:border-blue-500 focus:outline-none text-sm text-slate-100 placeholder:text-slate-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear"
                className="p-1.5 rounded text-slate-400 hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Grouped Scrollable Pair List */}
        <div className="flex-1 overflow-y-auto terminal-scroll pb-4">
          {groupedItems.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">{t.noPairMatch}</div>
          ) : (
            groupedItems.map(({ group, items }) => (
              <div key={group}>
                <div className="sticky top-0 z-10 px-4 py-2 bg-[#0B0E14]/95 backdrop-blur border-y border-[#1E2638]/80 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                    {getGroupLabel(group)}
                  </span>
                  <span className="text-[10px] font-mono-tabular text-slate-500">
                    {items.length}
                  </span>
                </div>

                <div className="divide-y divide-[#1E2638]/60">
                  {items.map((item) => {
                    const q = quotes[item.id];
                    const isActive = activeSymbol === item.id;
                    const change = q?.changePct ?? null;
                    const isUp = change !== null && change >= 0;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectSymbol(item.id);
                          onClose();
                        }}
                        className={`w-full min-h-[54px] px-4 py-2.5 text-left transition-colors flex items-center justify-between gap-3 ${
                          isActive
                            ? 'bg-blue-600/15 hover:bg-blue-600/20'
                            : 'hover:bg-[#161C2C]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                              isActive
                                ? 'bg-blue-600 border-blue-500 text-white'
                                : 'bg-[#0B0E14] border-[#2A354D] text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`text-sm font-semibold whitespace-nowrap ${
                                isActive ? 'text-white' : 'text-slate-200'
                              }`}
                            >
                              {item.displaySymbol}
                            </div>
                            <div className="text-[11px] font-mono-tabular text-slate-500">
                              pip {item.pipSize} · {item.decimals}d
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-sm font-mono-tabular font-semibold text-slate-100">
                            {q?.price !== null && q?.price !== undefined
                              ? q.price.toFixed(item.decimals)
                              : '—'}
                          </div>
                          <div
                            className={`text-[11px] font-mono-tabular ${
                              change === null
                                ? 'text-slate-500'
                                : isUp
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }`}
                          >
                            {change === null ? '—' : `${isUp ? '+' : ''}${change.toFixed(2)}%`}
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
    </div>
  );
};
