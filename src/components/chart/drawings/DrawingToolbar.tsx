import React from 'react';
import {
  MousePointer2,
  TrendingUp,
  ArrowUpRight,
  Minus,
  GripVertical,
  Percent,
  Square,
  TrendingDown,
  Lock,
  Unlock,
  Trash2,
} from 'lucide-react';
import { DrawingObject, DrawingToolType, Language, LineStyleType } from '../../../types/market';
import { getTranslations } from '../../../i18n/translations';

interface DrawingToolbarProps {
  lang: Language;
  activeTool: DrawingToolType;
  onSelectTool: (tool: DrawingToolType) => void;
  selectedDrawing: DrawingObject | null;
  onUpdateSelected: (patch: Partial<DrawingObject>) => void;
  onDeleteSelected: () => void;
  onClearAll: () => void;
  drawingsCount: number;
}

const COLOR_SWATCHES = ['#3B82F6', '#10B981', '#EF4444', '#F59E0B', '#A78BFA', '#F8FAFC'];

export const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
  lang,
  activeTool,
  onSelectTool,
  selectedDrawing,
  onUpdateSelected,
  onDeleteSelected,
  onClearAll,
  drawingsCount,
}) => {
  const t = getTranslations(lang);

  const tools: Array<{ id: DrawingToolType; label: string; icon: React.ReactNode }> = [
    { id: 'select', label: t.toolSelect, icon: <MousePointer2 className="w-4 h-4" /> },
    { id: 'trendline', label: t.toolTrendline, icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'ray', label: t.toolRay, icon: <ArrowUpRight className="w-4 h-4" /> },
    { id: 'hline', label: t.toolHLine, icon: <Minus className="w-4 h-4" /> },
    { id: 'vline', label: t.toolVLine, icon: <GripVertical className="w-4 h-4" /> },
    { id: 'fib', label: t.toolFib, icon: <Percent className="w-4 h-4" /> },
    { id: 'rect', label: t.toolRect, icon: <Square className="w-4 h-4" /> },
    { id: 'long_rr', label: t.toolLongRR, icon: <TrendingUp className="w-4 h-4 text-emerald-400" /> },
    { id: 'short_rr', label: t.toolShortRR, icon: <TrendingDown className="w-4 h-4 text-rose-400" /> },
  ];

  return (
    <div className="flex flex-col border-b border-[#1E2638] bg-[#111622]">
      {/* Horizontal scrollable tool strip for mobile touch + desktop */}
      <div className="flex items-center gap-1 px-2 py-1 overflow-x-auto no-scrollbar">
        {tools.map((tool) => {
          const isActive = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onSelectTool(tool.id)}
              title={tool.label}
              className={`min-h-[40px] px-2.5 py-1.5 rounded-md flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white hover:bg-[#1A2234]'
              }`}
            >
              {tool.icon}
              <span className="hidden sm:inline">{tool.label}</span>
            </button>
          );
        })}

        {drawingsCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            title={t.clearAllDrawings}
            className="ml-auto min-h-[40px] px-2.5 py-1.5 rounded-md flex items-center gap-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 whitespace-nowrap shrink-0 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.clearAllDrawings}</span>
          </button>
        )}
      </div>

      {/* Selected Object Inspector */}
      {selectedDrawing && (
        <div className="flex items-center gap-3 px-3 py-1.5 border-t border-[#1E2638] bg-[#0F141F] overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] text-slate-400">{t.color}:</span>
            {COLOR_SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onUpdateSelected({ color: c })}
                aria-label={c}
                className={`w-6 h-6 rounded-md border transition-transform ${
                  selectedDrawing.color === c
                    ? 'border-white scale-110'
                    : 'border-slate-700 opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          <div className="h-4 w-px bg-[#1E2638] shrink-0" />

          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[11px] text-slate-400 mr-1">{t.style}:</span>
            {(['solid', 'dashed', 'dotted'] as LineStyleType[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => onUpdateSelected({ lineStyle: st })}
                className={`px-2 py-1 text-[11px] rounded whitespace-nowrap shrink-0 ${
                  selectedDrawing.lineStyle === st
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#161C2C] text-slate-300 hover:text-white'
                }`}
              >
                {t[st]}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-[#1E2638] shrink-0" />

          <div className="flex items-center gap-1 shrink-0">
            {[1, 2, 3].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onUpdateSelected({ lineWidth: w })}
                className={`px-2 py-1 text-[11px] font-mono-tabular rounded shrink-0 ${
                  selectedDrawing.lineWidth === w
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#161C2C] text-slate-300 hover:text-white'
                }`}
              >
                {w}px
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-[#1E2638] shrink-0" />

          <button
            type="button"
            onClick={() => onUpdateSelected({ locked: !selectedDrawing.locked })}
            className={`px-2.5 py-1 rounded text-xs flex items-center gap-1 whitespace-nowrap shrink-0 ${
              selectedDrawing.locked
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-[#161C2C] text-slate-300 hover:text-white'
            }`}
          >
            {selectedDrawing.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span>{selectedDrawing.locked ? t.unlock : t.lock}</span>
          </button>

          <button
            type="button"
            onClick={onDeleteSelected}
            className="px-2.5 py-1 rounded text-xs flex items-center gap-1 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.delete}</span>
          </button>
        </div>
      )}
    </div>
  );
};
