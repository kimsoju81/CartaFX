import React, { useState } from 'react';
import { X, Plus, Trash2, RotateCcw } from 'lucide-react';
import {
  Candle,
  CoreIndicatorSettings,
  Language,
  PriceSource,
} from '../../types/market';
import { DEFAULT_CORE_INDICATOR_SETTINGS } from '../../indicators/core';
import {
  CustomIndicatorPlugin,
  CustomIndicatorRegistry,
  CustomIndicatorTarget,
  STARTER_TEMPLATE_CODE,
} from '../../indicators/custom/CustomIndicatorRegistry';
import { getTranslations } from '../../i18n/translations';

interface IndicatorsModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  settings: CoreIndicatorSettings;
  onChangeSettings: (next: CoreIndicatorSettings) => void;
  customPlugins: CustomIndicatorPlugin[];
  onCustomPluginsChange: () => void;
  candles: Candle[];
}

const SOURCES: PriceSource[] = ['close', 'open', 'high', 'low', 'hl2', 'hlc3', 'ohlc4'];

export const IndicatorsModal: React.FC<IndicatorsModalProps> = ({
  lang,
  isOpen,
  onClose,
  settings,
  onChangeSettings,
  customPlugins,
  onCustomPluginsChange,
  candles,
}) => {
  const t = getTranslations(lang);
  const [activeTab, setActiveTab] = useState<'core' | 'scb' | 'custom'>('core');

  // New custom JS formula form
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState<CustomIndicatorTarget>('overlay');
  const [newParamsJson, setNewParamsJson] = useState('{\n  "period": 20,\n  "upperColor": "#06B6D4"\n}');
  const [newFormula, setNewFormula] = useState(STARTER_TEMPLATE_CODE);
  const [formulaError, setFormulaError] = useState<string | null>(null);

  if (!isOpen) return null;

  const updateSection = <K extends keyof CoreIndicatorSettings>(
    key: K,
    patch: Partial<CoreIndicatorSettings[K]>
  ) => {
    onChangeSettings({
      ...settings,
      [key]: { ...settings[key], ...patch },
    });
  };

  const handleSaveCustomFormula = (e: React.FormEvent) => {
    e.preventDefault();
    setFormulaError(null);
    if (!newName.trim()) {
      setFormulaError('Sila masukkan nama penunjuk.');
      return;
    }
    try {
      const parsedParams = JSON.parse(newParamsJson || '{}') as Record<string, number | string>;
      CustomIndicatorRegistry.registerFormulaPlugin({
        name: newName,
        target: newTarget,
        params: parsedParams,
        formulaCode: newFormula,
        sampleCandles: candles,
      });
      onCustomPluginsChange();
      setNewName('');
    } catch (err) {
      setFormulaError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-2xl max-h-[90vh] flex flex-col bg-[#111622] border border-[#1E2638] rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#1E2638] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">{t.indicators}</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-[#1A2234]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="shrink-0 min-h-[48px] px-3 sm:px-4 border-b border-[#1E2638] flex items-stretch gap-1 sm:gap-2 bg-[#0F141F] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('core')}
            className={`min-h-[46px] px-3 py-2.5 flex items-center text-xs leading-snug font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'core'
                ? 'border-blue-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.coreIndicatorsTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('scb')}
            className={`min-h-[46px] px-3 py-2.5 flex items-center text-xs leading-snug font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'scb'
                ? 'border-blue-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.scbIndicatorsTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`min-h-[46px] px-3 py-2.5 flex items-center text-xs leading-snug font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'custom'
                ? 'border-blue-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.customIndicatorsTab}
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto terminal-scroll p-4 space-y-4">
          {activeTab === 'core' ? (
            <>
              {/* 1. Moving Average */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.ma.enabled}
                      onChange={(e) => updateSection('ma', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">1. Moving Average (SMA / EMA / LWMA)</span>
                  </label>
                  <input
                    type="color"
                    value={settings.ma.color}
                    onChange={(e) => updateSection('ma', { color: e.target.value })}
                    className="w-7 h-7 rounded bg-transparent border border-[#1E2638] cursor-pointer"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.type}</span>
                    <select
                      value={settings.ma.type}
                      onChange={(e) =>
                        updateSection('ma', { type: e.target.value as 'SMA' | 'EMA' | 'LWMA' })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      <option value="EMA">EMA</option>
                      <option value="SMA">SMA</option>
                      <option value="LWMA">LWMA</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.period}</span>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={settings.ma.period}
                      onChange={(e) => updateSection('ma', { period: Math.max(1, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.source}</span>
                    <select
                      value={settings.ma.source}
                      onChange={(e) => updateSection('ma', { source: e.target.value as PriceSource })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      {SOURCES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-[#1E2638]/60">
                  <span className="text-slate-400">{t.maBookNote}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateSection('ma', { type: 'EMA', period: 20, source: 'close' })}
                      className={`px-2 py-1 rounded border font-mono-tabular transition-colors ${
                        settings.ma.type === 'EMA' && settings.ma.period === 20
                          ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                          : 'bg-[#111622] border-[#1E2638] text-slate-300 hover:text-white'
                      }`}
                    >
                      EMA 20
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSection('ma', { type: 'LWMA', period: 5, source: 'close' })}
                      className={`px-2 py-1 rounded border font-mono-tabular transition-colors ${
                        settings.ma.type === 'LWMA' && settings.ma.period === 5
                          ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                          : 'bg-[#111622] border-[#1E2638] text-slate-300 hover:text-white'
                      }`}
                    >
                      LWMA 5
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. RSI */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.rsi.enabled}
                      onChange={(e) => updateSection('rsi', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">2. Relative Strength Index (RSI)</span>
                  </label>
                  <input
                    type="color"
                    value={settings.rsi.color}
                    onChange={(e) => updateSection('rsi', { color: e.target.value })}
                    className="w-7 h-7 rounded bg-transparent border border-[#1E2638] cursor-pointer"
                  />
                </div>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.period}</span>
                    <input
                      type="number"
                      min={2}
                      max={100}
                      value={settings.rsi.period}
                      onChange={(e) => updateSection('rsi', { period: Math.max(2, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.source}</span>
                    <select
                      value={settings.rsi.source}
                      onChange={(e) => updateSection('rsi', { source: e.target.value as PriceSource })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      {SOURCES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.overbought}</span>
                    <input
                      type="number"
                      value={settings.rsi.overbought}
                      onChange={(e) => updateSection('rsi', { overbought: Number(e.target.value) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.oversold}</span>
                    <input
                      type="number"
                      value={settings.rsi.oversold}
                      onChange={(e) => updateSection('rsi', { oversold: Number(e.target.value) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                </div>
              </div>

              {/* 3. MACD */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.macd.enabled}
                      onChange={(e) => updateSection('macd', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      3. MACD ({settings.macd.fastPeriod}, {settings.macd.slowPeriod}, {settings.macd.signalPeriod})
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.macd.macdColor}
                      onChange={(e) => updateSection('macd', { macdColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.macd.signalColor}
                      onChange={(e) => updateSection('macd', { signalColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.fast}</span>
                    <input
                      type="number"
                      min={2}
                      value={settings.macd.fastPeriod}
                      onChange={(e) => updateSection('macd', { fastPeriod: Math.max(2, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.slow}</span>
                    <input
                      type="number"
                      min={2}
                      value={settings.macd.slowPeriod}
                      onChange={(e) => updateSection('macd', { slowPeriod: Math.max(2, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.signal}</span>
                    <input
                      type="number"
                      min={1}
                      value={settings.macd.signalPeriod}
                      onChange={(e) => updateSection('macd', { signalPeriod: Math.max(1, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] pt-1 border-t border-[#1E2638]/60">
                  <span className="text-slate-400 mr-1">{t.quickPreset}:</span>
                  {(
                    [
                      { fast: 5, slow: 13, signal: 2, label: '5, 13, 2 (SCB)' },
                      { fast: 12, slow: 26, signal: 5, label: '12, 26, 5' },
                      { fast: 12, slow: 26, signal: 9, label: '12, 26, 9' },
                      { fast: 30, slow: 60, signal: 30, label: '30, 60, 30' },
                    ] as const
                  ).map((preset) => {
                    const isActive =
                      settings.macd.fastPeriod === preset.fast &&
                      settings.macd.slowPeriod === preset.slow &&
                      settings.macd.signalPeriod === preset.signal;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          updateSection('macd', {
                            fastPeriod: preset.fast,
                            slowPeriod: preset.slow,
                            signalPeriod: preset.signal,
                          })
                        }
                        className={`min-h-[30px] px-2 py-1 rounded border font-mono-tabular transition-colors ${
                          isActive
                            ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                            : 'bg-[#111622] border-[#1E2638] text-slate-300 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Bollinger Bands */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.bb.enabled}
                      onChange={(e) => updateSection('bb', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">4. Bollinger Bands</span>
                  </label>
                  <input
                    type="color"
                    value={settings.bb.upperColor}
                    onChange={(e) =>
                      updateSection('bb', {
                        upperColor: e.target.value,
                        lowerColor: e.target.value,
                      })
                    }
                    className="w-7 h-7 rounded bg-transparent border border-[#1E2638]"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.period}</span>
                    <input
                      type="number"
                      min={2}
                      value={settings.bb.period}
                      onChange={(e) => updateSection('bb', { period: Math.max(2, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.stdDev}</span>
                    <input
                      type="number"
                      step={0.5}
                      min={0.5}
                      value={settings.bb.stdDev}
                      onChange={(e) => updateSection('bb', { stdDev: Math.max(0.5, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.source}</span>
                    <select
                      value={settings.bb.source}
                      onChange={(e) => updateSection('bb', { source: e.target.value as PriceSource })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      {SOURCES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 5. Stochastic Oscillator */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.stoch.enabled}
                      onChange={(e) => updateSection('stoch', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">5. Stochastic Oscillator (%K, %D)</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.stoch.kColor}
                      onChange={(e) => updateSection('stoch', { kColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.stoch.dColor}
                      onChange={(e) => updateSection('stoch', { dColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">%K {t.period}</span>
                    <input
                      type="number"
                      min={2}
                      value={settings.stoch.kPeriod}
                      onChange={(e) => updateSection('stoch', { kPeriod: Math.max(2, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">%K Smooth</span>
                    <input
                      type="number"
                      min={1}
                      value={settings.stoch.kSmooth}
                      onChange={(e) => updateSection('stoch', { kSmooth: Math.max(1, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">%D {t.period}</span>
                    <input
                      type="number"
                      min={1}
                      value={settings.stoch.dPeriod}
                      onChange={(e) => updateSection('stoch', { dPeriod: Math.max(1, Number(e.target.value)) })}
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.methodLabel}</span>
                    <select
                      value={settings.stoch.method || 'SMA'}
                      onChange={(e) =>
                        updateSection('stoch', { method: e.target.value as 'SMA' | 'EMA' })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      <option value="SMA">SMA</option>
                      <option value="EMA">EMA</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-[#1E2638]/60">
                  <span className="text-slate-400">{t.stochBookNote}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateSection('stoch', { kPeriod: 14, kSmooth: 3, dPeriod: 3, method: 'SMA' })
                      }
                      className={`px-2 py-1 rounded border font-mono-tabular transition-colors ${
                        settings.stoch.kPeriod === 14 &&
                        settings.stoch.kSmooth === 3 &&
                        settings.stoch.dPeriod === 3
                          ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                          : 'bg-[#111622] border-[#1E2638] text-slate-300 hover:text-white'
                      }`}
                    >
                      14, 3, 3 (SMA)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSection('stoch', { kPeriod: 13, kSmooth: 5, dPeriod: 5, method: 'EMA' })
                      }
                      className={`px-2 py-1 rounded border font-mono-tabular transition-colors ${
                        settings.stoch.kPeriod === 13 &&
                        settings.stoch.kSmooth === 5 &&
                        settings.stoch.dPeriod === 5 &&
                        settings.stoch.method === 'EMA'
                          ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                          : 'bg-[#111622] border-[#1E2638] text-slate-300 hover:text-white'
                      }`}
                    >
                      13, 5, 5 (EMA SCB)
                    </button>
                  </div>
                </div>
              </div>

              {/* 6. Average True Range (ATR) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.atr.enabled}
                      onChange={(e) => updateSection('atr', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">6. Average True Range (ATR)</span>
                  </label>
                  <input
                    type="color"
                    value={settings.atr.color}
                    onChange={(e) => updateSection('atr', { color: e.target.value })}
                    className="w-7 h-7 rounded bg-transparent border border-[#1E2638]"
                  />
                </div>
                <div className="w-32 text-xs">
                  <span className="text-slate-400 block mb-1">{t.period}</span>
                  <input
                    type="number"
                    min={1}
                    value={settings.atr.period}
                    onChange={(e) => updateSection('atr', { period: Math.max(1, Number(e.target.value)) })}
                    className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                  />
                </div>
              </div>

              {/* 7. Ichimoku Cloud */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.ichimoku.enabled}
                      onChange={(e) => updateSection('ichimoku', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">7. Ichimoku Cloud</span>
                  </label>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.tenkan}</span>
                    <input
                      type="number"
                      min={2}
                      value={settings.ichimoku.tenkanPeriod}
                      onChange={(e) =>
                        updateSection('ichimoku', { tenkanPeriod: Math.max(2, Number(e.target.value)) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.kijun}</span>
                    <input
                      type="number"
                      min={2}
                      value={settings.ichimoku.kijunPeriod}
                      onChange={(e) =>
                        updateSection('ichimoku', { kijunPeriod: Math.max(2, Number(e.target.value)) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.senkouB}</span>
                    <input
                      type="number"
                      min={2}
                      value={settings.ichimoku.senkouBPeriod}
                      onChange={(e) =>
                        updateSection('ichimoku', { senkouBPeriod: Math.max(2, Number(e.target.value)) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.displacement}</span>
                    <input
                      type="number"
                      min={1}
                      value={settings.ichimoku.displacement}
                      onChange={(e) =>
                        updateSection('ichimoku', { displacement: Math.max(1, Number(e.target.value)) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                </div>
              </div>

              {/* 8. Alligator (3 EMA Preset) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.alligator?.enabled ?? false}
                      onChange={(e) => updateSection('alligator', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">8. Alligator (3 EMA Preset)</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      title={t.jawsPeriod}
                      value={settings.alligator?.jawsColor ?? '#EF4444'}
                      onChange={(e) => updateSection('alligator', { jawsColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      title={t.lipsPeriod}
                      value={settings.alligator?.lipsColor ?? '#3B82F6'}
                      onChange={(e) => updateSection('alligator', { lipsColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      title={t.teethPeriod}
                      value={settings.alligator?.teethColor ?? '#10B981'}
                      onChange={(e) => updateSection('alligator', { teethColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.jawsPeriod}</span>
                    <input
                      type="number"
                      min={2}
                      value={settings.alligator?.jawsPeriod ?? 50}
                      onChange={(e) =>
                        updateSection('alligator', { jawsPeriod: Math.max(2, Number(e.target.value)) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.lipsPeriod}</span>
                    <input
                      type="number"
                      min={2}
                      value={settings.alligator?.lipsPeriod ?? 13}
                      onChange={(e) =>
                        updateSection('alligator', { lipsPeriod: Math.max(2, Number(e.target.value)) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.teethPeriod}</span>
                    <input
                      type="number"
                      min={1}
                      value={settings.alligator?.teethPeriod ?? 4}
                      onChange={(e) =>
                        updateSection('alligator', { teethPeriod: Math.max(1, Number(e.target.value)) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.shiftLabel}</span>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={settings.alligator?.shift ?? 0}
                      onChange={(e) =>
                        updateSection('alligator', { shift: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.methodLabel}</span>
                    <select
                      value={settings.alligator?.method ?? 'EMA'}
                      onChange={(e) =>
                        updateSection('alligator', {
                          method: e.target.value as 'EMA' | 'SMA' | 'LWMA',
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      <option value="EMA">EMA</option>
                      <option value="SMA">SMA</option>
                      <option value="LWMA">LWMA</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.source}</span>
                    <select
                      value={settings.alligator?.source ?? 'close'}
                      onChange={(e) =>
                        updateSection('alligator', { source: e.target.value as PriceSource })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      {SOURCES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={settings.alligator?.showSignals ?? true}
                    onChange={(e) => updateSection('alligator', { showSignals: e.target.checked })}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span>{t.signalOverlayLabel}</span>
                </label>
              </div>

              {/* 9. Fibonacci (Auto-Retracement H1/Daily) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.autoFib?.enabled ?? false}
                      onChange={(e) => updateSection('autoFib', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      9. Fibonacci (Auto-Retracement H1/Daily)
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.autoFib?.lineColor ?? '#38BDF8'}
                      onChange={(e) => updateSection('autoFib', { lineColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.autoFib?.pivotColor ?? '#FACC15'}
                      onChange={(e) => updateSection('autoFib', { pivotColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.lookbackDaysLabel}</span>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={settings.autoFib?.lookbackDays ?? 1}
                      onChange={(e) =>
                        updateSection('autoFib', { lookbackDays: Math.max(1, Number(e.target.value)) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.fibOrientationLabel}</span>
                    <select
                      value={settings.autoFib?.orientation ?? 'low_to_high'}
                      onChange={(e) =>
                        updateSection('autoFib', {
                          orientation: e.target.value as 'low_to_high' | 'high_to_low',
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      <option value="low_to_high">{t.fibLowToHigh}</option>
                      <option value="high_to_low">{t.fibHighToLow}</option>
                    </select>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoFib?.showExtensions ?? true}
                    onChange={(e) => updateSection('autoFib', { showExtensions: e.target.checked })}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span>{t.showExtensionsLabel}</span>
                </label>
              </div>

              {/* 10. Serampang Andrews (Andrews' Pitchfork / AML) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.andrewsPitchfork?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('andrewsPitchfork', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      10. Serampang Andrews (Pitchfork / AML)
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.andrewsPitchfork?.medianColor ?? '#F59E0B'}
                      onChange={(e) =>
                        updateSection('andrewsPitchfork', { medianColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.andrewsPitchfork?.upperColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('andrewsPitchfork', { upperColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.andrewsPitchfork?.lowerColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('andrewsPitchfork', { lowerColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.lookbackValueLabel}</span>
                    <input
                      type="number"
                      min={1}
                      max={300}
                      value={settings.andrewsPitchfork?.lookbackValue ?? 3}
                      onChange={(e) =>
                        updateSection('andrewsPitchfork', {
                          lookbackValue: Math.max(1, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.lookbackUnitLabel}</span>
                    <select
                      value={settings.andrewsPitchfork?.lookbackUnit ?? 'days'}
                      onChange={(e) =>
                        updateSection('andrewsPitchfork', {
                          lookbackUnit: e.target.value as 'days' | 'bars',
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      <option value="days">{t.unitDays}</option>
                      <option value="bars">{t.unitBars}</option>
                    </select>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.andrewsPitchfork?.showChannel ?? true}
                    onChange={(e) =>
                      updateSection('andrewsPitchfork', { showChannel: e.target.checked })
                    }
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span>{t.showChannelLabel}</span>
                </label>
              </div>
            </>
          ) : activeTab === 'scb' ? (
            <>
              {/* 8. Asas Dagang Jurang (Gap Trading) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.gapTrading.enabled}
                      onChange={(e) => updateSection('gapTrading', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      1. Asas Dagang Jurang (Gap Trading)
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.gapTrading.buyColor}
                      onChange={(e) => updateSection('gapTrading', { buyColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.gapTrading.sellColor}
                      onChange={(e) => updateSection('gapTrading', { sellColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">
                      {t.minGapPips} ({settings.gapTrading.minGapPips})
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={70}
                      step={5}
                      value={settings.gapTrading.minGapPips}
                      onChange={(e) =>
                        updateSection('gapTrading', { minGapPips: Number(e.target.value) })
                      }
                      className="w-full h-9 accent-blue-600 cursor-pointer"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.slDivisor}</span>
                    <select
                      value={settings.gapTrading.slDivisor}
                      onChange={(e) =>
                        updateSection('gapTrading', {
                          slDivisor: Number(e.target.value) === 3 ? 3 : 2,
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      <option value={2}>{t.slHalf}</option>
                      <option value={3}>{t.slThird}</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 9. Bar Ahad (Sunday Bar) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.sundayBar.enabled}
                      onChange={(e) => updateSection('sundayBar', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      2. Bar Ahad (Sunday Bar)
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.sundayBar.buyColor}
                      onChange={(e) => updateSection('sundayBar', { buyColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.sundayBar.sellColor}
                      onChange={(e) => updateSection('sundayBar', { sellColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.minRangePips}</span>
                    <input
                      type="number"
                      min={10}
                      value={settings.sundayBar.minRangePips}
                      onChange={(e) =>
                        updateSection('sundayBar', {
                          minRangePips: Math.max(10, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.entryOffsetPips}</span>
                    <input
                      type="number"
                      min={1}
                      value={settings.sundayBar.entryOffsetPips}
                      onChange={(e) =>
                        updateSection('sundayBar', {
                          entryOffsetPips: Math.max(1, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.tpPips}</span>
                    <input
                      type="number"
                      min={5}
                      value={settings.sundayBar.tpPips}
                      onChange={(e) =>
                        updateSection('sundayBar', {
                          tpPips: Math.max(5, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </div>
                </div>
              </div>

              {/* 10. Strategi Pemusatan (Pivot H1) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.pivotH1.enabled}
                      onChange={(e) => updateSection('pivotH1', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      3. Strategi Pemusatan (Pivot H1)
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      title="Pivot (P)"
                      value={settings.pivotH1.pivotColor}
                      onChange={(e) => updateSection('pivotH1', { pivotColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      title="R1–R3"
                      value={settings.pivotH1.resColor}
                      onChange={(e) => updateSection('pivotH1', { resColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      title="S1–S3"
                      value={settings.pivotH1.supColor}
                      onChange={(e) => updateSection('pivotH1', { supColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
              </div>

              {/* 11. Letusan Kembar Tiga (Triple Break Out) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.tripleBreakout.enabled}
                      onChange={(e) => updateSection('tripleBreakout', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      4. Letusan Kembar Tiga (Triple Break Out)
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      title="ABO"
                      value={settings.tripleBreakout.aboColor}
                      onChange={(e) => updateSection('tripleBreakout', { aboColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      title="LBO"
                      value={settings.tripleBreakout.lboColor}
                      onChange={(e) => updateSection('tripleBreakout', { lboColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      title="USBO"
                      value={settings.tripleBreakout.usboColor}
                      onChange={(e) => updateSection('tripleBreakout', { usboColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="text-[11px] text-slate-400">
                  ABO (05:00–08:00 MYT) · LBO (10:00–13:00 MYT) · USBO (17:00–19:59 MYT)
                </div>
              </div>

              {/* 12. Letusan Asia (ABO) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.asianBreakout.enabled}
                      onChange={(e) => updateSection('asianBreakout', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      5. Letusan Asia (ABO)
                    </span>
                  </label>
                  <input
                    type="color"
                    value={settings.asianBreakout.boxColor}
                    onChange={(e) => updateSection('asianBreakout', { boxColor: e.target.value })}
                    className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                  />
                </div>
                <div className="w-44 text-xs">
                  <span className="text-slate-400 block mb-1">{t.minRangePips}</span>
                  <input
                    type="number"
                    min={5}
                    value={settings.asianBreakout.minRangePips}
                    onChange={(e) =>
                      updateSection('asianBreakout', {
                        minRangePips: Math.max(5, Number(e.target.value)),
                      })
                    }
                    className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                  />
                </div>
              </div>

              {/* 13. Letusan London (LBO) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.londonBreakout.enabled}
                      onChange={(e) => updateSection('londonBreakout', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      6. Letusan London (LBO)
                    </span>
                  </label>
                  <input
                    type="color"
                    value={settings.londonBreakout.boxColor}
                    onChange={(e) => updateSection('londonBreakout', { boxColor: e.target.value })}
                    className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                  />
                </div>
                <div className="w-44 text-xs">
                  <span className="text-slate-400 block mb-1">{t.minRangePips}</span>
                  <input
                    type="number"
                    min={5}
                    value={settings.londonBreakout.minRangePips}
                    onChange={(e) =>
                      updateSection('londonBreakout', {
                        minRangePips: Math.max(5, Number(e.target.value)),
                      })
                    }
                    className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                  />
                </div>
              </div>

              {/* 14. Letusan Amerika (USBO) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.usBreakout?.enabled ?? false}
                      onChange={(e) => updateSection('usBreakout', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        7. Letusan Amerika (USBO)
                      </span>
                      <span className="text-[11px] text-slate-400">
                        12:00–14:59 Masa Carta (17:00–19:59 MYT)
                      </span>
                    </div>
                  </label>
                  <input
                    type="color"
                    value={settings.usBreakout?.boxColor ?? '#EF4444'}
                    onChange={(e) => updateSection('usBreakout', { boxColor: e.target.value })}
                    className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.minRangePips}</span>
                    <input
                      type="number"
                      min={5}
                      value={settings.usBreakout?.minRangePips ?? 15}
                      onChange={(e) =>
                        updateSection('usBreakout', {
                          minRangePips: Math.max(5, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.slLevelLabel}</span>
                    <select
                      value={settings.usBreakout?.slLevel ?? '0'}
                      onChange={(e) =>
                        updateSection('usBreakout', {
                          slLevel: e.target.value as '0' | '50',
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    >
                      <option value="0">0.0</option>
                      <option value="50">50.0 (Pivot)</option>
                    </select>
                  </label>
                </div>
              </div>

              {/* 15. Kaedah Senandung Semalam */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.senandungSemalam?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('senandungSemalam', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">
                      8. Kaedah Senandung Semalam
                    </span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.senandungSemalam?.buyColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('senandungSemalam', { buyColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.senandungSemalam?.sellColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('senandungSemalam', { sellColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="w-44 text-xs">
                  <span className="text-slate-400 block mb-1">{t.tpPips}</span>
                  <input
                    type="number"
                    min={5}
                    value={settings.senandungSemalam?.tpPips ?? 25}
                    onChange={(e) =>
                      updateSection('senandungSemalam', {
                        tpPips: Math.max(5, Number(e.target.value)),
                      })
                    }
                    className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                  />
                </div>
              </div>

              {/* 16. Kaedah 150 */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.kaedah150?.enabled ?? false}
                      onChange={(e) => updateSection('kaedah150', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-white">9. Kaedah 150</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.kaedah150?.buyColor ?? '#10B981'}
                      onChange={(e) => updateSection('kaedah150', { buyColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.kaedah150?.sellColor ?? '#EF4444'}
                      onChange={(e) => updateSection('kaedah150', { sellColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.minRangePips}</span>
                    <input
                      type="number"
                      min={50}
                      value={settings.kaedah150?.minRangePips ?? 150}
                      onChange={(e) =>
                        updateSection('kaedah150', {
                          minRangePips: Math.max(50, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpPips} (10–30)</span>
                    <input
                      type="number"
                      min={10}
                      max={30}
                      value={settings.kaedah150?.tpPips ?? 20}
                      onChange={(e) =>
                        updateSection('kaedah150', {
                          tpPips: Math.min(30, Math.max(10, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>

              {/* 17. Kaedah Subuh Isnin (SIS) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.subuhIsnin?.enabled ?? false}
                      onChange={(e) => updateSection('subuhIsnin', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        10. Kaedah Subuh Isnin (SIS)
                      </span>
                      <span className="text-[11px] text-amber-300/90">{t.sisOcoNote}</span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.subuhIsnin?.buyColor ?? '#10B981'}
                      onChange={(e) => updateSection('subuhIsnin', { buyColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.subuhIsnin?.sellColor ?? '#EF4444'}
                      onChange={(e) => updateSection('subuhIsnin', { sellColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.minRangePips}</span>
                    <input
                      type="number"
                      min={10}
                      value={settings.subuhIsnin?.minRangePips ?? 30}
                      onChange={(e) =>
                        updateSection('subuhIsnin', {
                          minRangePips: Math.max(10, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.entryOffsetPips} (10–12)</span>
                    <input
                      type="number"
                      min={10}
                      max={12}
                      value={settings.subuhIsnin?.offsetPips ?? 10}
                      onChange={(e) =>
                        updateSection('subuhIsnin', {
                          offsetPips: Math.min(12, Math.max(10, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpPips}</span>
                    <input
                      type="number"
                      min={10}
                      value={settings.subuhIsnin?.tpPips ?? 30}
                      onChange={(e) =>
                        updateSection('subuhIsnin', {
                          tpPips: Math.max(10, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>

              {/* 18. Kaedah Sehari Semalam */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.sehariSemalam?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('sehariSemalam', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        11. Kaedah Sehari Semalam
                      </span>
                      <span className="text-[11px] text-slate-400">
                        TP lalai 30p (GOLD: 50–100p · USDJPY: 80p · Maks 200p)
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.sehariSemalam?.buyColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('sehariSemalam', { buyColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.sehariSemalam?.sellColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('sehariSemalam', { sellColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.minRangePips}</span>
                    <input
                      type="number"
                      min={30}
                      value={settings.sehariSemalam?.minRangePips ?? 90}
                      onChange={(e) =>
                        updateSection('sehariSemalam', {
                          minRangePips: Math.max(30, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpPips} (10–200)</span>
                    <input
                      type="number"
                      min={10}
                      max={200}
                      value={settings.sehariSemalam?.tpPips ?? 30}
                      onChange={(e) =>
                        updateSection('sehariSemalam', {
                          tpPips: Math.min(200, Math.max(10, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>

              {/* 19. Kaedah Lawan Tren (CaReS) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.caReS?.enabled ?? false}
                      onChange={(e) => updateSection('caReS', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        12. Kaedah Lawan Tren (CaReS)
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Pin Bar Reversal · CaReS BUY / CaReS SELL
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.caReS?.buyColor ?? '#10B981'}
                      onChange={(e) => updateSection('caReS', { buyColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.caReS?.sellColor ?? '#EF4444'}
                      onChange={(e) => updateSection('caReS', { sellColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.swingLookback}</span>
                    <input
                      type="number"
                      min={3}
                      max={20}
                      value={settings.caReS?.swingLookback ?? 5}
                      onChange={(e) =>
                        updateSection('caReS', {
                          swingLookback: Math.min(20, Math.max(3, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.wickBodyRatio}</span>
                    <input
                      type="number"
                      min={1.5}
                      step={0.5}
                      value={settings.caReS?.wickBodyRatio ?? 2}
                      onChange={(e) =>
                        updateSection('caReS', {
                          wickBodyRatio: Math.max(1.5, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpZoneMinPips}</span>
                    <input
                      type="number"
                      min={10}
                      max={80}
                      value={settings.caReS?.tpMinPips ?? 20}
                      onChange={(e) =>
                        updateSection('caReS', {
                          tpMinPips: Math.min(80, Math.max(10, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpZoneMaxPips}</span>
                    <input
                      type="number"
                      min={20}
                      max={200}
                      value={settings.caReS?.tpMaxPips ?? 80}
                      onChange={(e) =>
                        updateSection('caReS', {
                          tpMaxPips: Math.min(200, Math.max(20, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>

              {/* 20. Kaedah 00 ke 12 (5ke17) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.kaedah00ke12?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('kaedah00ke12', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        13. Kaedah 00 ke 12 (5ke17)
                      </span>
                      <span className="text-[11px] text-slate-400">
                        00:00–12:00 Masa Carta (05:00–17:00 MYT) · M30
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.kaedah00ke12?.boxColor ?? '#8B5CF6'}
                      onChange={(e) =>
                        updateSection('kaedah00ke12', { boxColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.kaedah00ke12?.buyColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('kaedah00ke12', { buyColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.kaedah00ke12?.sellColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('kaedah00ke12', { sellColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpPips}</span>
                    <input
                      type="number"
                      min={5}
                      value={settings.kaedah00ke12?.tpPips ?? 20}
                      onChange={(e) =>
                        updateSection('kaedah00ke12', {
                          tpPips: Math.max(5, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.slPipsLabel}</span>
                    <input
                      type="number"
                      min={5}
                      value={settings.kaedah00ke12?.slPips ?? 20}
                      onChange={(e) =>
                        updateSection('kaedah00ke12', {
                          slPips: Math.max(5, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>

              {/* 21. Kaedah 00 ke 08 (5ke3) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.kaedah00ke08?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('kaedah00ke08', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        14. Kaedah 00 ke 08 (5ke3)
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Open 08:00 Masa Carta (16:00 MYT) · H1
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.kaedah00ke08?.buyColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('kaedah00ke08', { buyColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.kaedah00ke08?.sellColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('kaedah00ke08', { sellColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.entryOffsetPips}</span>
                    <input
                      type="number"
                      min={5}
                      value={settings.kaedah00ke08?.offsetPips ?? 12}
                      onChange={(e) =>
                        updateSection('kaedah00ke08', {
                          offsetPips: Math.max(5, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpPips} (41–50)</span>
                    <input
                      type="number"
                      min={41}
                      max={50}
                      value={settings.kaedah00ke08?.tpPips ?? 45}
                      onChange={(e) =>
                        updateSection('kaedah00ke08', {
                          tpPips: Math.min(50, Math.max(41, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>

              {/* 22. Kaedah Separuh Semalam */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.separuhSemalam?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('separuhSemalam', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        15. Kaedah Separuh Semalam
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Median M = (T + R) / 2 · H1
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.separuhSemalam?.medianColor ?? '#FACC15'}
                      onChange={(e) =>
                        updateSection('separuhSemalam', { medianColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.separuhSemalam?.buyColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('separuhSemalam', { buyColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.separuhSemalam?.sellColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('separuhSemalam', { sellColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.entryOffsetPips} (30–50)</span>
                    <input
                      type="number"
                      min={30}
                      max={50}
                      value={settings.separuhSemalam?.offsetPips ?? 40}
                      onChange={(e) =>
                        updateSection('separuhSemalam', {
                          offsetPips: Math.min(50, Math.max(30, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpPips} (20–40)</span>
                    <input
                      type="number"
                      min={20}
                      max={40}
                      value={settings.separuhSemalam?.tpPips ?? 30}
                      onChange={(e) =>
                        updateSection('separuhSemalam', {
                          tpPips: Math.min(40, Math.max(20, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.slModeLabel}</span>
                    <select
                      value={settings.separuhSemalam?.slMode ?? 'median'}
                      onChange={(e) =>
                        updateSection('separuhSemalam', {
                          slMode: e.target.value as 'median' | '20p',
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      <option value="median">{t.slAtMedian}</option>
                      <option value="20p">{t.slFixed20}</option>
                    </select>
                  </label>
                </div>
              </div>

              {/* 23. Kaedah 4 Lilin Jepun */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.lilinJepun4?.enabled ?? false}
                      onChange={(e) => updateSection('lilinJepun4', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        16. Kaedah 4 Lilin Jepun
                      </span>
                      <span className="text-[11px] text-slate-400">
                        4 lilin H1 pertama berakhir 09:00 MYT (JPY · H1/H4)
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.lilinJepun4?.boxColor ?? '#06B6D4'}
                      onChange={(e) => updateSection('lilinJepun4', { boxColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.lilinJepun4?.buyColor ?? '#10B981'}
                      onChange={(e) => updateSection('lilinJepun4', { buyColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.lilinJepun4?.sellColor ?? '#EF4444'}
                      onChange={(e) => updateSection('lilinJepun4', { sellColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="w-48 text-xs">
                  <span className="text-slate-400 block mb-1">{t.tpPips} (5–130)</span>
                  <input
                    type="number"
                    min={5}
                    max={130}
                    value={settings.lilinJepun4?.tpPips ?? 20}
                    onChange={(e) =>
                      updateSection('lilinJepun4', {
                        tpPips: Math.min(130, Math.max(5, Number(e.target.value))),
                      })
                    }
                    className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                  />
                </div>
              </div>

              {/* 24. Kaedah 4 Lilin British */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.lilinBritish4?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('lilinBritish4', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        17. Kaedah 4 Lilin British
                      </span>
                      <span className="text-[11px] text-slate-400">
                        4 lilin H1 menjelang 12:00 MYT (GBP · H1/H4)
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.lilinBritish4?.boxColor ?? '#3B82F6'}
                      onChange={(e) =>
                        updateSection('lilinBritish4', { boxColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.lilinBritish4?.buyColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('lilinBritish4', { buyColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.lilinBritish4?.sellColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('lilinBritish4', { sellColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="w-48 text-xs">
                  <span className="text-slate-400 block mb-1">{t.tpPips} (5–130)</span>
                  <input
                    type="number"
                    min={5}
                    max={130}
                    value={settings.lilinBritish4?.tpPips ?? 20}
                    onChange={(e) =>
                      updateSection('lilinBritish4', {
                        tpPips: Math.min(130, Math.max(5, Number(e.target.value))),
                      })
                    }
                    className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                  />
                </div>
              </div>

              {/* 25. Kaedah 3 Lilin Amerika */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.lilinAmerika3?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('lilinAmerika3', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        18. Kaedah 3 Lilin Amerika
                      </span>
                      <span className="text-[11px] text-slate-400">
                        3 lilin H1 menjelang 19:00 MYT (USD · H1/H4)
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.lilinAmerika3?.boxColor ?? '#F97316'}
                      onChange={(e) =>
                        updateSection('lilinAmerika3', { boxColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.lilinAmerika3?.buyColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('lilinAmerika3', { buyColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.lilinAmerika3?.sellColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('lilinAmerika3', { sellColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="w-48 text-xs">
                  <span className="text-slate-400 block mb-1">{t.tpPips} (5–130)</span>
                  <input
                    type="number"
                    min={5}
                    max={130}
                    value={settings.lilinAmerika3?.tpPips ?? 20}
                    onChange={(e) =>
                      updateSection('lilinAmerika3', {
                        tpPips: Math.min(130, Math.max(5, Number(e.target.value))),
                      })
                    }
                    className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                  />
                </div>
              </div>

              {/* 26. Kaedah Malas */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.kaedahMalas?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('kaedahMalas', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        19. Kaedah Malas
                      </span>
                      <span className="text-[11px] text-slate-400">
                        05:00 · 14:29 · 19:59 · 23:59 MYT (EURUSD · M30/H4)
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.kaedahMalas?.markerColor ?? '#EAB308'}
                      onChange={(e) =>
                        updateSection('kaedahMalas', { markerColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.kaedahMalas?.buyColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('kaedahMalas', { buyColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.kaedahMalas?.sellColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('kaedahMalas', { sellColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.entryOffsetPips}</span>
                    <input
                      type="number"
                      min={2}
                      max={30}
                      value={settings.kaedahMalas?.offsetPips ?? 5}
                      onChange={(e) =>
                        updateSection('kaedahMalas', {
                          offsetPips: Math.min(30, Math.max(2, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpPips}</span>
                    <select
                      value={settings.kaedahMalas?.tpPips ?? 10}
                      onChange={(e) =>
                        updateSection('kaedahMalas', { tpPips: Number(e.target.value) })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    >
                      {[5, 10, 20, 30, 50, 100].map((v) => (
                        <option key={v} value={v}>
                          {v} pips
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.kaedahMalas?.nfpEnabled ?? true}
                    onChange={(e) =>
                      updateSection('kaedahMalas', { nfpEnabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span>{t.nfpToggleLabel}</span>
                </label>
              </div>

              {/* 27. Kaedah Xlitang Malas */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.xlitangMalas?.enabled ?? false}
                      onChange={(e) =>
                        updateSection('xlitangMalas', { enabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        20. Kaedah Xlitang Malas
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Badan lilin D1 &gt; 50 pip (Bukan Doji) · D1
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.xlitangMalas?.buyColor ?? '#10B981'}
                      onChange={(e) =>
                        updateSection('xlitangMalas', { buyColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.xlitangMalas?.sellColor ?? '#EF4444'}
                      onChange={(e) =>
                        updateSection('xlitangMalas', { sellColor: e.target.value })
                      }
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.minBodyPipsLabel}</span>
                    <input
                      type="number"
                      min={10}
                      value={settings.xlitangMalas?.minBodyPips ?? 50}
                      onChange={(e) =>
                        updateSection('xlitangMalas', {
                          minBodyPips: Math.max(10, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.slPipsLabel}</span>
                    <input
                      type="number"
                      min={10}
                      value={settings.xlitangMalas?.slPips ?? 50}
                      onChange={(e) =>
                        updateSection('xlitangMalas', {
                          slPips: Math.max(10, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpPips}</span>
                    <input
                      type="number"
                      min={20}
                      value={settings.xlitangMalas?.tpPips ?? 100}
                      onChange={(e) =>
                        updateSection('xlitangMalas', {
                          tpPips: Math.max(20, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>

              {/* 28. Kaedah Rugi 1000 (SoNaR Risk Overlay) */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.rugi1000?.enabled ?? false}
                      onChange={(e) => updateSection('rugi1000', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        21. Kaedah Rugi 1000 (SoNaR Risk Overlay)
                      </span>
                      <span className="text-[11px] text-amber-300/90">{t.sonarRiskWarning}</span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.rugi1000?.buyColor ?? '#10B981'}
                      onChange={(e) => updateSection('rugi1000', { buyColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.rugi1000?.sellColor ?? '#EF4444'}
                      onChange={(e) => updateSection('rugi1000', { sellColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-400 block mb-1">{t.directionLabel}</span>
                    <select
                      value={settings.rugi1000?.direction ?? 'BUY'}
                      onChange={(e) =>
                        updateSection('rugi1000', {
                          direction: e.target.value as 'BUY' | 'SELL',
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    >
                      <option value="BUY">BUY</option>
                      <option value="SELL">SELL</option>
                    </select>
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpZoneMinPips}</span>
                    <input
                      type="number"
                      min={50}
                      value={settings.rugi1000?.tpMinPips ?? 100}
                      onChange={(e) =>
                        updateSection('rugi1000', {
                          tpMinPips: Math.max(50, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.tpZoneMaxPips}</span>
                    <input
                      type="number"
                      min={100}
                      value={settings.rugi1000?.tpMaxPips ?? 200}
                      onChange={(e) =>
                        updateSection('rugi1000', {
                          tpMaxPips: Math.max(100, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400 block mb-1">{t.slPipsLabel}</span>
                    <input
                      type="number"
                      min={100}
                      value={settings.rugi1000?.slPips ?? 1000}
                      onChange={(e) =>
                        updateSection('rugi1000', {
                          slPips: Math.max(100, Number(e.target.value)),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>

              {/* 29. Kaedah Licik 15 */}
              <div className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.licik15?.enabled ?? false}
                      onChange={(e) => updateSection('licik15', { enabled: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div>
                      <span className="text-sm font-medium text-white block">
                        22. Kaedah Licik 15
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Blok M15 (:45 &gt; :30) · TP Mikro 3–15 pip (London &amp; US)
                      </span>
                    </div>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={settings.licik15?.buyColor ?? '#10B981'}
                      onChange={(e) => updateSection('licik15', { buyColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                    <input
                      type="color"
                      value={settings.licik15?.sellColor ?? '#EF4444'}
                      onChange={(e) => updateSection('licik15', { sellColor: e.target.value })}
                      className="w-6 h-6 rounded bg-transparent border border-[#1E2638]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <label className="w-44">
                    <span className="text-slate-400 block mb-1">{t.tpPips} (3–15)</span>
                    <input
                      type="number"
                      min={3}
                      max={15}
                      value={settings.licik15?.tpPips ?? 10}
                      onChange={(e) =>
                        updateSection('licik15', {
                          tpPips: Math.min(15, Math.max(3, Number(e.target.value))),
                        })
                      }
                      className="w-full min-h-[36px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer pt-4">
                    <input
                      type="checkbox"
                      checked={settings.licik15?.highlightSessions ?? true}
                      onChange={(e) =>
                        updateSection('licik15', { highlightSessions: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span>{t.highlightSessionsLabel}</span>
                  </label>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-5">
              {/* Registered Custom Plugins */}
              <div>
                <h3 className="text-xs font-semibold text-slate-300 mb-2">{t.registeredPlugins}</h3>
                <div className="space-y-2.5">
                  {customPlugins.map((plugin) => (
                    <div
                      key={plugin.id}
                      className="p-3 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={plugin.enabled}
                            onChange={(e) => {
                              CustomIndicatorRegistry.togglePlugin(plugin.id, e.target.checked);
                              onCustomPluginsChange();
                            }}
                            className="w-4 h-4 mt-0.5 accent-blue-600"
                          />
                          <div>
                            <div className="text-sm font-medium text-white">{plugin.name}</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {plugin.isBuiltIn ? t.builtInTemplate : t.userPlugin} ·{' '}
                              {plugin.target === 'overlay' ? t.targetOverlay : t.targetPane}
                            </div>
                          </div>
                        </label>

                        {!plugin.isBuiltIn && (
                          <button
                            type="button"
                            onClick={() => {
                              CustomIndicatorRegistry.removePlugin(plugin.id);
                              onCustomPluginsChange();
                            }}
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-rose-400 hover:bg-rose-500/15"
                            title={t.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Editable Parameters */}
                      {Object.keys(plugin.params).length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-[#1E2638]">
                          {Object.entries(plugin.params).map(([pKey, pVal]) => {
                            const isColor =
                              typeof pVal === 'string' && pVal.startsWith('#') && pVal.length <= 9;
                            return (
                              <div key={pKey} className="text-xs">
                                <span className="text-slate-400 block mb-1 truncate">{pKey}</span>
                                {isColor ? (
                                  <input
                                    type="color"
                                    value={pVal}
                                    onChange={(e) => {
                                      CustomIndicatorRegistry.updatePluginParams(plugin.id, {
                                        [pKey]: e.target.value,
                                      });
                                      onCustomPluginsChange();
                                    }}
                                    className="w-8 h-8 rounded bg-transparent border border-[#1E2638]"
                                  />
                                ) : (
                                  <input
                                    type={typeof pVal === 'number' ? 'number' : 'text'}
                                    value={pVal}
                                    onChange={(e) => {
                                      const val =
                                        typeof pVal === 'number'
                                          ? Number(e.target.value)
                                          : e.target.value;
                                      CustomIndicatorRegistry.updatePluginParams(plugin.id, {
                                        [pKey]: val,
                                      });
                                      onCustomPluginsChange();
                                    }}
                                    className="w-full min-h-[34px] px-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular"
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Add New JS Formula Plugin */}
              <form
                onSubmit={handleSaveCustomFormula}
                className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Plus className="w-4 h-4 text-blue-400" />
                  <span>{t.addCustomIndicator}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">{t.indicatorName}</span>
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Momentum Bias"
                      className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">{t.indicatorTarget}</span>
                    <select
                      value={newTarget}
                      onChange={(e) => setNewTarget(e.target.value as CustomIndicatorTarget)}
                      className="w-full min-h-[38px] px-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100"
                    >
                      <option value="overlay">{t.targetOverlay}</option>
                      <option value="pane">{t.targetPane}</option>
                    </select>
                  </div>
                </div>

                <div className="text-xs">
                  <span className="text-slate-400 block mb-1">{t.paramsJsonLabel}</span>
                  <textarea
                    rows={3}
                    value={newParamsJson}
                    onChange={(e) => setNewParamsJson(e.target.value)}
                    className="w-full p-2 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular text-[11px]"
                  />
                </div>

                <div className="text-xs">
                  <span className="text-slate-400 block mb-1">{t.formulaLabel}</span>
                  <textarea
                    rows={8}
                    value={newFormula}
                    onChange={(e) => setNewFormula(e.target.value)}
                    className="w-full p-2.5 rounded bg-[#111622] border border-[#1E2638] text-slate-100 font-mono-tabular text-[11px] leading-relaxed"
                  />
                </div>

                {formulaError && (
                  <div className="p-2.5 rounded bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
                    {t.testFormulaError} {formulaError}
                  </div>
                )}

                <button
                  type="submit"
                  className="min-h-[40px] px-4 py-2 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-500 transition-colors"
                >
                  {t.saveFormula}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#1E2638] bg-[#0F141F] flex items-center justify-between">
          {activeTab === 'core' || activeTab === 'scb' ? (
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'core') {
                  onChangeSettings({
                    ...settings,
                    ma: DEFAULT_CORE_INDICATOR_SETTINGS.ma,
                    bb: DEFAULT_CORE_INDICATOR_SETTINGS.bb,
                    ichimoku: DEFAULT_CORE_INDICATOR_SETTINGS.ichimoku,
                    rsi: DEFAULT_CORE_INDICATOR_SETTINGS.rsi,
                    macd: DEFAULT_CORE_INDICATOR_SETTINGS.macd,
                    stoch: DEFAULT_CORE_INDICATOR_SETTINGS.stoch,
                    atr: DEFAULT_CORE_INDICATOR_SETTINGS.atr,
                    alligator: DEFAULT_CORE_INDICATOR_SETTINGS.alligator,
                    autoFib: DEFAULT_CORE_INDICATOR_SETTINGS.autoFib,
                    andrewsPitchfork: DEFAULT_CORE_INDICATOR_SETTINGS.andrewsPitchfork,
                  });
                } else {
                  onChangeSettings({
                    ...DEFAULT_CORE_INDICATOR_SETTINGS,
                    ma: settings.ma,
                    bb: settings.bb,
                    ichimoku: settings.ichimoku,
                    rsi: settings.rsi,
                    macd: settings.macd,
                    stoch: settings.stoch,
                    atr: settings.atr,
                    alligator: settings.alligator,
                    autoFib: settings.autoFib,
                    andrewsPitchfork: settings.andrewsPitchfork,
                  });
                }
              }}
              className="min-h-[40px] px-3 py-2 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-[#1A2234] flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.resetDefaults}</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-500 transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
