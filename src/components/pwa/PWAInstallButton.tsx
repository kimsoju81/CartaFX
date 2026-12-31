import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { Language } from '../../types/market';
import { usePWAInstall } from '../../services/pwaManager';

interface PWAInstallButtonProps {
  lang: Language;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang, compact = false }) => {
  const { canInstallNative, showIosGuide, isInstalled, promptInstall } = usePWAInstall();
  const [iosModalOpen, setIosModalOpen] = useState(false);

  if (isInstalled || (!canInstallNative && !showIosGuide)) {
    return null;
  }

  const label = lang === 'ms' ? 'Pasang' : 'Install';
  const ariaLabel =
    lang === 'ms'
      ? 'Pasang aplikasi Strategi Carta Bogel (SCB)'
      : 'Install Strategi Carta Bogel (SCB) app';

  const handleClick = async () => {
    if (canInstallNative) {
      await promptInstall();
    } else if (showIosGuide) {
      setIosModalOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        title={ariaLabel}
        aria-label={ariaLabel}
        className={
          compact
            ? 'min-w-[36px] min-h-[38px] px-2 rounded-md bg-amber-500/15 border border-amber-400/50 text-amber-300 hover:bg-amber-500/25 flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors shrink-0'
            : 'min-h-[38px] px-3 rounded-md bg-amber-500/20 border border-amber-400/60 text-amber-200 hover:bg-amber-500/30 flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors'
        }
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className={compact ? 'hidden xl:inline' : ''}>{label}</span>
      </button>

      {iosModalOpen && (
        <div className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-sm rounded-xl bg-[#111622] border border-[#2A354D] p-4 shadow-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">
                {lang === 'ms' ? 'Pasang SCB ke Skrin Utama' : 'Install SCB to Home Screen'}
              </h3>
              <button
                type="button"
                onClick={() => setIosModalOpen(false)}
                className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-[#1A2234]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-300 leading-relaxed">
              {lang === 'ms'
                ? 'Untuk melancarkan Strategi Carta Bogel (SCB) secara luar talian di iPhone/iPad:'
                : 'To launch Strategi Carta Bogel (SCB) offline on iPhone/iPad:'}
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-200">
              <li className="flex items-center gap-1.5">
                <Share className="w-3.5 h-3.5 text-blue-400 shrink-0 inline" />
                <span>
                  {lang === 'ms'
                    ? 'Tekan ikon Kongsi (Share) di bar Safari.'
                    : 'Tap the Share button in Safari.'}
                </span>
              </li>
              <li>
                {lang === 'ms'
                  ? 'Pilih "Add to Home Screen" (Tambah ke Skrin Utama).'
                  : 'Select "Add to Home Screen".'}
              </li>
              <li>
                {lang === 'ms' ? 'Tekan "Add" (Tambah).' : 'Tap "Add".'}
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setIosModalOpen(false)}
              className="w-full min-h-[38px] rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold"
            >
              {lang === 'ms' ? 'Faham' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
