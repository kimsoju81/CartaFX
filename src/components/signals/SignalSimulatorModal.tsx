import React, { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  RotateCcw,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { Language, WatchlistSymbolId } from '../../types/market';
import { getSymbolMeta } from '../../services/marketFeed';
import { SPREAD_OPTIONS_PIPS } from '../chart/SpreadSelectorModal';

const STARTING_BALANCE_USD = 250;
const LEVERAGE_OPTIONS = [50, 100, 500, 1000] as const;

export interface SimulatedPosition {
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  openedAtMs: number;
  leverage: number;
  spreadPipsAtOpen: number;
}

interface ClosedSimBanner {
  action: 'TP' | 'CL';
  direction: 'BUY' | 'SELL';
  pnlUsd: number;
  pnlPips: number;
  openedAtMs: number;
  closedAtMs: number;
  entryPrice: number;
  exitPrice: number;
}

interface SignalSimulatorModalProps {
  lang: Language;
  isOpen: boolean;
  symbol: WatchlistSymbolId;
  headerSpreadPips: number;
  liveMidPrice: number | null;
  activePosition: SimulatedPosition | null;
  onChangePosition: (next: SimulatedPosition | null) => void;
  onClose: () => void;
}

function formatClockFull(tsMs: number, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(tsMs));
}

function formatClockShort(tsMs: number, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(tsMs));
}

export const SignalSimulatorModal: React.FC<SignalSimulatorModalProps> = ({
  lang,
  isOpen,
  symbol,
  headerSpreadPips,
  liveMidPrice,
  activePosition,
  onChangePosition,
  onClose,
}) => {
  const meta = getSymbolMeta(symbol);
  const [simSpreadPips, setSimSpreadPips] = useState<number>(headerSpreadPips);
  const [leverage, setLeverage] = useState<number>(100);
  const [lastClosedBanner, setLastClosedBanner] = useState<ClosedSimBanner | null>(null);

  // Sync default simulator spread with main header spread whenever no position is open
  useEffect(() => {
    if (!activePosition) {
      setSimSpreadPips(headerSpreadPips);
    }
  }, [headerSpreadPips, activePosition]);

  // Clear stale closed banner if user switches currency pair
  useEffect(() => {
    setLastClosedBanner(null);
  }, [symbol]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatPrice = (value: number | null): string => {
    if (value === null || !Number.isFinite(value)) return '—';
    return value.toFixed(meta.decimals);
  };

  const formatSignedUsd = (value: number): string => {
    const abs = Math.abs(value).toFixed(2);
    if (value > 0) return `+$${abs}`;
    if (value < 0) return `-$${abs}`;
    return `$${abs}`;
  };

  const formatSignedPips = (value: number): string => {
    const rounded = Number(value.toFixed(1));
    const sign = rounded > 0 ? '+' : '';
    return `${sign}${rounded.toFixed(1)}p`;
  };

  const halfSpreadPrice = simSpreadPips > 0 ? (simSpreadPips * meta.pipSize) / 2 : 0;
  const halfSpreadLabel = Number((simSpreadPips / 2).toFixed(3)).toString();
  const hasLivePrice = liveMidPrice !== null && Number.isFinite(liveMidPrice);
  const liveBid = hasLivePrice ? liveMidPrice - halfSpreadPrice : null;
  const liveAsk = hasLivePrice ? liveMidPrice + halfSpreadPrice : null;

  // Pip value in USD scales with leverage on the $250 simulated capital:
  // At default 1:100 -> $250 * 100 * 0.0001 = $2.50 / pip (+5.8p = +$14.50)
  const activeLeverage = activePosition ? activePosition.leverage : leverage;
  const usdPerPip = STARTING_BALANCE_USD * activeLeverage * 0.0001;

  const currentExitPrice: number | null =
    activePosition && hasLivePrice
      ? activePosition.direction === 'BUY'
        ? liveBid
        : liveAsk
      : null;

  const floatingPips: number =
    activePosition && currentExitPrice !== null && meta.pipSize > 0
      ? activePosition.direction === 'BUY'
        ? (currentExitPrice - activePosition.entryPrice) / meta.pipSize
        : (activePosition.entryPrice - currentExitPrice) / meta.pipSize
      : 0;

  const floatingUsd: number = activePosition ? floatingPips * usdPerPip : 0;
  const currentEquityUsd: number = activePosition
    ? STARTING_BALANCE_USD + floatingUsd
    : STARTING_BALANCE_USD;

  const handleOpenTrade = (direction: 'BUY' | 'SELL') => {
    if (activePosition || !hasLivePrice) return;
    const entryPrice = direction === 'BUY' ? liveAsk : liveBid;
    if (entryPrice === null) return;
    setLastClosedBanner(null);
    onChangePosition({
      direction,
      entryPrice,
      openedAtMs: Date.now(),
      leverage,
      spreadPipsAtOpen: simSpreadPips,
    });
  };

  const handleCloseTrade = (action: 'TP' | 'CL') => {
    if (!activePosition) return;
    const exitPrice = currentExitPrice ?? activePosition.entryPrice;
    const closedAtMs = Date.now();
    setLastClosedBanner({
      action,
      direction: activePosition.direction,
      pnlUsd: floatingUsd,
      pnlPips: floatingPips,
      openedAtMs: activePosition.openedAtMs,
      closedAtMs,
      entryPrice: activePosition.entryPrice,
      exitPrice,
    });
    // Auto-reset position and simulated balance back to USD 250.00
    onChangePosition(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ms' ? 'Uji Isyarat (Simulasi)' : 'Test Signal (Simulator)'}
    >
      <div
        className="w-full sm:max-w-md max-h-[90dvh] flex flex-col bg-[#111622] border border-[#253047] rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 py-3 border-b border-[#1E2638] bg-[#0F141F] flex items-start justify-between gap-2 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Zap className="w-4 h-4 text-amber-400 shrink-0" />
              <h2 className="text-sm font-bold text-white">
                {lang === 'ms' ? 'Uji Isyarat (Simulasi)' : 'Test Signal (Simulator)'}
              </h2>
              <span className="px-1.5 py-0.5 rounded bg-[#161C2C] border border-[#253047] text-[10px] font-mono-tabular font-semibold text-blue-300">
                {meta.displaySymbol}
              </span>
            </div>
            <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px]">
              <span className="font-mono-tabular font-semibold text-emerald-300">
                {lang === 'ms' ? 'Modal' : 'Capital'}: USD {STARTING_BALANCE_USD.toFixed(2)}
              </span>
              <span className="text-[10px] text-slate-400">
                ({lang === 'ms' ? 'Auto-reset selepas TP/CL' : 'Auto-reset after TP/CL'})
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ms' ? 'Tutup' : 'Close'}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-[#1A2234] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto terminal-scroll p-4 space-y-3.5">
          {/* Two Compact Dropdowns Side by Side: Spread & Leverage */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label
                htmlFor="sim-spread-select"
                className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400"
              >
                Spread
              </label>
              <select
                id="sim-spread-select"
                value={simSpreadPips}
                onChange={(e) => setSimSpreadPips(Number(e.target.value))}
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#0B0E14] border border-[#253047] focus:border-blue-500 text-xs font-mono-tabular font-semibold text-white outline-none"
              >
                {SPREAD_OPTIONS_PIPS.map((val) => (
                  <option key={val} value={val} className="bg-[#111622] text-white">
                    {val === 0
                      ? lang === 'ms'
                        ? '0 (Tutup)'
                        : '0 (Off)'
                      : `${val} pip`}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="sim-leverage-select"
                className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400"
              >
                Leverage
              </label>
              <select
                id="sim-leverage-select"
                value={leverage}
                disabled={activePosition !== null}
                onChange={(e) => setLeverage(Number(e.target.value))}
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#0B0E14] border border-[#253047] focus:border-blue-500 text-xs font-mono-tabular font-semibold text-white outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {LEVERAGE_OPTIONS.map((lev) => (
                  <option key={lev} value={lev} className="bg-[#111622] text-white">
                    1:{lev} (${(STARTING_BALANCE_USD * lev * 0.0001).toFixed(2)}/p)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Two Large Action Buttons Side by Side: TEST SELL & TEST BUY */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!hasLivePrice || activePosition !== null}
              onClick={() => handleOpenTrade('SELL')}
              className="rounded-xl p-3 bg-rose-600/20 hover:bg-rose-600/30 active:scale-[0.99] border border-rose-500/60 text-center flex flex-col items-center justify-center gap-1 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="flex items-center gap-1 text-xs font-bold tracking-wide text-rose-300">
                <ArrowDownRight className="w-4 h-4" />
                <span>TEST SELL</span>
              </span>
              <span className="text-base sm:text-lg font-bold font-mono-tabular text-white">
                {formatPrice(liveBid)}
              </span>
              <span className="text-[10px] font-mono-tabular text-rose-200/80">
                {simSpreadPips > 0 ? `Bid (-${halfSpreadLabel}p)` : 'Bid (0p)'}
              </span>
            </button>

            <button
              type="button"
              disabled={!hasLivePrice || activePosition !== null}
              onClick={() => handleOpenTrade('BUY')}
              className="rounded-xl p-3 bg-emerald-600/20 hover:bg-emerald-600/30 active:scale-[0.99] border border-emerald-500/60 text-center flex flex-col items-center justify-center gap-1 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="flex items-center gap-1 text-xs font-bold tracking-wide text-emerald-300">
                <ArrowUpRight className="w-4 h-4" />
                <span>TEST BUY</span>
              </span>
              <span className="text-base sm:text-lg font-bold font-mono-tabular text-white">
                {formatPrice(liveAsk)}
              </span>
              <span className="text-[10px] font-mono-tabular text-emerald-200/80">
                {simSpreadPips > 0 ? `Ask (+${halfSpreadLabel}p)` : 'Ask (0p)'}
              </span>
            </button>
          </div>

          {/* Last Closed Auto-Reset Result Banner */}
          {lastClosedBanner && !activePosition && (
            <div
              className={`rounded-xl border p-3 space-y-1 text-xs ${
                lastClosedBanner.pnlUsd >= 0
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-500/10 border-rose-500/40 text-rose-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-mono-tabular font-semibold">
                <span className="flex items-center gap-1.5">
                  {lastClosedBanner.pnlUsd >= 0 ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  )}
                  <span>
                    {lang === 'ms' ? 'Ditutup' : 'Closed'} ({lastClosedBanner.action}):{' '}
                    {formatSignedUsd(lastClosedBanner.pnlUsd)} (
                    {formatSignedPips(lastClosedBanner.pnlPips)})
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono-tabular text-slate-300">
                <span>
                  {lastClosedBanner.direction} {formatPrice(lastClosedBanner.entryPrice)} →{' '}
                  {formatPrice(lastClosedBanner.exitPrice)}
                </span>
                <span>
                  {lang === 'ms' ? 'Masa' : 'Time'}:{' '}
                  {formatClockShort(lastClosedBanner.openedAtMs, lang)} →{' '}
                  {formatClockShort(lastClosedBanner.closedAtMs, lang)}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-slate-400 pt-0.5">
                <RotateCcw className="w-3 h-3 shrink-0" />
                <span>
                  {lang === 'ms'
                    ? `Baki direset semula ke USD ${STARTING_BALANCE_USD.toFixed(2)}`
                    : `Balance auto-reset to USD ${STARTING_BALANCE_USD.toFixed(2)}`}
                </span>
              </div>
            </div>
          )}

          {/* Active Simulated Position Panel */}
          {activePosition ? (
            <div className="rounded-xl bg-[#0B0E14] border border-[#253047] p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono-tabular font-bold ${
                      activePosition.direction === 'BUY'
                        ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                        : 'bg-rose-500/20 border border-rose-500/50 text-rose-300'
                    }`}
                  >
                    {activePosition.direction}
                  </span>
                  <span className="text-xs sm:text-sm font-bold font-mono-tabular text-white truncate">
                    @ {formatPrice(activePosition.entryPrice)}
                  </span>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-[#161C2C] border border-[#253047] text-[10px] font-mono-tabular font-semibold text-blue-300 shrink-0">
                  1:{activePosition.leverage}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span>
                    {lang === 'ms' ? 'Masa Masuk' : 'Entry Time'}:{' '}
                    <span className="text-slate-200">
                      {formatClockFull(activePosition.openedAtMs, lang)}
                    </span>
                  </span>
                </span>
                <span>
                  {activePosition.direction === 'BUY' ? 'Bid' : 'Ask'}:{' '}
                  <span className="text-slate-200">{formatPrice(currentExitPrice)}</span>
                </span>
              </div>

              {/* Live Floating P/L & Current Equity */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1E2638]">
                <div className="rounded-lg bg-[#111622] border border-[#1E2638] p-2.5 text-center">
                  <span className="block text-[9px] uppercase tracking-wider font-semibold text-slate-400">
                    {lang === 'ms' ? 'Floating P/L' : 'Floating P/L'}
                  </span>
                  <div
                    className={`text-base font-bold font-mono-tabular mt-0.5 ${
                      floatingUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {formatSignedUsd(floatingUsd)}
                  </div>
                  <div
                    className={`text-[10px] font-mono-tabular font-semibold ${
                      floatingPips >= 0 ? 'text-emerald-400/90' : 'text-rose-400/90'
                    }`}
                  >
                    {formatSignedPips(floatingPips)}
                  </div>
                </div>

                <div className="rounded-lg bg-[#111622] border border-[#1E2638] p-2.5 text-center flex flex-col justify-center">
                  <span className="block text-[9px] uppercase tracking-wider font-semibold text-slate-400">
                    {lang === 'ms' ? 'Baki Semasa' : 'Current Equity'}
                  </span>
                  <div
                    className={`text-base font-bold font-mono-tabular mt-0.5 ${
                      currentEquityUsd >= STARTING_BALANCE_USD
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }`}
                  >
                    USD {currentEquityUsd.toFixed(2)}
                  </div>
                  <span className="text-[10px] font-mono-tabular text-slate-500">
                    ${usdPerPip.toFixed(2)}/pip
                  </span>
                </div>
              </div>

              {/* Two Manual Close Buttons Side by Side: Cut Loss (CL) & Take Profit (TP) */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleCloseTrade('CL')}
                  className="min-h-[42px] px-3 rounded-lg bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/70 text-xs font-bold text-rose-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Cut Loss (CL)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCloseTrade('TP')}
                  className="min-h-[42px] px-3 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/70 text-xs font-bold text-emerald-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Take Profit (TP)</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#0B0E14]/70 border border-dashed border-[#253047] p-3.5 text-center space-y-1">
              <p className="text-xs font-medium text-slate-300">
                {lang === 'ms'
                  ? 'Tiada posisi simulasi aktif.'
                  : 'No active simulated position.'}
              </p>
              <p className="text-[11px] text-slate-500">
                {lang === 'ms'
                  ? 'Tekan TEST SELL atau TEST BUY untuk menguji isyarat secara langsung tanpa menjejaskan jadual %PL.'
                  : 'Tap TEST SELL or TEST BUY to practice live without affecting the %PL accuracy table.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
