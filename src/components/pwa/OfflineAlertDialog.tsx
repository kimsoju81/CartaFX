import React, { useCallback, useEffect, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { Language } from '../../types/market';
import { useOnlineStatus } from '../../services/pwaManager';
import { playDingSound, sendDeviceNotification } from '../../services/deviceAlerts';

const CONTINUOUS_OFFLINE_MS = 30_000;

interface OfflineAlertDialogProps {
  lang: Language;
  dingEnabled: boolean;
  notificationsEnabled: boolean;
}

export const OfflineAlertDialog: React.FC<OfflineAlertDialogProps> = ({
  lang,
  dingEnabled,
  notificationsEnabled,
}) => {
  const isOnline = useOnlineStatus();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const retryTimerRef = useRef<number | null>(null);
  const prevOnlineRef = useRef<boolean | null>(null);
  const dingEnabledRef = useRef<boolean>(dingEnabled);
  const notificationsEnabledRef = useRef<boolean>(notificationsEnabled);
  const langRef = useRef<Language>(lang);

  useEffect(() => {
    dingEnabledRef.current = dingEnabled;
  }, [dingEnabled]);

  useEffect(() => {
    notificationsEnabledRef.current = notificationsEnabled;
  }, [notificationsEnabled]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  const triggerOfflineAlert = useCallback(() => {
    setIsOpen(true);

    if (dingEnabledRef.current) {
      playDingSound();
    }

    if (notificationsEnabledRef.current) {
      const currentLang = langRef.current;
      void sendDeviceNotification({
        channel: 'network',
        tag: `scb_offline_${Date.now()}`,
        title: currentLang === 'ms' ? 'Sambungan Internet Terputus' : 'Internet Disconnected',
        body:
          currentLang === 'ms'
            ? 'Data tidak tepat kerana data/wifi terputus'
            : 'Inaccurate data because mobile data/Wi-Fi is disconnected',
        lang: currentLang,
      });
    }
  }, []);

  // Track continuous online/offline transitions
  useEffect(() => {
    const wasOnline = prevOnlineRef.current;
    prevOnlineRef.current = isOnline;

    if (!isOnline) {
      // Newly disconnected (or mounted while already offline): show dialog & send notification immediately
      if (wasOnline === null || wasOnline === true) {
        clearRetryTimer();
        triggerOfflineAlert();
      }
      return;
    }

    // Reconnected: immediately cancel the 30s timer and close any open disconnect dialog
    clearRetryTimer();
    setIsOpen(false);
  }, [isOnline, clearRetryTimer, triggerOfflineAlert]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      clearRetryTimer();
    };
  }, [clearRetryTimer]);

  const handleOkClick = () => {
    setIsOpen(false);
    clearRetryTimer();

    // Re-show ONLY after 30 continuous seconds without internet
    if (!navigator.onLine) {
      retryTimerRef.current = window.setTimeout(() => {
        retryTimerRef.current = null;
        if (!navigator.onLine) {
          triggerOfflineAlert();
        }
      }, CONTINUOUS_OFFLINE_MS);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="offline-alert-title"
      aria-describedby="offline-alert-desc"
    >
      <div className="w-full max-w-sm rounded-xl bg-[#111622] border border-rose-500/50 shadow-2xl p-5 space-y-4 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/40 flex items-center justify-center">
          <WifiOff className="w-6 h-6 text-rose-400" />
        </div>

        <div className="space-y-1.5">
          <h2 id="offline-alert-title" className="text-sm font-semibold text-white">
            {lang === 'ms' ? 'Sambungan Terputus' : 'Connection Lost'}
          </h2>
          <p id="offline-alert-desc" className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {lang === 'ms'
              ? 'Data tidak tepat kerana data/wifi terputus'
              : 'Inaccurate data because mobile data/Wi-Fi is disconnected'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOkClick}
          className="w-full min-h-[42px] rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          OK
        </button>
      </div>
    </div>
  );
};
