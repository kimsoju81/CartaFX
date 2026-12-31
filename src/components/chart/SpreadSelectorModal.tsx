import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { Language, WatchlistSymbolId } from '../../types/market';
import { getSymbolMeta } from '../../services/marketFeed';
import { getTranslations } from '../../i18n/translations';

export const SPREAD_OPTIONS_PIPS: number[] = [0, 0.1, 0.3, 0.5, 0.7, 0.9, 0.12, 0.15];

interface SpreadSelectorModalProps {
  lang: Language;
  isOpen: boolean;
  activeSymbol: WatchlistSymbolId;
  activeSpreadPips: number;
  onSelectSpread: (spreadPips: number) => void;
  onClose: () => void;
}

export const SpreadSelectorModal: React.FC<SpreadSelectorModalProps> = ({
  lang,
  isOpen,
  activeSymbol,
  activeSpreadPips,
  onSelectSpread,
  onClose,
}) => {
  const t = getTranslations(lang);
  const meta = getSymbolMeta(activeSymbol);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.selectSpreadTitle}
    >
      <div
        className="w-full sm:max-w-sm max-h-[85vh] flex flex-col bg-[#111622] border border-[#1E2638] rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#1E2638] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white">{t.selectSpreadTitle}</h2>
            <span className="text-[11px] font-mono-tabular px-1.5 py-0.5 rounded bg-[#0B0E14] border border-[#1E2638] text-slate-400">
              {meta.displaySymbol}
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

        {/* Spread Options List */}
        <div className="flex-1 overflow-y-auto terminal-scroll divide-y divide-[#1E2638]/60 pb-3">
          {SPREAD_OPTIONS_PIPS.map((val) => {
            const isActive = Math.abs(activeSpreadPips - val) < 1e-9;
            const halfPipText = String(Number((val / 2).toFixed(4)));
            const spreadPrice = val * meta.pipSize;
            const priceDigits = Math.min(6, meta.decimals + 1);

            return (
              <button
                key={val}
                type="button"
                onClick={() => {
                  onSelectSpread(val);
                  onClose();
                }}
                className={`w-full min-h-[52px] px-4 py-2.5 text-left transition-colors flex items-center justify-between gap-3 ${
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
                      className={`text-sm font-mono-tabular font-semibold whitespace-nowrap ${
                        isActive ? 'text-white' : 'text-slate-100'
                      }`}
                    >
                      {val === 0 ? t.spreadOffOption : `${val} pip`}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {val === 0
                        ? t.spreadOffDesc
                        : lang === 'ms'
                        ? `Bid -${halfPipText} | Ask +${halfPipText} (Jumlah: ${val} pip)`
                        : `Bid -${halfPipText} | Ask +${halfPipText} (Total: ${val} pip)`}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[11px] font-mono-tabular text-slate-300">
                    {val === 0 ? '—' : `+${spreadPrice.toFixed(priceDigits)}`}
                  </div>
                  <div className="text-[10px] font-mono-tabular text-slate-500">
                    pip {meta.pipSize}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
