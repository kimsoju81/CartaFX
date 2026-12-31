import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { Language, Timeframe } from '../../types/market';
import { TIMEFRAME_OPTIONS } from '../../services/marketFeed';
import {
  getOutcomeLimitForTimeframe,
  getSignalValidityDurationMs,
} from '../../indicators/signals/confluenceEngine';
import { getTranslations } from '../../i18n/translations';

interface TimeframeSelectorModalProps {
  lang: Language;
  isOpen: boolean;
  activeTimeframe: Timeframe;
  onSelectTimeframe: (tf: Timeframe) => void;
  onClose: () => void;
}

function formatValidityShort(durationMs: number, lang: Language): string {
  const totalSeconds = Math.round(durationMs / 1000);
  const hourUnit = lang === 'ms' ? 'j' : 'h';
  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }
  const totalMinutes = Math.floor(totalSeconds / 60);
  const remSeconds = totalSeconds % 60;
  if (totalMinutes < 60) {
    return remSeconds > 0 ? `${totalMinutes}m ${remSeconds}s` : `${totalMinutes}m`;
  }
  const totalHours = Math.floor(totalMinutes / 60);
  const remMinutes = totalMinutes % 60;
  return remMinutes > 0 ? `${totalHours}${hourUnit} ${remMinutes}m` : `${totalHours}${hourUnit}`;
}

export const TimeframeSelectorModal: React.FC<TimeframeSelectorModalProps> = ({
  lang,
  isOpen,
  activeTimeframe,
  onSelectTimeframe,
  onClose,
}) => {
  const t = getTranslations(lang);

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
      aria-label={t.selectTimeframeTitle}
    >
      <div
        className="w-full sm:max-w-sm max-h-[85vh] flex flex-col bg-[#111622] border border-[#1E2638] rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#1E2638] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white">{t.selectTimeframeTitle}</h2>
            <span className="text-[11px] font-mono-tabular px-1.5 py-0.5 rounded bg-[#0B0E14] border border-[#1E2638] text-slate-400">
              {TIMEFRAME_OPTIONS.length}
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

        {/* Chronological Timeframe List */}
        <div className="flex-1 overflow-y-auto terminal-scroll divide-y divide-[#1E2638]/60 pb-3">
          {TIMEFRAME_OPTIONS.map((item) => {
            const isActive = activeTimeframe === item.id;
            const validityLabel = formatValidityShort(getSignalValidityDurationMs(item.id), lang);
            const fifoLimit = getOutcomeLimitForTimeframe(item.id);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTimeframe(item.id);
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
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span
                      className={`text-sm font-mono-tabular font-semibold whitespace-nowrap ${
                        isActive ? 'text-white' : 'text-slate-100'
                      }`}
                    >
                      {item.id}
                    </span>
                    <span className="text-xs text-slate-400 truncate">
                      {lang === 'ms' ? item.labelMs : item.labelEn}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[11px] font-mono-tabular text-slate-300">
                    {lang === 'ms' ? `Sah ${validityLabel}` : `Valid ${validityLabel}`}
                  </div>
                  <div className="text-[10px] font-mono-tabular text-slate-500">
                    FIFO {fifoLimit}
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
