import { IChartApi, ISeriesApi } from 'lightweight-charts';
import { Candle, ChartPoint, DrawingObject } from '../../../types/market';
import { ChartNewsMarker, PreNewsChartMarker } from '../../../services/calendarFeed';
import {
  AndrewsPitchforkResult,
  BreakoutBoxFibResult,
  BreakoutSessionWindow,
} from '../../../indicators/core';

export interface PixelPoint {
  x: number;
  y: number;
}

export interface CoordMapper {
  timeToX: (time: number) => number | null;
  xToTime: (x: number) => number | null;
  priceToY: (price: number) => number | null;
  yToPrice: (y: number) => number | null;
}

export function createCoordMapper(
  chart: IChartApi,
  series: ISeriesApi<'Candlestick'>,
  candles: Candle[]
): CoordMapper {
  const timeScale = chart.timeScale();
  const interval =
    candles.length > 1
      ? Math.max(60, candles[candles.length - 1].time - candles[candles.length - 2].time)
      : 900;

  const findLogicalForTime = (time: number): number | null => {
    if (!candles.length) return null;
    const first = candles[0].time;
    const last = candles[candles.length - 1].time;

    if (time < first) {
      return (time - first) / interval;
    }
    if (time > last) {
      return candles.length - 1 + (time - last) / interval;
    }

    let lo = 0;
    let hi = candles.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const t = candles[mid].time;
      if (t === time) return mid;
      if (t < time) lo = mid + 1;
      else hi = mid - 1;
    }
    // Interpolate between hi and lo
    if (hi >= 0 && lo < candles.length) {
      const t0 = candles[hi].time;
      const t1 = candles[lo].time;
      if (t1 > t0) return hi + (time - t0) / (t1 - t0);
    }
    return lo;
  };

  return {
    timeToX: (time: number) => {
      const direct = timeScale.timeToCoordinate(time as any);
      if (direct !== null) return direct;
      const logical = findLogicalForTime(time);
      if (logical === null) return null;
      return timeScale.logicalToCoordinate(logical as any);
    },
    xToTime: (x: number) => {
      const direct = timeScale.coordinateToTime(x);
      if (direct !== null && typeof direct === 'number') return direct;
      const logical = timeScale.coordinateToLogical(x);
      if (logical === null || !candles.length) return null;
      const idx = Math.round(logical);
      if (idx >= 0 && idx < candles.length) {
        return candles[idx].time;
      }
      if (idx < 0) {
        return Math.round(candles[0].time + logical * interval);
      }
      return Math.round(
        candles[candles.length - 1].time + (logical - (candles.length - 1)) * interval
      );
    },
    priceToY: (price: number) => series.priceToCoordinate(price),
    yToPrice: (y: number) => series.coordinateToPrice(y),
  };
}

function applyStrokeStyle(ctx: CanvasRenderingContext2D, style: DrawingObject['lineStyle']) {
  if (style === 'dashed') ctx.setLineDash([6, 4]);
  else if (style === 'dotted') ctx.setLineDash([2, 3]);
  else ctx.setLineDash([]);
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function distToRay(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, t);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(59,130,246,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function getDrawingPixelPoints(
  drawing: DrawingObject,
  mapper: CoordMapper
): PixelPoint[] | null {
  const pts: PixelPoint[] = [];
  for (const pt of drawing.points) {
    const x = mapper.timeToX(pt.time);
    const y = mapper.priceToY(pt.price);
    if (x === null || y === null || !Number.isFinite(x) || !Number.isFinite(y)) {
      return null;
    }
    pts.push({ x, y });
  }
  return pts;
}

export interface HitResult {
  drawingId: string;
  handleIndex: number | null; // null = body hit, 0/1/2 = specific anchor handle
}

export function hitTestDrawings(
  drawings: DrawingObject[],
  selectedId: string | null,
  px: number,
  py: number,
  mapper: CoordMapper,
  width: number,
  height: number,
  tolerance = 12
): HitResult | null {
  // Check selected drawing handles first for priority grabbing
  if (selectedId) {
    const sel = drawings.find((d) => d.id === selectedId);
    if (sel) {
      const pts = getDrawingPixelPoints(sel, mapper);
      if (pts) {
        for (let i = 0; i < pts.length; i++) {
          if (Math.hypot(px - pts[i].x, py - pts[i].y) <= tolerance + 4) {
            return { drawingId: sel.id, handleIndex: i };
          }
        }
      }
    }
  }

  for (let idx = drawings.length - 1; idx >= 0; idx--) {
    const d = drawings[idx];
    const pts = getDrawingPixelPoints(d, mapper);
    if (!pts || pts.length === 0) continue;

    // Anchor hit
    for (let i = 0; i < pts.length; i++) {
      if (Math.hypot(px - pts[i].x, py - pts[i].y) <= tolerance + 2) {
        return { drawingId: d.id, handleIndex: i };
      }
    }

    switch (d.type) {
      case 'hline': {
        if (Math.abs(py - pts[0].y) <= tolerance) {
          return { drawingId: d.id, handleIndex: null };
        }
        break;
      }
      case 'vline': {
        if (Math.abs(px - pts[0].x) <= tolerance) {
          return { drawingId: d.id, handleIndex: null };
        }
        break;
      }
      case 'trendline': {
        if (pts.length >= 2 && distToSegment(px, py, pts[0].x, pts[0].y, pts[1].x, pts[1].y) <= tolerance) {
          return { drawingId: d.id, handleIndex: null };
        }
        break;
      }
      case 'ray': {
        if (pts.length >= 2 && distToRay(px, py, pts[0].x, pts[0].y, pts[1].x, pts[1].y) <= tolerance) {
          return { drawingId: d.id, handleIndex: null };
        }
        break;
      }
      case 'rect': {
        if (pts.length >= 2) {
          const minX = Math.min(pts[0].x, pts[1].x);
          const maxX = Math.max(pts[0].x, pts[1].x);
          const minY = Math.min(pts[0].y, pts[1].y);
          const maxY = Math.max(pts[0].y, pts[1].y);
          if (px >= minX - tolerance && px <= maxX + tolerance && py >= minY - tolerance && py <= maxY + tolerance) {
            return { drawingId: d.id, handleIndex: null };
          }
        }
        break;
      }
      case 'fib': {
        if (pts.length >= 2) {
          const minX = Math.min(pts[0].x, pts[1].x);
          const maxX = Math.max(pts[0].x, pts[1].x);
          const minY = Math.min(pts[0].y, pts[1].y);
          const maxY = Math.max(pts[0].y, pts[1].y);
          if (px >= minX - tolerance && px <= maxX + tolerance && py >= minY - tolerance && py <= maxY + tolerance) {
            return { drawingId: d.id, handleIndex: null };
          }
        }
        break;
      }
      case 'long_rr':
      case 'short_rr': {
        if (pts.length >= 3) {
          const xStart = Math.min(pts[0].x, pts[1].x);
          const xEnd = Math.max(pts[0].x, pts[1].x);
          const minY = Math.min(pts[0].y, pts[1].y, pts[2].y);
          const maxY = Math.max(pts[0].y, pts[1].y, pts[2].y);
          if (px >= xStart - tolerance && px <= xEnd + tolerance && py >= minY - tolerance && py <= maxY + tolerance) {
            return { drawingId: d.id, handleIndex: null };
          }
        }
        break;
      }
    }
    void width;
    void height;
  }

  return null;
}

const FIB_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];

export interface SessionOverlaysData {
  sessions: BreakoutSessionWindow[];
  boxes: Array<{ box: BreakoutBoxFibResult; color: string }>;
  pitchfork?: {
    result: AndrewsPitchforkResult;
    medianColor: string;
    upperColor: string;
    lowerColor: string;
  } | null;
  autoFibBox?: {
    startTime: number;
    endTime: number;
    highPrice: number;
    lowPrice: number;
    lookbackDays: number;
    color: string;
  } | null;
  preNewsMarkers?: PreNewsChartMarker[];
}

export function renderDrawingsAndMarkers(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  drawings: DrawingObject[],
  draftDrawing: DrawingObject | null,
  selectedId: string | null,
  mapper: CoordMapper,
  decimals: number,
  newsMarkers: ChartNewsMarker[],
  sessionOverlays?: SessionOverlaysData
) {
  ctx.clearRect(0, 0, width, height);

  // 0. Render Triple Breakout session shading & ABO/LBO breakout boxes
  if (sessionOverlays) {
    for (const s of sessionOverlays.sessions) {
      const x1 = mapper.timeToX(s.startTime);
      const x2 = mapper.timeToX(s.endTime);
      if (x1 === null || x2 === null) continue;

      if (s.startTime === s.endTime || Math.abs(x2 - x1) < 2) {
        if (x1 < -10 || x1 > width + 10) continue;
        ctx.save();
        ctx.strokeStyle = hexToRgba(s.color, 0.75);
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(x1, 0);
        ctx.lineTo(x1, height);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillStyle = s.color;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(s.session, x1 + 4, 8);
        ctx.restore();
        continue;
      }

      const left = Math.min(x1, x2) - 4;
      const boxW = Math.max(Math.abs(x2 - x1) + 8, 12);
      if (left + boxW < 0 || left > width) continue;

      ctx.save();
      ctx.fillStyle = hexToRgba(s.color, 0.08);
      ctx.fillRect(left, 0, boxW, height);
      ctx.strokeStyle = hexToRgba(s.color, 0.45);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(left, 0);
      ctx.lineTo(left, height);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = s.color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(s.session, left + 4, height - 6);
      ctx.restore();
    }

    for (const item of sessionOverlays.boxes) {
      const { box, color } = item;
      const x1 = mapper.timeToX(box.startTime);
      const x2 = mapper.timeToX(box.endTime);
      const y1 = mapper.priceToY(box.highT);
      const y2 = mapper.priceToY(box.lowR);
      if (x1 === null || x2 === null || y1 === null || y2 === null) continue;

      const left = Math.min(x1, x2) - 4;
      const boxW = Math.max(Math.abs(x2 - x1) + 8, 18);
      const top = Math.min(y1, y2);
      const boxH = Math.max(Math.abs(y2 - y1), 4);

      ctx.save();
      ctx.fillStyle = hexToRgba(color, 0.14);
      ctx.fillRect(left, top, boxW, boxH);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([]);
      ctx.strokeRect(left, top, boxW, boxH);

      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${box.kind} BOX (${box.rangePips.toFixed(1)}p)`, left + 4, top - 3);
      ctx.restore();
    }

    // 0b. Auto-Fibonacci Lookback Window Highlight Box
    if (sessionOverlays.autoFibBox) {
      const fb = sessionOverlays.autoFibBox;
      const x1 = mapper.timeToX(fb.startTime);
      const x2 = mapper.timeToX(fb.endTime);
      const y1 = mapper.priceToY(fb.highPrice);
      const y2 = mapper.priceToY(fb.lowPrice);
      if (x1 !== null && x2 !== null && y1 !== null && y2 !== null) {
        const left = Math.min(x1, x2) - 3;
        const boxW = Math.max(Math.abs(x2 - x1) + 6, 16);
        const top = Math.min(y1, y2);
        const boxH = Math.max(Math.abs(y2 - y1), 4);
        ctx.save();
        ctx.fillStyle = hexToRgba(fb.color, 0.06);
        ctx.fillRect(left, top, boxW, boxH);
        ctx.strokeStyle = hexToRgba(fb.color, 0.5);
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(left, top, boxW, boxH);
        ctx.setLineDash([]);
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillStyle = fb.color;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`AUTO FIB (${fb.lookbackDays}D)`, left + 4, top - 3);
        ctx.restore();
      }
    }

    // 0c. Serampang Andrews (Andrews' Pitchfork / AML)
    if (sessionOverlays.pitchfork) {
      const { result, medianColor, upperColor, lowerColor } = sessionOverlays.pitchfork;
      const x0 = mapper.timeToX(result.p0.time);
      const y0 = mapper.priceToY(result.p0.price);
      const xU = mapper.timeToX(result.upperAnchor.time);
      const yU = mapper.priceToY(result.upperAnchor.price);
      const xL = mapper.timeToX(result.lowerAnchor.time);
      const yL = mapper.priceToY(result.lowerAnchor.price);
      const xM = mapper.timeToX(result.midpoint.time);
      const yM = mapper.priceToY(result.midpoint.price);
      const xEnd = mapper.timeToX(result.endTime);

      if (
        x0 !== null &&
        y0 !== null &&
        xU !== null &&
        yU !== null &&
        xL !== null &&
        yL !== null &&
        xM !== null &&
        yM !== null &&
        xEnd !== null
      ) {
        const yMedEnd = mapper.priceToY(
          result.p0.price + result.slopePerSec * (result.endTime - result.p0.time)
        );
        const yUpperEnd = mapper.priceToY(
          result.upperAnchor.price + result.slopePerSec * (result.endTime - result.upperAnchor.time)
        );
        const yLowerEnd = mapper.priceToY(
          result.lowerAnchor.price + result.slopePerSec * (result.endTime - result.lowerAnchor.time)
        );

        if (yMedEnd !== null && yUpperEnd !== null && yLowerEnd !== null) {
          ctx.save();

          // Optional parallel / equidistant 50% channel lines
          if (result.showChannel) {
            ctx.strokeStyle = hexToRgba(medianColor, 0.45);
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 4]);

            // P1 to P2 base connector
            ctx.beginPath();
            ctx.moveTo(xU, yU);
            ctx.lineTo(xL, yL);
            ctx.stroke();

            // Upper-Mid 50% parallel channel
            const uMidStartX = (xM + xU) / 2;
            const uMidStartY = (yM + yU) / 2;
            const uMidEndY = (yMedEnd + yUpperEnd) / 2;
            ctx.beginPath();
            ctx.moveTo(uMidStartX, uMidStartY);
            ctx.lineTo(xEnd, uMidEndY);
            ctx.stroke();

            // Lower-Mid 50% parallel channel
            const lMidStartX = (xM + xL) / 2;
            const lMidStartY = (yM + yL) / 2;
            const lMidEndY = (yMedEnd + yLowerEnd) / 2;
            ctx.beginPath();
            ctx.moveTo(lMidStartX, lMidStartY);
            ctx.lineTo(xEnd, lMidEndY);
            ctx.stroke();
          }

          // Median Line (AML)
          ctx.setLineDash([]);
          ctx.strokeStyle = medianColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(xEnd, yMedEnd);
          ctx.stroke();

          // Upper Parallel Line (Resistance)
          ctx.strokeStyle = upperColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(xU, yU);
          ctx.lineTo(xEnd, yUpperEnd);
          ctx.stroke();

          // Lower Parallel Line (Support)
          ctx.strokeStyle = lowerColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(xL, yL);
          ctx.lineTo(xEnd, yLowerEnd);
          ctx.stroke();

          // Anchor dots & labels
          const anchors = [
            { x: x0, y: y0, color: medianColor, tag: 'P0' },
            { x: xU, y: yU, color: upperColor, tag: 'H' },
            { x: xL, y: yL, color: lowerColor, tag: 'L' },
          ];
          for (const a of anchors) {
            ctx.beginPath();
            ctx.arc(a.x, a.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = a.color;
            ctx.fill();
            ctx.strokeStyle = '#0B0E14';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          const labelX = Math.min(width - 8, xEnd - 4);
          ctx.fillStyle = medianColor;
          ctx.fillText('AML', labelX, yMedEnd - 4);
          ctx.fillStyle = upperColor;
          ctx.fillText('UML', labelX, yUpperEnd - 4);
          ctx.fillStyle = lowerColor;
          ctx.fillText('LML', labelX, yLowerEnd + 12);

          ctx.restore();
        }
      }
    }

    // 0d. Subtle Vertical Markers for Imminent Pre-News matching Active Symbol
    if (sessionOverlays.preNewsMarkers && sessionOverlays.preNewsMarkers.length) {
      for (const pm of sessionOverlays.preNewsMarkers) {
        const x = mapper.timeToX(pm.timeSec);
        if (x === null || x < -20 || x > width + 40) continue;
        ctx.save();
        ctx.strokeStyle = hexToRgba(pm.color, 0.55);
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, 18);
        ctx.lineTo(x, height - 4);
        ctx.stroke();

        ctx.setLineDash([]);
        const label = `${pm.event.currency} • ${pm.countdownLabel}`;
        ctx.font = '700 10px "JetBrains Mono", monospace';
        const tw = ctx.measureText(label).width + 10;
        const clampedX = Math.min(Math.max(4, x - tw / 2), Math.max(4, width - tw - 4));
        ctx.fillStyle = hexToRgba(pm.color, 0.22);
        ctx.fillRect(clampedX, 4, tw, 16);
        ctx.strokeStyle = hexToRgba(pm.color, 0.8);
        ctx.lineWidth = 1;
        ctx.strokeRect(clampedX, 4, tw, 16);
        ctx.fillStyle = '#F8FAFC';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, clampedX + tw / 2, 12);
        ctx.restore();
      }
    }
  }

  // 1. Render High-Impact News Markers along timeline
  for (const m of newsMarkers) {
    const x = mapper.timeToX(m.candleTime);
    if (x === null || x < -20 || x > width + 20) continue;

    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.42)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height - 22);
    ctx.stroke();

    // Small event badge at bottom of pane
    ctx.setLineDash([]);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(x, height - 13, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.events.length > 1 ? String(m.events.length) : '!', x, height - 12.5);
    ctx.restore();
  }

  // 2. Render Drawings
  const all = draftDrawing ? [...drawings, draftDrawing] : drawings;

  for (const d of all) {
    const pts = getDrawingPixelPoints(d, mapper);
    if (!pts || pts.length === 0) continue;
    const isSelected = d.id === selectedId;

    ctx.save();
    ctx.strokeStyle = d.color;
    ctx.lineWidth = d.lineWidth;
    applyStrokeStyle(ctx, d.lineStyle);

    switch (d.type) {
      case 'hline': {
        const y = pts[0].y;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        // Price badge
        ctx.setLineDash([]);
        const label = d.points[0].price.toFixed(decimals);
        ctx.font = '600 10px "JetBrains Mono", monospace';
        const tw = ctx.measureText(label).width + 10;
        ctx.fillStyle = d.color;
        ctx.fillRect(width - tw - 4, y - 9, tw, 18);
        ctx.fillStyle = '#0B0E14';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, width - tw / 2 - 4, y);
        break;
      }

      case 'vline': {
        const x = pts[0].x;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        break;
      }

      case 'trendline': {
        if (pts.length >= 2) {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[1].x, pts[1].y);
          ctx.stroke();
        }
        break;
      }

      case 'ray': {
        if (pts.length >= 2) {
          const dx = pts[1].x - pts[0].x;
          const dy = pts[1].y - pts[0].y;
          const len = Math.hypot(dx, dy);
          if (len > 0.5) {
            const scale = Math.max(width, height) * 3 / len;
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            ctx.lineTo(pts[0].x + dx * scale, pts[0].y + dy * scale);
            ctx.stroke();
          }
        }
        break;
      }

      case 'rect': {
        if (pts.length >= 2) {
          const x = Math.min(pts[0].x, pts[1].x);
          const y = Math.min(pts[0].y, pts[1].y);
          const w = Math.abs(pts[1].x - pts[0].x);
          const h = Math.abs(pts[1].y - pts[0].y);
          ctx.fillStyle = hexToRgba(d.color, d.fillOpacity ?? 0.14);
          ctx.fillRect(x, y, w, h);
          ctx.strokeRect(x, y, w, h);
        }
        break;
      }

      case 'fib': {
        if (pts.length >= 2) {
          const x1 = Math.min(pts[0].x, pts[1].x);
          const x2 = Math.max(pts[0].x, pts[1].x);
          const p1 = d.points[0].price;
          const p2 = d.points[1].price;
          const y1 = pts[0].y;
          const y2 = pts[1].y;

          // Subtle diagonal guide
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.globalAlpha = 0.5;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[1].x, pts[1].y);
          ctx.stroke();
          ctx.restore();

          for (let i = 0; i < FIB_LEVELS.length; i++) {
            const lvl = FIB_LEVELS[i];
            const y = y1 + (y2 - y1) * lvl;
            const priceVal = p1 + (p2 - p1) * lvl;

            if (i < FIB_LEVELS.length - 1) {
              const nextY = y1 + (y2 - y1) * FIB_LEVELS[i + 1];
              ctx.fillStyle = hexToRgba(d.color, i % 2 === 0 ? 0.06 : 0.11);
              ctx.fillRect(x1, Math.min(y, nextY), Math.max(x2 - x1, 40), Math.abs(nextY - y));
            }

            ctx.setLineDash(lvl === 0 || lvl === 1 ? [] : [4, 3]);
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.lineTo(Math.max(x2, x1 + 60), y);
            ctx.stroke();

            ctx.setLineDash([]);
            ctx.font = '500 10px "JetBrains Mono", monospace';
            ctx.fillStyle = d.color;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'bottom';
            ctx.fillText(`${lvl.toFixed(3)} (${priceVal.toFixed(decimals)})`, x1 + 4, y - 2);
          }
        }
        break;
      }

      case 'long_rr':
      case 'short_rr': {
        if (pts.length >= 3) {
          const xStart = Math.min(pts[0].x, pts[1].x);
          const w = Math.max(Math.abs(pts[1].x - pts[0].x), 72);
          const entryY = pts[0].y;
          const slY = pts[1].y;
          const tpY = pts[2].y;

          const entryPrice = d.points[0].price;
          const slPrice = d.points[1].price;
          const tpPrice = d.points[2].price;

          // Profit zone (Entry -> TP)
          ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
          ctx.fillRect(xStart, Math.min(entryY, tpY), w, Math.abs(tpY - entryY));
          ctx.strokeStyle = '#10B981';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([]);
          ctx.strokeRect(xStart, Math.min(entryY, tpY), w, Math.abs(tpY - entryY));

          // Risk zone (Entry -> SL)
          ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
          ctx.fillRect(xStart, Math.min(entryY, slY), w, Math.abs(slY - entryY));
          ctx.strokeStyle = '#EF4444';
          ctx.strokeRect(xStart, Math.min(entryY, slY), w, Math.abs(slY - entryY));

          // Entry divider
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(xStart, entryY);
          ctx.lineTo(xStart + w, entryY);
          ctx.stroke();

          const risk = Math.abs(entryPrice - slPrice);
          const reward = Math.abs(tpPrice - entryPrice);
          const rr = risk > 0 ? (reward / risk).toFixed(2) : '0.00';

          // Center R:R Pill label
          const label = `R:R 1:${rr}`;
          ctx.font = '600 10px "JetBrains Mono", monospace';
          const tw = ctx.measureText(label).width + 12;
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(xStart + w / 2 - tw / 2, entryY - 10, tw, 20);
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1;
          ctx.strokeRect(xStart + w / 2 - tw / 2, entryY - 10, tw, 20);
          ctx.fillStyle = '#F8FAFC';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, xStart + w / 2, entryY);

          // TP / SL numeric labels
          ctx.font = '500 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillStyle = '#34D399';
          ctx.fillText(`TP ${tpPrice.toFixed(decimals)}`, xStart + 6, tpY + (tpY < entryY ? 12 : -12));
          ctx.fillStyle = '#F87171';
          ctx.fillText(`SL ${slPrice.toFixed(decimals)}`, xStart + 6, slY + (slY > entryY ? -12 : 12));
        }
        break;
      }
    }

    // Selection handles
    if (isSelected) {
      ctx.setLineDash([]);
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = d.locked ? '#F59E0B' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = d.color;
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

export function createDefaultPointsForTool(
  type: DrawingObject['type'],
  p1: ChartPoint,
  p2?: ChartPoint
): ChartPoint[] {
  if (type === 'hline' || type === 'vline') {
    return [p1];
  }
  const second = p2 || p1;
  if (type === 'long_rr') {
    const risk = Math.max(Math.abs(second.price - p1.price), p1.price * 0.0025);
    return [
      p1,
      { time: second.time, price: p1.price - risk },
      { time: second.time, price: p1.price + risk * 2 },
    ];
  }
  if (type === 'short_rr') {
    const risk = Math.max(Math.abs(second.price - p1.price), p1.price * 0.0025);
    return [
      p1,
      { time: second.time, price: p1.price + risk },
      { time: second.time, price: p1.price - risk * 2 },
    ];
  }
  return [p1, second];
}
