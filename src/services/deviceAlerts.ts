import { Language } from '../types/market';

export interface DeviceAlertPrefs {
  alwaysOnDisplay: boolean;
  dingSound: boolean;
  deviceNotifications: boolean;
}

export const DEFAULT_DEVICE_ALERT_PREFS: DeviceAlertPrefs = {
  alwaysOnDisplay: true,
  dingSound: true,
  deviceNotifications: true,
};

export interface NotificationChannelConfig {
  id: string;
  nameMs: string;
  nameEn: string;
  descriptionMs: string;
  descriptionEn: string;
  importance: number; // Android NotificationManager.IMPORTANCE_HIGH = 4
}

export const NOTIFICATION_CHANNELS: Record<'signals' | 'calendar' | 'network', NotificationChannelConfig> = {
  signals: {
    id: 'cartafx_signals_channel',
    nameMs: 'Isyarat Dagangan',
    nameEn: 'Trading Signals',
    descriptionMs: 'Notifikasi isyarat BUY/SELL baharu walaupun aplikasi dibuka.',
    descriptionEn: 'Alerts for new BUY/SELL signals even while the app is open.',
    importance: 4,
  },
  calendar: {
    id: 'cartafx_calendar_channel',
    nameMs: 'Kalendar Ekonomi',
    nameEn: 'Economic Calendar',
    descriptionMs: 'Amaran berita ekonomi penting yang akan datang.',
    descriptionEn: 'Alerts for upcoming high-impact economic news events.',
    importance: 4,
  },
  network: {
    id: 'cartafx_network_channel',
    nameMs: 'Status Rangkaian',
    nameEn: 'Network Status',
    descriptionMs: 'Amaran apabila sambungan data/Wi-Fi terputus.',
    descriptionEn: 'Alerts when mobile data or Wi-Fi connection is lost.',
    importance: 4,
  },
};

export interface AndroidNotifierBridge {
  createNotificationChannel?: (
    channelId: string,
    name: string,
    description: string,
    importance: number
  ) => void;
  createChannel?: (
    channelId: string,
    name: string,
    description: string,
    importance: number
  ) => void;
  showNotification?: (
    id: string,
    channelId: string,
    title: string,
    body: string,
    importance: number
  ) => void;
  notify?: (title: string, body: string, channelId?: string) => void;
  requestPermission?: () => boolean | string | void;
  hasPermission?: () => boolean;
}

declare global {
  interface Window {
    AndroidNotifier?: AndroidNotifierBridge;
  }
}

export type DeviceNotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

let sharedAudioCtx: AudioContext | null = null;
let swRegistrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;
let notificationSeq = 1000;

function getAndroidNotifier(): AndroidNotifierBridge | null {
  if (typeof window === 'undefined') return null;
  return window.AndroidNotifier ?? null;
}

export function isAndroidBridgeAvailable(): boolean {
  return Boolean(getAndroidNotifier());
}

/**
 * Registers both Android NotificationChannels (Isyarat & Kalendar Ekonomi)
 * when running inside an Android WebView container exposing window.AndroidNotifier.
 */
export function initAndroidNotificationChannels(lang: Language = 'ms'): boolean {
  const bridge = getAndroidNotifier();
  if (!bridge) return false;

  const createFn = bridge.createNotificationChannel ?? bridge.createChannel;
  if (typeof createFn !== 'function') return false;

  try {
    Object.values(NOTIFICATION_CHANNELS).forEach((ch) => {
      createFn.call(
        bridge,
        ch.id,
        lang === 'ms' ? ch.nameMs : ch.nameEn,
        lang === 'ms' ? ch.descriptionMs : ch.descriptionEn,
        ch.importance
      );
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Registers the notification-only Service Worker used on mobile browsers (Chrome Android)
 * so notifications appear cleanly inside the OS notification shade.
 */
export function registerNotificationServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }
  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => reg)
      .catch(() => null);
  }
  return swRegistrationPromise;
}

export function getDeviceNotificationPermission(): DeviceNotificationPermissionState {
  if (typeof window === 'undefined') return 'unsupported';

  const bridge = getAndroidNotifier();
  if (bridge) {
    if (typeof bridge.hasPermission === 'function') {
      try {
        return bridge.hasPermission() ? 'granted' : 'default';
      } catch {
        return 'default';
      }
    }
    return 'granted';
  }

  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

/**
 * Prompts the user to allow notifications via AndroidNotifier bridge (if present)
 * and the standard Web Notification API.
 */
export async function requestDeviceNotificationPermission(
  lang: Language = 'ms'
): Promise<DeviceNotificationPermissionState> {
  if (typeof window === 'undefined') return 'unsupported';

  const bridge = getAndroidNotifier();
  if (bridge) {
    initAndroidNotificationChannels(lang);
    if (typeof bridge.requestPermission === 'function') {
      try {
        const res = bridge.requestPermission();
        if (res === true || res === 'granted') return 'granted';
        if (res === false || res === 'denied') return 'denied';
      } catch {
        // Fall through to Web Notification check
      }
    }
  }

  if (!('Notification' in window)) {
    return bridge ? 'granted' : 'unsupported';
  }

  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

/**
 * Unlocks Web Audio on first user interaction so mobile browsers allow the "ding" bell chime.
 */
export function unlockAlertAudio(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
  } catch {
    // Audio unavailable in this context
  }
}

/**
 * Plays a single crisp, pleasant metallic bell "ding" chime using Web Audio synthesis.
 */
export function playDingSound(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }

    const now = sharedAudioCtx.currentTime;

    // Fundamental bell tone (~1318.5 Hz = E6)
    const osc1 = sharedAudioCtx.createOscillator();
    const gain1 = sharedAudioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1318.5, now);
    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.exponentialRampToValueAtTime(0.28, now + 0.012);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    osc1.connect(gain1);
    gain1.connect(sharedAudioCtx.destination);
    osc1.start(now);
    osc1.stop(now + 0.75);

    // Subtle harmonic shimmer (2637 Hz = E7) for authentic single "ding"
    const osc2 = sharedAudioCtx.createOscillator();
    const gain2 = sharedAudioCtx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2637, now);
    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.exponentialRampToValueAtTime(0.11, now + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc2.connect(gain2);
    gain2.connect(sharedAudioCtx.destination);
    osc2.start(now);
    osc2.stop(now + 0.45);

    return true;
  } catch {
    return false;
  }
}

export interface SendDeviceNotificationOptions {
  channel: 'signals' | 'calendar' | 'network';
  tag: string;
  title: string;
  body: string;
  lang?: Language;
}

/**
 * Dispatches a notification to the Android notification shade even while the app runs in foreground.
 * Priority:
 *   1. Native window.AndroidNotifier bridge (with NotificationChannel)
 *   2. ServiceWorkerRegistration.showNotification (Chrome Android shade)
 *   3. Standard window.Notification API fallback
 */
export async function sendDeviceNotification(
  options: SendDeviceNotificationOptions
): Promise<boolean> {
  const ch = NOTIFICATION_CHANNELS[options.channel];
  const lang = options.lang ?? 'ms';
  let deliveredViaBridge = false;

  // 1. Native AndroidNotifier WebView bridge
  const bridge = getAndroidNotifier();
  if (bridge) {
    initAndroidNotificationChannels(lang);
    const id = String(++notificationSeq);
    try {
      if (typeof bridge.showNotification === 'function') {
        bridge.showNotification(id, ch.id, options.title, options.body, ch.importance);
        deliveredViaBridge = true;
      } else if (typeof bridge.notify === 'function') {
        bridge.notify(options.title, options.body, ch.id);
        deliveredViaBridge = true;
      }
    } catch {
      deliveredViaBridge = false;
    }
  }

  if (deliveredViaBridge) return true;

  // 2. Service Worker shade notification (works in Chrome Android even while tab is visible)
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const notifOptions: NotificationOptions = {
    body: options.body,
    tag: options.tag,
    renotify: true,
    requireInteraction: false,
    silent: true, // Our single bell "ding" handles sound cleanly without double-beeping
  } as NotificationOptions;

  try {
    const reg = await registerNotificationServiceWorker();
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(options.title, notifOptions);
      return true;
    }
  } catch {
    // Fallback to Notification constructor below
  }

  // 3. Direct Notification API fallback (desktop browsers)
  try {
    new Notification(options.title, notifOptions);
    return true;
  } catch {
    return false;
  }
}

export function isWakeLockSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    'wakeLock' in navigator &&
    typeof (navigator as Navigator & { wakeLock?: { request: unknown } }).wakeLock?.request ===
      'function'
  );
}
