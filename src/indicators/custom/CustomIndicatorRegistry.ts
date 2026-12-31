import { Candle } from '../../types/market';

export type CustomIndicatorTarget = 'overlay' | 'pane';

export interface CustomIndicatorSeriesOutput {
  id: string;
  label: string;
  type: 'line' | 'histogram';
  color: string;
  lineWidth?: number;
  data: Array<{
    time: number;
    value: number;
    color?: string;
  }>;
}

export interface CustomIndicatorResult {
  target: CustomIndicatorTarget;
  series: CustomIndicatorSeriesOutput[];
  levels?: number[]; // Optional reference horizontal lines for sub-panes (e.g. [0] or [30, 70])
}

export interface CustomIndicatorPlugin {
  id: string;
  name: string;
  description: string;
  target: CustomIndicatorTarget;
  enabled: boolean;
  isBuiltIn: boolean;
  params: Record<string, number | string>;
  formulaCode?: string; // Present for JS formula plugins
  calculate?: (candles: Candle[], params: Record<string, number | string>) => CustomIndicatorResult;
}

export interface PersistedCustomPlugin {
  id: string;
  name: string;
  description: string;
  target: CustomIndicatorTarget;
  enabled: boolean;
  isBuiltIn: boolean;
  params: Record<string, number | string>;
  formulaCode?: string;
}

const STORAGE_KEY = 'cartafx_custom_indicators_v1';

/**
 * Starter Template Example: Donchian Breakout Channel
 * Demonstrates exact input (`candles`, `params`) and output (`CustomIndicatorResult`) contract.
 */
export const STARTER_TEMPLATE_CODE = `// Terima array 'candles' ({ time, open, high, low, close, volume }) dan objek 'params'.
// Pulangkan { target: 'overlay' | 'pane', series: [{ id, label, type: 'line' | 'histogram', color, data: [{ time, value }] }], levels?: [] }
const period = Math.max(2, Number(params.period) || 20);
const upper = [];
const lower = [];
const mid = [];

for (let i = period - 1; i < candles.length; i++) {
  let hi = -Infinity;
  let lo = Infinity;
  for (let j = i - period + 1; j <= i; j++) {
    if (candles[j].high > hi) hi = candles[j].high;
    if (candles[j].low < lo) lo = candles[j].low;
  }
  const t = candles[i].time;
  upper.push({ time: t, value: hi });
  lower.push({ time: t, value: lo });
  mid.push({ time: t, value: (hi + lo) / 2 });
}

return {
  target: 'overlay',
  series: [
    { id: 'upper', label: 'Upper', type: 'line', color: String(params.upperColor || '#06B6D4'), lineWidth: 1, data: upper },
    { id: 'mid', label: 'Middle', type: 'line', color: String(params.midColor || '#64748B'), lineWidth: 1, data: mid },
    { id: 'lower', label: 'Lower', type: 'line', color: String(params.lowerColor || '#06B6D4'), lineWidth: 1, data: lower },
  ],
};`;

const BUILT_IN_PLUGINS: CustomIndicatorPlugin[] = [
  {
    id: 'builtin_donchian_channel',
    name: 'Donchian Channel (Template)',
    description: 'Saluran breakout tertinggi/terendah N-tempoh — contoh templat plugin.',
    target: 'overlay',
    enabled: false,
    isBuiltIn: true,
    params: {
      period: 20,
      upperColor: '#06B6D4',
      midColor: '#64748B',
      lowerColor: '#06B6D4',
    },
    calculate: (candles, params) => {
      const period = Math.max(2, Number(params.period) || 20);
      const upper: Array<{ time: number; value: number }> = [];
      const lower: Array<{ time: number; value: number }> = [];
      const mid: Array<{ time: number; value: number }> = [];

      for (let i = period - 1; i < candles.length; i++) {
        let hi = -Infinity;
        let lo = Infinity;
        for (let j = i - period + 1; j <= i; j++) {
          if (candles[j].high > hi) hi = candles[j].high;
          if (candles[j].low < lo) lo = candles[j].low;
        }
        const t = candles[i].time;
        upper.push({ time: t, value: hi });
        lower.push({ time: t, value: lo });
        mid.push({ time: t, value: (hi + lo) / 2 });
      }

      return {
        target: 'overlay',
        series: [
          {
            id: 'upper',
            label: 'Upper',
            type: 'line',
            color: String(params.upperColor || '#06B6D4'),
            lineWidth: 1,
            data: upper,
          },
          {
            id: 'mid',
            label: 'Middle',
            type: 'line',
            color: String(params.midColor || '#64748B'),
            lineWidth: 1,
            data: mid,
          },
          {
            id: 'lower',
            label: 'Lower',
            type: 'line',
            color: String(params.lowerColor || '#06B6D4'),
            lineWidth: 1,
            data: lower,
          },
        ],
      };
    },
  },
];

export function compileCustomFormula(
  formulaCode: string,
  fallbackTarget: CustomIndicatorTarget
): (candles: Candle[], params: Record<string, number | string>) => CustomIndicatorResult {
  const fn = new Function('candles', 'params', `"use strict";\n${formulaCode}`) as (
    candles: Candle[],
    params: Record<string, number | string>
  ) => unknown;

  return (candles: Candle[], params: Record<string, number | string>): CustomIndicatorResult => {
    const raw = fn(candles, params) as Partial<CustomIndicatorResult> | null;
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.series)) {
      throw new Error('Formula mesti memulangkan objek { target, series: [...] }');
    }
    const target: CustomIndicatorTarget =
      raw.target === 'pane' || raw.target === 'overlay' ? raw.target : fallbackTarget;

    const validSeries: CustomIndicatorSeriesOutput[] = raw.series.map((s, idx) => ({
      id: String(s.id || `s_${idx}`),
      label: String(s.label || `Series ${idx + 1}`),
      type: s.type === 'histogram' ? 'histogram' : 'line',
      color: String(s.color || '#38BDF8'),
      lineWidth: Number(s.lineWidth || 2),
      data: Array.isArray(s.data)
        ? s.data
            .filter((pt) => pt && Number.isFinite(pt.time) && Number.isFinite(pt.value))
            .map((pt) => ({
              time: Number(pt.time),
              value: Number(pt.value),
              ...(pt.color ? { color: String(pt.color) } : {}),
            }))
        : [],
    }));

    return {
      target,
      series: validSeries,
      levels: Array.isArray(raw.levels) ? raw.levels.filter((n) => Number.isFinite(n)) : undefined,
    };
  };
}

class CustomIndicatorRegistryClass {
  private plugins: Map<string, CustomIndicatorPlugin> = new Map();

  constructor() {
    this.load();
  }

  private load() {
    // Seed built-ins
    for (const p of BUILT_IN_PLUGINS) {
      this.plugins.set(p.id, { ...p, params: { ...p.params } });
    }

    // Hydrate saved user overrides & custom formulas from localStorage
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as PersistedCustomPlugin[];
      if (!Array.isArray(saved)) return;

      for (const item of saved) {
        if (item.isBuiltIn && this.plugins.has(item.id)) {
          const existing = this.plugins.get(item.id)!;
          existing.enabled = Boolean(item.enabled);
          existing.params = { ...existing.params, ...(item.params || {}) };
        } else if (!item.isBuiltIn && item.formulaCode) {
          try {
            const calc = compileCustomFormula(item.formulaCode, item.target);
            this.plugins.set(item.id, {
              ...item,
              calculate: calc,
            });
          } catch {
            // Keep registered with no-op fallback if stored formula fails compile
            this.plugins.set(item.id, {
              ...item,
              calculate: () => ({ target: item.target, series: [] }),
            });
          }
        }
      }
    } catch {
      // Ignore corrupt storage
    }
  }

  public persist() {
    if (typeof window === 'undefined') return;
    const serializable: PersistedCustomPlugin[] = Array.from(this.plugins.values()).map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      target: p.target,
      enabled: p.enabled,
      isBuiltIn: p.isBuiltIn,
      params: p.params,
      ...(p.formulaCode ? { formulaCode: p.formulaCode } : {}),
    }));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  }

  public getAll(): CustomIndicatorPlugin[] {
    return Array.from(this.plugins.values());
  }

  public registerPlugin(plugin: CustomIndicatorPlugin) {
    this.plugins.set(plugin.id, plugin);
    this.persist();
  }

  public registerFormulaPlugin(input: {
    name: string;
    description?: string;
    target: CustomIndicatorTarget;
    params: Record<string, number | string>;
    formulaCode: string;
    sampleCandles?: Candle[];
  }): CustomIndicatorPlugin {
    const calculate = compileCustomFormula(input.formulaCode, input.target);
    // Dry-run validate against sample candles if available
    if (input.sampleCandles && input.sampleCandles.length > 0) {
      calculate(input.sampleCandles, input.params);
    }
    const plugin: CustomIndicatorPlugin = {
      id: `user_${Date.now()}`,
      name: input.name.trim(),
      description: input.description?.trim() || 'Penunjuk formula JavaScript tersuai',
      target: input.target,
      enabled: true,
      isBuiltIn: false,
      params: input.params,
      formulaCode: input.formulaCode,
      calculate,
    };
    this.plugins.set(plugin.id, plugin);
    this.persist();
    return plugin;
  }

  public togglePlugin(id: string, enabled: boolean) {
    const p = this.plugins.get(id);
    if (!p) return;
    p.enabled = enabled;
    this.persist();
  }

  public updatePluginParams(id: string, params: Record<string, number | string>) {
    const p = this.plugins.get(id);
    if (!p) return;
    p.params = { ...p.params, ...params };
    this.persist();
  }

  public removePlugin(id: string) {
    const p = this.plugins.get(id);
    if (!p || p.isBuiltIn) return;
    this.plugins.delete(id);
    this.persist();
  }

  public evaluate(plugin: CustomIndicatorPlugin, candles: Candle[]): CustomIndicatorResult | null {
    if (!plugin.enabled || !plugin.calculate || !candles.length) return null;
    try {
      return plugin.calculate(candles, plugin.params);
    } catch {
      return null;
    }
  }
}

export const CustomIndicatorRegistry = new CustomIndicatorRegistryClass();
