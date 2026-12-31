import React, { useState, useEffect } from 'react';
import { Bell, BellRing, CheckCircle2, Sun, Volume2, X } from 'lucide-react';
import {
  ApiConfig,
  CalendarFeedProvider,
  Language,
  MarketFeedProvider,
} from '../../types/market';
import { ServerEnvStatus } from '../../services/marketFeed';
import { getTranslations } from '../../i18n/translations';
import {
  DeviceAlertPrefs,
  DeviceNotificationPermissionState,
  isAndroidBridgeAvailable,
  isWakeLockSupported,
  NOTIFICATION_CHANNELS,
  playDingSound,
  sendDeviceNotification,
} from '../../services/deviceAlerts';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface SettingsModalProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  isOpen: boolean;
  onClose: () => void;
  config: ApiConfig;
  serverStatus: ServerEnvStatus;
  onSaveConfig: (next: ApiConfig) => void;
  deviceAlertPrefs: DeviceAlertPrefs;
  onChangeDeviceAlertPrefs: (next: DeviceAlertPrefs) => void;
  wakeLockActive: boolean;
  notifPermission: DeviceNotificationPermissionState;
  onRequestNotifPermission: () => Promise<void>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  lang,
  onChangeLang,
  isOpen,
  onClose,
  config,
  serverStatus,
  onSaveConfig,
  deviceAlertPrefs,
  onChangeDeviceAlertPrefs,
  wakeLockActive,
  notifPermission,
  onRequestNotifPermission,
}) => {
  const t = getTranslations(lang);
  const [draft, setDraft] = useState<ApiConfig>(config);
  const wakeSupported = isWakeLockSupported();
  const bridgeActive = isAndroidBridgeAvailable();

  useEffect(() => {
    setDraft(config);
  }, [config, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    onClose();
  };

  const handleClearKeys = () => {
    setDraft({
      ...draft,
      twelvedataKey: '',
      polygonKey: '',
      finnhubKey: '',
      customCalendarUrl: '',
      customCalendarKey: '',
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <form
        onSubmit={handleSave}
        className="w-full sm:max-w-xl max-h-[90vh] flex flex-col bg-[#111622] border border-[#1E2638] rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#1E2638] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">{t.settingsTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-[#1A2234]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto terminal-scroll p-4 space-y-5 text-xs">
          {/* Language */}
          <div className="space-y-2">
            <label className="block font-semibold text-slate-200">{t.languageLabel}</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeLang('ms')}
                className={`min-h-[40px] px-3 py-2 rounded-md border font-medium transition-colors ${
                  lang === 'ms'
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-[#0B0E14] border-[#1E2638] text-slate-300 hover:text-white'
                }`}
              >
                Bahasa Melayu (Default)
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`min-h-[40px] px-3 py-2 rounded-md border font-medium transition-colors ${
                  lang === 'en'
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-[#0B0E14] border-[#1E2638] text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Always-On Display, Single "Ding" Bell & AndroidNotifier Device Notifications */}
          <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-white">{t.deviceAlertsSectionTitle}</h3>
              {bridgeActive && (
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-[10px] font-semibold text-emerald-300">
                  {t.androidBridgeActiveLabel}
                </span>
              )}
            </div>

            {/* Always-On Display (Screen Wake Lock) */}
            <div className="flex items-start justify-between gap-3 py-1">
              <div className="flex items-start gap-2.5 min-w-0">
                <Sun
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    deviceAlertPrefs.alwaysOnDisplay && wakeLockActive
                      ? 'text-amber-400'
                      : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-medium text-slate-100">{t.alwaysOnDisplayLabel}</span>
                    {!wakeSupported ? (
                      <span className="text-[10px] text-slate-500">({t.aodUnsupportedLabel})</span>
                    ) : wakeLockActive ? (
                      <span className="px-1.5 py-0.2 rounded bg-amber-500/15 border border-amber-400/40 text-[10px] font-semibold text-amber-300">
                        {t.aodActiveLabel}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-slate-400">{t.alwaysOnDisplayHint}</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={deviceAlertPrefs.alwaysOnDisplay}
                onClick={() =>
                  onChangeDeviceAlertPrefs({
                    ...deviceAlertPrefs,
                    alwaysOnDisplay: !deviceAlertPrefs.alwaysOnDisplay,
                  })
                }
                className={`relative w-10 h-6 rounded-full shrink-0 transition-colors ${
                  deviceAlertPrefs.alwaysOnDisplay ? 'bg-amber-500' : 'bg-[#1E2638]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                    deviceAlertPrefs.alwaysOnDisplay ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Single Bell "Ding" Sound */}
            <div className="flex items-start justify-between gap-3 py-1 border-t border-[#1E2638]/70 pt-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <Volume2
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    deviceAlertPrefs.dingSound ? 'text-blue-400' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <span className="font-medium text-slate-100 block">{t.dingSoundLabel}</span>
                  <p className="text-[11px] text-slate-400">{t.dingSoundHint}</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={deviceAlertPrefs.dingSound}
                onClick={() =>
                  onChangeDeviceAlertPrefs({
                    ...deviceAlertPrefs,
                    dingSound: !deviceAlertPrefs.dingSound,
                  })
                }
                className={`relative w-10 h-6 rounded-full shrink-0 transition-colors ${
                  deviceAlertPrefs.dingSound ? 'bg-blue-600' : 'bg-[#1E2638]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                    deviceAlertPrefs.dingSound ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Device Notifications (AndroidNotifier + NotificationChannel) */}
            <div className="space-y-2.5 border-t border-[#1E2638]/70 pt-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Bell
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      deviceAlertPrefs.deviceNotifications ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="font-medium text-slate-100 block">
                      {t.deviceNotificationsLabel}
                    </span>
                    <p className="text-[11px] text-slate-400">{t.deviceNotificationsHint}</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={deviceAlertPrefs.deviceNotifications}
                  onClick={() =>
                    onChangeDeviceAlertPrefs({
                      ...deviceAlertPrefs,
                      deviceNotifications: !deviceAlertPrefs.deviceNotifications,
                    })
                  }
                  className={`relative w-10 h-6 rounded-full shrink-0 transition-colors ${
                    deviceAlertPrefs.deviceNotifications ? 'bg-emerald-600' : 'bg-[#1E2638]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                      deviceAlertPrefs.deviceNotifications ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono-tabular">
                <span className="px-2 py-0.5 rounded bg-[#111622] border border-[#253047] text-slate-300">
                  Channel: {NOTIFICATION_CHANNELS.signals.id}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#111622] border border-[#253047] text-slate-300">
                  Channel: {NOTIFICATION_CHANNELS.calendar.id}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {notifPermission === 'granted' ? (
                  <span className="min-h-[34px] px-2.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t.notificationsAllowedLabel}</span>
                  </span>
                ) : notifPermission === 'denied' ? (
                  <span className="min-h-[34px] px-2.5 rounded-md bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px] font-semibold inline-flex items-center gap-1.5">
                    <span>{t.notificationsBlockedLabel}</span>
                  </span>
                ) : notifPermission === 'unsupported' ? (
                  <span className="min-h-[34px] px-2.5 rounded-md bg-[#111622] border border-[#253047] text-slate-400 text-[11px] inline-flex items-center gap-1.5">
                    <span>{t.notificationsUnsupportedLabel}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onRequestNotifPermission}
                    className="min-h-[34px] px-3 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>{t.allowNotificationsBtn}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    playDingSound();
                    void sendDeviceNotification({
                      channel: 'signals',
                      tag: `cartafx_test_${Date.now()}`,
                      title: t.testAlertTitle,
                      body: t.testAlertBody,
                      lang,
                    });
                  }}
                  className="min-h-[34px] px-3 rounded-md bg-[#161C2C] hover:bg-[#1E2638] border border-[#253047] text-slate-200 text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>{t.testAlertBtn}</span>
                </button>

                <PWAInstallButton lang={lang} />
              </div>
            </div>
          </div>

          {/* Market Data Feed Section */}
          <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
            <h3 className="text-xs font-semibold text-white">{t.marketFeedSection}</h3>

            <div>
              <span className="text-slate-400 block mb-1">{t.marketProviderLabel}</span>
              <select
                value={draft.marketProvider}
                onChange={(e) =>
                  setDraft({ ...draft, marketProvider: e.target.value as MarketFeedProvider })
                }
                className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
              >
                <option value="auto">{t.providerAuto}</option>
                <option value="public">{t.providerPublic}</option>
                <option value="twelvedata">{t.providerTwelveData}</option>
                <option value="polygon">{t.providerPolygon}</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-400">{t.twelvedataKeyLabel}</span>
                {serverStatus.envKeys.twelvedata && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    {t.envKeyActive}
                  </span>
                )}
              </div>
              <input
                type="password"
                value={draft.twelvedataKey}
                onChange={(e) => setDraft({ ...draft, twelvedataKey: e.target.value })}
                placeholder="Twelve Data API Key"
                className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-400">{t.polygonKeyLabel}</span>
                {serverStatus.envKeys.polygon && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    {t.envKeyActive}
                  </span>
                )}
              </div>
              <input
                type="password"
                value={draft.polygonKey}
                onChange={(e) => setDraft({ ...draft, polygonKey: e.target.value })}
                placeholder="Polygon API Key"
                className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
              />
            </div>
          </div>

          {/* Economic Calendar API Section */}
          <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
            <h3 className="text-xs font-semibold text-white">{t.calendarFeedSection}</h3>

            <div>
              <span className="text-slate-400 block mb-1">{t.calendarProviderLabel}</span>
              <select
                value={draft.calendarProvider}
                onChange={(e) =>
                  setDraft({ ...draft, calendarProvider: e.target.value as CalendarFeedProvider })
                }
                className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
              >
                <option value="public">{t.calProviderPublic}</option>
                <option value="finnhub">{t.calProviderFinnhub}</option>
                <option value="custom">{t.calProviderCustom}</option>
              </select>
            </div>

            {draft.calendarProvider === 'finnhub' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-slate-400">{t.finnhubKeyLabel}</span>
                  {serverStatus.envKeys.finnhub && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" />
                      {t.envKeyActive}
                    </span>
                  )}
                </div>
                <input
                  type="password"
                  value={draft.finnhubKey}
                  onChange={(e) => setDraft({ ...draft, finnhubKey: e.target.value })}
                  placeholder="Finnhub API Key"
                  className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                />
              </div>
            )}

            {draft.calendarProvider === 'custom' && (
              <>
                <div>
                  <span className="text-slate-400 block mb-1">{t.customCalUrlLabel}</span>
                  <input
                    type="url"
                    value={draft.customCalendarUrl}
                    onChange={(e) => setDraft({ ...draft, customCalendarUrl: e.target.value })}
                    placeholder="https://api.example.com/economic-calendar"
                    className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                  />
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">{t.customCalKeyLabel}</span>
                  <input
                    type="password"
                    value={draft.customCalendarKey}
                    onChange={(e) => setDraft({ ...draft, customCalendarKey: e.target.value })}
                    placeholder="Optional Bearer / X-API-Key"
                    className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                  />
                </div>
              </>
            )}

            <div className="pt-2 border-t border-[#1E2638]/70 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-300 font-medium">{t.preNewsLeadLabel}</span>
                <div className="flex items-center gap-1">
                  {[5, 15, 30].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDraft({ ...draft, preNewsLeadMinutes: mins })}
                      className={`px-2 py-1 rounded border text-[11px] font-mono-tabular transition-colors ${
                        (draft.preNewsLeadMinutes ?? 15) === mins
                          ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                          : 'bg-[#111622] border-[#1E2638] text-slate-400 hover:text-white'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                min={1}
                max={120}
                value={draft.preNewsLeadMinutes ?? 15}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    preNewsLeadMinutes: Math.max(1, Math.min(120, Number(e.target.value) || 15)),
                  })
                }
                className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
              />
              <p className="text-[11px] text-slate-400">{t.preNewsLeadHint}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#1E2638] bg-[#0F141F] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleClearKeys}
            className="min-h-[40px] px-3 py-2 rounded-md text-xs font-medium text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
          >
            {t.clearKeys}
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 rounded-md bg-[#161C2C] text-slate-200 text-xs font-medium hover:bg-[#1E2638]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-4 py-2 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-500"
            >
              {t.saveAndReconnect}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
