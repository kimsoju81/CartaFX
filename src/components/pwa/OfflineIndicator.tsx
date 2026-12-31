import React from 'react';
import { WifiOff } from 'lucide-react';
import { Language } from '../../types/market';
import { useOnlineStatus } from '../../services/pwaManager';

interface OfflineIndicatorProps {
  lang: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="shrink-0 px-3 py-1.5 bg-amber-500/15 border-b border-amber-500/40 text-amber-200 text-[11px] flex items-center justify-center gap-2"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0 text-amber-400" />
      <span className="truncate">
        {lang === 'ms'
          ? 'Mod Luar Talian — Aset tempatan & Buku SCB (IndexedDB) sedia dibuka tanpa internet.'
          : 'Offline Mode — Cached assets & Buku SCB (IndexedDB) are available without internet.'}
      </span>
    </div>
  );
};
