import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface SyncManagerLike {
  register: (tag: string) => Promise<void>;
}

interface PeriodicSyncManagerLike {
  register: (tag: string, options: { minInterval: number }) => Promise<void>;
}

interface ExtendedServiceWorkerRegistration extends ServiceWorkerRegistration {
  sync?: SyncManagerLike;
  periodicSync?: PeriodicSyncManagerLike;
}

export function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isStandaloneMode());
  const isIos = isIosDevice();

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (choice.outcome === 'accepted') {
      setIsInstalled(true);
    }
    return choice.outcome;
  };

  return {
    canInstallNative: Boolean(deferredPrompt) && !isInstalled,
    showIosGuide: isIos && !isInstalled && !deferredPrompt,
    isInstalled,
    promptInstall,
  };
}

/**
 * Registers Background Sync tag so cached Buku SCB & widget metadata refresh
 * automatically once connectivity returns.
 */
export async function registerBackgroundSync(tag = 'scb-sync-queue'): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return false;
  try {
    const reg = (await navigator.serviceWorker.ready) as ExtendedServiceWorkerRegistration;
    if (reg.sync && typeof reg.sync.register === 'function') {
      await reg.sync.register(tag);
      return true;
    }
  } catch {
    // Browser doesn't support Background Sync or permission denied
  }
  return false;
}

/**
 * Registers Periodic Background Sync tag to keep offline book & widget snapshot updated.
 */
export async function registerPeriodicSync(
  tag = 'scb-refresh-data',
  minIntervalMs = 24 * 60 * 60 * 1000
): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return false;
  try {
    const reg = (await navigator.serviceWorker.ready) as ExtendedServiceWorkerRegistration;
    if (reg.periodicSync && typeof reg.periodicSync.register === 'function') {
      await reg.periodicSync.register(tag, { minInterval: minIntervalMs });
      return true;
    }
  } catch {
    // Periodic Background Sync unavailable or requires engagement score
  }
  return false;
}

/**
 * Parses deep-link / shortcut / protocol / share_target / note_taking launch query params.
 */
export interface LaunchAction {
  tab?: 'chart' | 'watchlist' | 'calendar' | 'signals' | 'book';
  sharedNote?: string;
}

export function parseLaunchAction(): LaunchAction {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get('tab');
  const actionParam = params.get('action');
  const protocolParam = params.get('protocol');
  const shareTitle = params.get('share_title') || '';
  const shareText = params.get('share_text') || '';
  const shareUrl = params.get('share_url') || '';

  const validTabs = new Set(['chart', 'watchlist', 'calendar', 'signals', 'book']);
  const result: LaunchAction = {};

  if (tabParam && validTabs.has(tabParam)) {
    result.tab = tabParam as LaunchAction['tab'];
  } else if (actionParam === 'new-note') {
    result.tab = 'book';
    result.sharedNote = 'Nota baharu SCB';
  } else if (protocolParam) {
    const clean = protocolParam.toLowerCase();
    if (clean.includes('signal') || clean.includes('isyarat')) result.tab = 'signals';
    else if (clean.includes('book') || clean.includes('buku')) result.tab = 'book';
    else if (clean.includes('calendar') || clean.includes('kalendar')) result.tab = 'calendar';
    else result.tab = 'chart';
  }

  const shareCombined = [shareTitle, shareText, shareUrl].filter(Boolean).join(' — ');
  if (shareCombined) {
    result.sharedNote = shareCombined;
    if (!result.tab) result.tab = 'book';
  }

  return result;
}
