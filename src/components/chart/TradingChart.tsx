import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  IChartApi,
  IPriceLine,
  ISeriesApi,
  ISeriesMarkersPluginApi,
  LineSeries,
  LineStyle,
  SeriesMarker,
  Time,
  createChart,
  createSeriesMarkers,
} from 'lightweight-charts';
import {
  Candle,
  ChartPoint,
  CoreIndicatorSettings,
  DrawingObject,
  DrawingToolType,
  Language,
  WatchlistSymbolId,
} from '../../types/market';
import {
  calculateATR,
  calculateAlligator,
  calculateAndrewsPitchfork,
  calculateAsianBreakout,
  calculateAutoFib,
  calculateBollingerBands,
  calculateCaReS,
  calculateGapTrading,
  calculateIchimoku,
  calculateKaedah00ke08,
  calculateKaedah00ke12,
  calculateKaedah150,
  calculateKaedahMalas,
  calculateLicik15,
  calculateLilinAmerika3,
  calculateLilinBritish4,
  calculateLilinJepun4,
  calculateLondonBreakout,
  calculateMACD,
  calculateMovingAverage,
  calculatePivotH1,
  calculateRSI,
  calculateRugi1000,
  calculateSehariSemalam,
  calculateSenandungSemalam,
  calculateSeparuhSemalam,
  calculateStochastic,
  calculateSubuhIsnin,
  calculateSundayBar,
  calculateTripleBreakout,
  calculateUsBreakout,
  calculateXlitangMalas,
} from '../../indicators/core';
import {
  CustomIndicatorPlugin,
  CustomIndicatorRegistry,
} from '../../indicators/custom/CustomIndicatorRegistry';
import { ChartNewsMarker, PreNewsChartMarker } from '../../services/calendarFeed';
import { getSymbolMeta } from '../../services/marketFeed';
import { getTranslations } from '../../i18n/translations';
import {
  SessionOverlaysData,
  createCoordMapper,
  createDefaultPointsForTool,
  hitTestDrawings,
  renderDrawingsAndMarkers,
} from './drawings/drawingEngine';

interface TradingChartProps {
  lang: Language;
  symbol: WatchlistSymbolId;
  candles: Candle[];
  coreIndicators: CoreIndicatorSettings;
  customPlugins: CustomIndicatorPlugin[];
  activeTool: DrawingToolType;
  onToolComplete: () => void;
  drawings: DrawingObject[];
  onDrawingsChange: (next: DrawingObject[]) => void;
  selectedDrawingId: string | null;
  onSelectDrawing: (id: string | null) => void;
  newsMarkers: ChartNewsMarker[];
  preNewsMarkers?: PreNewsChartMarker[];
  spreadPips?: number;
}

interface DragState {
  mode: 'create' | 'move' | 'handle';
  drawingId: string;
  handleIndex?: number;
  startPointer: { x: number; y: number };
  startPoints: ChartPoint[];
}

export const TradingChart: React.FC<TradingChartProps> = ({
  lang,
  symbol,
  candles,
  coreIndicators,
  customPlugins,
  activeTool,
  onToolComplete,
  drawings,
  onDrawingsChange,
  selectedDrawingId,
  onSelectDrawing,
  newsMarkers,
  preNewsMarkers = [],
  spreadPips = 0,
}) => {
  const t = getTranslations(lang);
  const meta = getSymbolMeta(symbol);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const markersApiRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  const indicatorSeriesRefs = useRef<Array<ISeriesApi<any>>>([]);
  const strategyPriceLinesRef = useRef<IPriceLine[]>([]);
  const spreadPriceLinesRef = useRef<{ bid: IPriceLine | null; ask: IPriceLine | null }>({
    bid: null,
    ask: null,
  });

  const [hoveredCandle, setHoveredCandle] = useState<Candle | null>(null);
  const [hoveredNews, setHoveredNews] = useState<{
    marker: ChartNewsMarker;
    x: number;
    y: number;
  } | null>(null);
  const [paneSize, setPaneSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const dragRef = useRef<DragState | null>(null);
  const draftDrawingRef = useRef<DrawingObject | null>(null);
  const prevHistoryKeyRef = useRef<string>('');
  const candlesRef = useRef<Candle[]>(candles);
  candlesRef.current = candles;
  const drawingsRef = useRef<DrawingObject[]>(drawings);
  drawingsRef.current = drawings;
  const selectedIdRef = useRef<string | null>(selectedDrawingId);
  selectedIdRef.current = selectedDrawingId;
  const newsMarkersRef = useRef<ChartNewsMarker[]>(newsMarkers);
  newsMarkersRef.current = newsMarkers;
  const sessionOverlaysRef = useRef<SessionOverlaysData>({ sessions: [], boxes: [] });

  const redrawCanvas = () => {
    const chart = chartRef.current;
    const series = candleSeriesRef.current;
    const canvas = canvasRef.current;
    if (!chart || !series || !canvas) return;

    const ps = chart.paneSize(0);
    if (ps.width <= 0 || ps.height <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.floor(ps.width * dpr);
    const targetH = Math.floor(ps.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);

    const mapper = createCoordMapper(chart, series, candlesRef.current);
    renderDrawingsAndMarkers(
      ctx,
      ps.width,
      ps.height,
      drawingsRef.current,
      draftDrawingRef.current,
      selectedIdRef.current,
      mapper,
      meta.decimals,
      newsMarkersRef.current,
      sessionOverlaysRef.current
    );
    ctx.restore();
  };

  // Initialize Lightweight Chart once
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = createChart(el, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: '#0B0E14' },
        textColor: '#94A3B8',
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 11,
        panes: {
          separatorColor: '#1E2638',
          separatorHoverColor: '#3B82F6',
          enableResize: true,
        },
      },
      grid: {
        vertLines: { color: '#141926' },
        horzLines: { color: '#141926' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#475569', style: LineStyle.Dashed, labelBackgroundColor: '#1E293B' },
        horzLine: { color: '#475569', style: LineStyle.Dashed, labelBackgroundColor: '#1E293B' },
      },
      rightPriceScale: {
        borderColor: '#1E2638',
        scaleMargins: { top: 0.08, bottom: 0.08 },
      },
      timeScale: {
        borderColor: '#1E2638',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 10,
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true,
      },
      handleScale: {
        mouseWheel: true,
        pinch: true,
        axisPressedMouseMove: true,
      },
    });

    const mainSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10B981',
      downColor: '#EF4444',
      borderVisible: false,
      wickUpColor: '#10B981',
      wickDownColor: '#EF4444',
      priceFormat: {
        type: 'price',
        precision: meta.decimals,
        minMove: Number((1 / Math.pow(10, meta.decimals)).toFixed(meta.decimals)),
      },
    });

    const markersApi = createSeriesMarkers(mainSeries, []);

    chartRef.current = chart;
    candleSeriesRef.current = mainSeries;
    markersApiRef.current = markersApi;

    const syncPaneOverlay = () => {
      const ps = chart.paneSize(0);
      setPaneSize({ width: ps.width, height: ps.height });
      requestAnimationFrame(redrawCanvas);
    };

    chart.timeScale().subscribeVisibleLogicalRangeChange(() => {
      requestAnimationFrame(redrawCanvas);
    });

    chart.subscribeCrosshairMove((param) => {
      if (!param.time) {
        setHoveredCandle(null);
        return;
      }
      const data = param.seriesData.get(mainSeries) as
        | { open: number; high: number; low: number; close: number }
        | undefined;
      if (data && typeof param.time === 'number') {
        const match = candlesRef.current.find((c) => c.time === param.time);
        setHoveredCandle(
          match || {
            time: param.time,
            open: data.open,
            high: data.high,
            low: data.low,
            close: data.close,
            volume: 0,
          }
        );
      }
    });

    const ro = new ResizeObserver(syncPaneOverlay);
    ro.observe(el);
    syncPaneOverlay();

    return () => {
      ro.disconnect();
      markersApi.detach();
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      markersApiRef.current = null;
      indicatorSeriesRefs.current = [];
      spreadPriceLinesRef.current = { bid: null, ask: null };
    };
  }, []);

  // Update price format precision when symbol changes
  useEffect(() => {
    if (!candleSeriesRef.current) return;
    candleSeriesRef.current.applyOptions({
      priceFormat: {
        type: 'price',
        precision: meta.decimals,
        minMove: Number((1 / Math.pow(10, meta.decimals)).toFixed(meta.decimals)),
      },
    });
  }, [meta.decimals]);

  // Sync candle data (incremental update on tick vs full setData on symbol/timeframe change)
  useEffect(() => {
    const series = candleSeriesRef.current;
    const chart = chartRef.current;
    if (!series || !chart) return;

    if (!candles.length) {
      series.setData([]);
      prevHistoryKeyRef.current = '';
      requestAnimationFrame(redrawCanvas);
      return;
    }

    const firstTime = candles[0].time;
    const historyKey = `${symbol}_${firstTime}_${candles.length > 1 ? candles[1].time - firstTime : 0}`;
    const last = candles[candles.length - 1];

    if (
      prevHistoryKeyRef.current === historyKey &&
      candles.length > 1
    ) {
      // Incremental live tick update
      series.update({
        time: last.time as Time,
        open: last.open,
        high: last.high,
        low: last.low,
        close: last.close,
      });
    } else {
      prevHistoryKeyRef.current = historyKey;
      series.setData(
        candles.map((c) => ({
          time: c.time as Time,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      );
      chart.timeScale().fitContent();
    }

    requestAnimationFrame(redrawCanvas);
  }, [candles, symbol]);

  // Compute & Render Core + Custom Indicators across Main Pane & Sub-Panes
  const indicatorOutputs = useMemo(() => {
    return {
      ma: coreIndicators.ma.enabled ? calculateMovingAverage(candles, coreIndicators.ma) : null,
      bb: coreIndicators.bb.enabled ? calculateBollingerBands(candles, coreIndicators.bb) : null,
      ichimoku: coreIndicators.ichimoku.enabled
        ? calculateIchimoku(candles, coreIndicators.ichimoku)
        : null,
      rsi: coreIndicators.rsi.enabled ? calculateRSI(candles, coreIndicators.rsi) : null,
      macd: coreIndicators.macd.enabled ? calculateMACD(candles, coreIndicators.macd) : null,
      stoch: coreIndicators.stoch.enabled
        ? calculateStochastic(candles, coreIndicators.stoch)
        : null,
      atr: coreIndicators.atr.enabled ? calculateATR(candles, coreIndicators.atr) : null,
      alligator: coreIndicators.alligator?.enabled
        ? calculateAlligator(candles, coreIndicators.alligator)
        : null,
      autoFib: coreIndicators.autoFib?.enabled
        ? calculateAutoFib(candles, coreIndicators.autoFib)
        : null,
      andrewsPitchfork: coreIndicators.andrewsPitchfork?.enabled
        ? calculateAndrewsPitchfork(candles, coreIndicators.andrewsPitchfork)
        : null,
      gapTrading: coreIndicators.gapTrading?.enabled
        ? calculateGapTrading(candles, symbol, coreIndicators.gapTrading)
        : null,
      sundayBar: coreIndicators.sundayBar?.enabled
        ? calculateSundayBar(candles, symbol, coreIndicators.sundayBar)
        : null,
      pivotH1: coreIndicators.pivotH1?.enabled ? calculatePivotH1(candles) : null,
      tripleBreakout: coreIndicators.tripleBreakout?.enabled
        ? calculateTripleBreakout(candles, coreIndicators.tripleBreakout)
        : null,
      asianBreakout: coreIndicators.asianBreakout?.enabled
        ? calculateAsianBreakout(candles, symbol, coreIndicators.asianBreakout)
        : null,
      londonBreakout: coreIndicators.londonBreakout?.enabled
        ? calculateLondonBreakout(candles, symbol, coreIndicators.londonBreakout)
        : null,
      usBreakout: coreIndicators.usBreakout?.enabled
        ? calculateUsBreakout(candles, symbol, coreIndicators.usBreakout)
        : null,
      senandungSemalam: coreIndicators.senandungSemalam?.enabled
        ? calculateSenandungSemalam(candles, symbol, coreIndicators.senandungSemalam)
        : null,
      kaedah150: coreIndicators.kaedah150?.enabled
        ? calculateKaedah150(candles, symbol, coreIndicators.kaedah150)
        : null,
      subuhIsnin: coreIndicators.subuhIsnin?.enabled
        ? calculateSubuhIsnin(candles, symbol, coreIndicators.subuhIsnin)
        : null,
      sehariSemalam: coreIndicators.sehariSemalam?.enabled
        ? calculateSehariSemalam(candles, symbol, coreIndicators.sehariSemalam)
        : null,
      caReS: coreIndicators.caReS?.enabled
        ? calculateCaReS(candles, symbol, coreIndicators.caReS)
        : null,
      kaedah00ke12: coreIndicators.kaedah00ke12?.enabled
        ? calculateKaedah00ke12(candles, symbol, coreIndicators.kaedah00ke12)
        : null,
      kaedah00ke08: coreIndicators.kaedah00ke08?.enabled
        ? calculateKaedah00ke08(candles, symbol, coreIndicators.kaedah00ke08)
        : null,
      separuhSemalam: coreIndicators.separuhSemalam?.enabled
        ? calculateSeparuhSemalam(candles, symbol, coreIndicators.separuhSemalam)
        : null,
      lilinJepun4: coreIndicators.lilinJepun4?.enabled
        ? calculateLilinJepun4(candles, symbol, coreIndicators.lilinJepun4)
        : null,
      lilinBritish4: coreIndicators.lilinBritish4?.enabled
        ? calculateLilinBritish4(candles, symbol, coreIndicators.lilinBritish4)
        : null,
      lilinAmerika3: coreIndicators.lilinAmerika3?.enabled
        ? calculateLilinAmerika3(candles, symbol, coreIndicators.lilinAmerika3)
        : null,
      kaedahMalas: coreIndicators.kaedahMalas?.enabled
        ? calculateKaedahMalas(candles, symbol, coreIndicators.kaedahMalas)
        : null,
      xlitangMalas: coreIndicators.xlitangMalas?.enabled
        ? calculateXlitangMalas(candles, symbol, coreIndicators.xlitangMalas)
        : null,
      rugi1000: coreIndicators.rugi1000?.enabled
        ? calculateRugi1000(candles, symbol, coreIndicators.rugi1000)
        : null,
      licik15: coreIndicators.licik15?.enabled
        ? calculateLicik15(candles, symbol, coreIndicators.licik15)
        : null,
      custom: customPlugins
        .filter((p) => p.enabled)
        .map((p) => ({ plugin: p, result: CustomIndicatorRegistry.evaluate(p, candles) }))
        .filter((x) => x.result !== null),
    };
  }, [candles, symbol, coreIndicators, customPlugins]);

  // Keep canvas sessionOverlaysRef synced with Triple Breakout, Malas, Licik15 sessions & all breakout boxes
  useEffect(() => {
    const boxes: SessionOverlaysData['boxes'] = [];
    if (indicatorOutputs.asianBreakout) {
      boxes.push({
        box: indicatorOutputs.asianBreakout,
        color: coreIndicators.asianBreakout.boxColor,
      });
    }
    if (indicatorOutputs.londonBreakout) {
      boxes.push({
        box: indicatorOutputs.londonBreakout,
        color: coreIndicators.londonBreakout.boxColor,
      });
    }
    if (indicatorOutputs.usBreakout) {
      boxes.push({
        box: indicatorOutputs.usBreakout,
        color: coreIndicators.usBreakout?.boxColor ?? '#EF4444',
      });
    }
    if (indicatorOutputs.kaedah00ke12) {
      boxes.push({
        box: indicatorOutputs.kaedah00ke12,
        color: coreIndicators.kaedah00ke12?.boxColor ?? '#8B5CF6',
      });
    }
    if (indicatorOutputs.lilinJepun4) {
      boxes.push({
        box: indicatorOutputs.lilinJepun4,
        color: coreIndicators.lilinJepun4?.boxColor ?? '#06B6D4',
      });
    }
    if (indicatorOutputs.lilinBritish4) {
      boxes.push({
        box: indicatorOutputs.lilinBritish4,
        color: coreIndicators.lilinBritish4?.boxColor ?? '#3B82F6',
      });
    }
    if (indicatorOutputs.lilinAmerika3) {
      boxes.push({
        box: indicatorOutputs.lilinAmerika3,
        color: coreIndicators.lilinAmerika3?.boxColor ?? '#F97316',
      });
    }
    const sessions = [
      ...(indicatorOutputs.tripleBreakout?.sessions || []),
      ...(indicatorOutputs.kaedahMalas?.markers || []),
      ...(indicatorOutputs.licik15?.sessions || []),
    ];
    sessionOverlaysRef.current = {
      sessions,
      boxes,
      pitchfork: indicatorOutputs.andrewsPitchfork
        ? {
            result: indicatorOutputs.andrewsPitchfork,
            medianColor: coreIndicators.andrewsPitchfork?.medianColor ?? '#F59E0B',
            upperColor: coreIndicators.andrewsPitchfork?.upperColor ?? '#EF4444',
            lowerColor: coreIndicators.andrewsPitchfork?.lowerColor ?? '#10B981',
          }
        : null,
      autoFibBox: indicatorOutputs.autoFib
        ? {
            startTime: indicatorOutputs.autoFib.startTime,
            endTime: indicatorOutputs.autoFib.endTime,
            highPrice: indicatorOutputs.autoFib.highPrice,
            lowPrice: indicatorOutputs.autoFib.lowPrice,
            lookbackDays: indicatorOutputs.autoFib.lookbackDays,
            color: coreIndicators.autoFib?.lineColor ?? '#38BDF8',
          }
        : null,
      preNewsMarkers,
    };
    requestAnimationFrame(redrawCanvas);
  }, [
    indicatorOutputs.tripleBreakout,
    indicatorOutputs.asianBreakout,
    indicatorOutputs.londonBreakout,
    indicatorOutputs.usBreakout,
    indicatorOutputs.kaedah00ke12,
    indicatorOutputs.lilinJepun4,
    indicatorOutputs.lilinBritish4,
    indicatorOutputs.lilinAmerika3,
    indicatorOutputs.kaedahMalas,
    indicatorOutputs.licik15,
    indicatorOutputs.andrewsPitchfork,
    indicatorOutputs.autoFib,
    coreIndicators.asianBreakout,
    coreIndicators.londonBreakout,
    coreIndicators.usBreakout,
    coreIndicators.kaedah00ke12,
    coreIndicators.lilinJepun4,
    coreIndicators.lilinBritish4,
    coreIndicators.lilinAmerika3,
    coreIndicators.andrewsPitchfork,
    coreIndicators.autoFib,
    preNewsMarkers,
  ]);

  // Sync High-Impact News Markers + Gap Trading + Triple Breakout Candlestick Pattern Markers
  useEffect(() => {
    if (!markersApiRef.current) return;
    const allMarkers: SeriesMarker<Time>[] = newsMarkers.map((m) => ({
      time: m.candleTime as Time,
      position: 'belowBar',
      color: '#EF4444',
      shape: 'arrowUp',
      text: m.events.map((e) => e.currency).join('/'),
    }));

    if (indicatorOutputs.gapTrading) {
      for (const sig of indicatorOutputs.gapTrading.signals) {
        allMarkers.push({
          time: sig.time as Time,
          position: sig.signal === 'BUY' ? 'belowBar' : 'aboveBar',
          color:
            sig.signal === 'BUY'
              ? coreIndicators.gapTrading.buyColor
              : coreIndicators.gapTrading.sellColor,
          shape: sig.signal === 'BUY' ? 'arrowUp' : 'arrowDown',
          text: sig.signal === 'BUY' ? 'BUY GAP' : 'SELL GAP',
        });
      }
    }

    if (indicatorOutputs.tripleBreakout) {
      for (const pat of indicatorOutputs.tripleBreakout.patterns) {
        allMarkers.push({
          time: pat.time as Time,
          position: pat.direction === 'bear' ? 'aboveBar' : 'belowBar',
          color:
            pat.direction === 'bull'
              ? '#10B981'
              : pat.direction === 'bear'
              ? '#EF4444'
              : coreIndicators.tripleBreakout.patternColor,
          shape: pat.direction === 'bear' ? 'arrowDown' : pat.direction === 'bull' ? 'arrowUp' : 'circle',
          text: pat.label,
        });
      }
    }

    if (indicatorOutputs.caReS) {
      for (const sig of indicatorOutputs.caReS.signals) {
        allMarkers.push({
          time: sig.entryTime as Time,
          position: sig.signal === 'BUY' ? 'belowBar' : 'aboveBar',
          color:
            sig.signal === 'BUY'
              ? coreIndicators.caReS?.buyColor ?? '#10B981'
              : coreIndicators.caReS?.sellColor ?? '#EF4444',
          shape: sig.signal === 'BUY' ? 'arrowUp' : 'arrowDown',
          text: sig.signal === 'BUY' ? 'CaReS BUY' : 'CaReS SELL',
        });
      }
    }

    if (indicatorOutputs.xlitangMalas) {
      for (const sig of indicatorOutputs.xlitangMalas.signals) {
        allMarkers.push({
          time: sig.time as Time,
          position: sig.signal === 'BUY' ? 'belowBar' : 'aboveBar',
          color:
            sig.signal === 'BUY'
              ? coreIndicators.xlitangMalas?.buyColor ?? '#10B981'
              : coreIndicators.xlitangMalas?.sellColor ?? '#EF4444',
          shape: sig.signal === 'BUY' ? 'arrowUp' : 'arrowDown',
          text: `Xlitang ${sig.signal}`,
        });
      }
    }

    if (indicatorOutputs.licik15) {
      for (const sig of indicatorOutputs.licik15.signals) {
        allMarkers.push({
          time: sig.time as Time,
          position: sig.signal === 'BUY' ? 'belowBar' : 'aboveBar',
          color:
            sig.signal === 'BUY'
              ? coreIndicators.licik15?.buyColor ?? '#10B981'
              : coreIndicators.licik15?.sellColor ?? '#EF4444',
          shape: sig.signal === 'BUY' ? 'arrowUp' : 'arrowDown',
          text: `LICIK ${sig.signal}`,
        });
      }
    }

    if (indicatorOutputs.alligator && coreIndicators.alligator?.showSignals) {
      for (const sig of indicatorOutputs.alligator.signals) {
        allMarkers.push({
          time: sig.time as Time,
          position: sig.type === 'SELL' ? 'aboveBar' : 'belowBar',
          color:
            sig.type === 'BUY'
              ? '#10B981'
              : sig.type === 'SELL'
              ? '#EF4444'
              : '#F59E0B',
          shape: sig.type === 'BUY' ? 'arrowUp' : sig.type === 'SELL' ? 'arrowDown' : 'circle',
          text: `ALLIG ${sig.type}`,
        });
      }
    }

    allMarkers.sort((a, b) => Number(a.time) - Number(b.time));
    markersApiRef.current.setMarkers(allMarkers);
    requestAnimationFrame(redrawCanvas);
  }, [
    newsMarkers,
    indicatorOutputs.gapTrading,
    indicatorOutputs.tripleBreakout,
    indicatorOutputs.caReS,
    indicatorOutputs.xlitangMalas,
    indicatorOutputs.licik15,
    indicatorOutputs.alligator,
    coreIndicators.gapTrading,
    coreIndicators.tripleBreakout,
    coreIndicators.caReS,
    coreIndicators.xlitangMalas,
    coreIndicators.licik15,
    coreIndicators.alligator,
  ]);

  // Live dotted white Bid / Ask spread lines tracking the current candle price
  useEffect(() => {
    const mainSeries = candleSeriesRef.current;
    if (!mainSeries) return;

    const removeSpreadLines = () => {
      if (spreadPriceLinesRef.current.bid) {
        try {
          mainSeries.removePriceLine(spreadPriceLinesRef.current.bid);
        } catch {
          // Ignore already removed
        }
        spreadPriceLinesRef.current.bid = null;
      }
      if (spreadPriceLinesRef.current.ask) {
        try {
          mainSeries.removePriceLine(spreadPriceLinesRef.current.ask);
        } catch {
          // Ignore already removed
        }
        spreadPriceLinesRef.current.ask = null;
      }
    };

    const validSpread = Number.isFinite(spreadPips) && spreadPips > 0 ? spreadPips : 0;
    const latestCandle = candles.length > 0 ? candles[candles.length - 1] : null;
    if (validSpread <= 0 || !latestCandle) {
      removeSpreadLines();
      return;
    }

    const halfSpread = (validSpread * meta.pipSize) / 2;
    const bidPrice = latestCandle.close - halfSpread;
    const askPrice = latestCandle.close + halfSpread;
    const lineColor = 'rgba(255, 255, 255, 0.78)';

    if (!spreadPriceLinesRef.current.bid) {
      spreadPriceLinesRef.current.bid = mainSeries.createPriceLine({
        price: bidPrice,
        color: lineColor,
        lineWidth: 1,
        lineStyle: LineStyle.Dotted,
        axisLabelVisible: true,
        title: 'BID / SELL',
      });
    } else {
      spreadPriceLinesRef.current.bid.applyOptions({ price: bidPrice });
    }

    if (!spreadPriceLinesRef.current.ask) {
      spreadPriceLinesRef.current.ask = mainSeries.createPriceLine({
        price: askPrice,
        color: lineColor,
        lineWidth: 1,
        lineStyle: LineStyle.Dotted,
        axisLabelVisible: true,
        title: 'ASK / BUY',
      });
    } else {
      spreadPriceLinesRef.current.ask.applyOptions({ price: askPrice });
    }
  }, [spreadPips, candles, meta.pipSize, symbol]);

  // Sync horizontal price lines for Gap Trading, Bar Ahad, Pivot H1, ABO, and LBO
  useEffect(() => {
    const mainSeries = candleSeriesRef.current;
    if (!mainSeries) return;

    for (const pl of strategyPriceLinesRef.current) {
      try {
        mainSeries.removePriceLine(pl);
      } catch {
        // Ignore already removed
      }
    }
    strategyPriceLinesRef.current = [];

    const addLevel = (
      price: number,
      color: string,
      title: string,
      lineWidth: 1 | 2 = 1,
      lineStyle: LineStyle = LineStyle.Dashed
    ) => {
      const pl = mainSeries.createPriceLine({
        price,
        color,
        lineWidth,
        lineStyle,
        axisLabelVisible: true,
        title,
      });
      strategyPriceLinesRef.current.push(pl);
    };

    // 9. Auto-Fibonacci (H1/Daily) Retracement & Extension Levels
    if (indicatorOutputs.autoFib) {
      const fb = indicatorOutputs.autoFib;
      const baseCol = coreIndicators.autoFib?.lineColor ?? '#38BDF8';
      const pivotCol = coreIndicators.autoFib?.pivotColor ?? '#FACC15';
      for (const lvl of fb.levels) {
        addLevel(
          lvl.price,
          lvl.isPivot ? pivotCol : lvl.isExtension ? '#A78BFA' : baseCol,
          `Fib ${lvl.label}`,
          lvl.isPivot ? 2 : 1,
          lvl.pct === 0 || lvl.pct === 100
            ? LineStyle.Solid
            : lvl.isExtension
            ? LineStyle.Dotted
            : LineStyle.Dashed
        );
      }
    }

    // 8. Gap Trading latest TP/SL/Entry lines
    if (indicatorOutputs.gapTrading?.latest) {
      const g = indicatorOutputs.gapTrading.latest;
      const entryCol =
        g.signal === 'BUY'
          ? coreIndicators.gapTrading.buyColor
          : coreIndicators.gapTrading.sellColor;
      addLevel(g.entry, entryCol, `${g.signal} ENTRY`, 1, LineStyle.Solid);
      addLevel(g.tp, '#10B981', 'GAP TP', 1, LineStyle.Dashed);
      addLevel(g.sl, '#EF4444', 'GAP SL', 1, LineStyle.Dashed);
    }

    // 9. Bar Ahad (Sunday Bar) Buy Stop & Sell Stop levels
    if (indicatorOutputs.sundayBar) {
      const sb = indicatorOutputs.sundayBar;
      const bCol = coreIndicators.sundayBar.buyColor;
      const sCol = coreIndicators.sundayBar.sellColor;
      addLevel(sb.buyStop, bCol, 'BUY STOP', 1, LineStyle.Solid);
      addLevel(sb.buyTp, bCol, 'BUY TP (+50)', 1, LineStyle.Dotted);
      addLevel(sb.buySl, '#F59E0B', 'BUY SL', 1, LineStyle.Dashed);
      addLevel(sb.sellStop, sCol, 'SELL STOP', 1, LineStyle.Solid);
      addLevel(sb.sellTp, sCol, 'SELL TP (-50)', 1, LineStyle.Dotted);
      addLevel(sb.sellSl, '#F59E0B', 'SELL SL', 1, LineStyle.Dashed);
    }

    // 10. Strategi Pemusatan (Pivot H1)
    if (indicatorOutputs.pivotH1) {
      const pv = indicatorOutputs.pivotH1;
      addLevel(pv.pivot, coreIndicators.pivotH1.pivotColor, 'P (PIVOT)', 2, LineStyle.Solid);
      addLevel(pv.r1, coreIndicators.pivotH1.resColor, 'R1', 1, LineStyle.Dashed);
      addLevel(pv.r2, coreIndicators.pivotH1.resColor, 'R2', 1, LineStyle.Dashed);
      addLevel(pv.r3, coreIndicators.pivotH1.resColor, 'R3', 1, LineStyle.Dotted);
      addLevel(pv.s1, coreIndicators.pivotH1.supColor, 'S1', 1, LineStyle.Dashed);
      addLevel(pv.s2, coreIndicators.pivotH1.supColor, 'S2', 1, LineStyle.Dashed);
      addLevel(pv.s3, coreIndicators.pivotH1.supColor, 'S3', 1, LineStyle.Dotted);
    }

    // 12. Letusan Asia (ABO) Fib levels (0.0, 50.0 SL, 100.0 Entry, 161.8 TP)
    if (indicatorOutputs.asianBreakout) {
      const abo = indicatorOutputs.asianBreakout;
      const sigCol =
        abo.bias === 'BUY'
          ? coreIndicators.asianBreakout.buyColor
          : coreIndicators.asianBreakout.sellColor;
      addLevel(abo.fib0, '#64748B', 'ABO 0.0', 1, LineStyle.Dotted);
      addLevel(abo.fib50, '#F59E0B', 'ABO 50.0 (SL)', 1, LineStyle.Dashed);
      addLevel(abo.fib100, sigCol, `ABO 100 (${abo.bias})`, 2, LineStyle.Solid);
      addLevel(abo.fib1618, sigCol, 'ABO 161.8 (TP)', 1, LineStyle.Dashed);
    }

    // 13. Letusan London (LBO) Fib levels (0.0 SL, 50.0 Pivot, 100.0 Entry, 161.8 TP1, 261.8 TP2)
    if (indicatorOutputs.londonBreakout) {
      const lbo = indicatorOutputs.londonBreakout;
      const sigCol =
        lbo.bias === 'BUY'
          ? coreIndicators.londonBreakout.buyColor
          : coreIndicators.londonBreakout.sellColor;
      addLevel(lbo.fib0, '#EF4444', 'LBO 0.0 (SL)', 1, LineStyle.Dashed);
      addLevel(lbo.fib50, '#94A3B8', 'LBO 50.0 (Pivot)', 1, LineStyle.Dotted);
      addLevel(lbo.fib100, sigCol, `LBO 100 (${lbo.bias})`, 2, LineStyle.Solid);
      addLevel(lbo.fib1618, sigCol, 'LBO 161.8 (TP)', 1, LineStyle.Dashed);
      if (lbo.fib2618 !== undefined) {
        addLevel(lbo.fib2618, sigCol, 'LBO 261.8 (TP2)', 1, LineStyle.Dotted);
      }
    }

    // 14. Letusan Amerika (USBO) Fib levels (0.0, 50.0 Pivot, 100.0 Entry, 161.8 TP1, 261.8 TP2)
    if (indicatorOutputs.usBreakout) {
      const usbo = indicatorOutputs.usBreakout;
      const slMode = coreIndicators.usBreakout?.slLevel ?? '0';
      const sigCol =
        usbo.bias === 'BUY'
          ? coreIndicators.usBreakout?.buyColor ?? '#10B981'
          : coreIndicators.usBreakout?.sellColor ?? '#EF4444';
      addLevel(
        usbo.fib0,
        slMode === '0' ? '#EF4444' : '#64748B',
        slMode === '0' ? 'USBO 0.0 (SL)' : 'USBO 0.0',
        1,
        slMode === '0' ? LineStyle.Dashed : LineStyle.Dotted
      );
      addLevel(
        usbo.fib50,
        slMode === '50' ? '#EF4444' : '#94A3B8',
        slMode === '50' ? 'USBO 50.0 (SL)' : 'USBO 50.0 (Pivot)',
        1,
        slMode === '50' ? LineStyle.Dashed : LineStyle.Dotted
      );
      addLevel(usbo.fib100, sigCol, `USBO 100 (${usbo.bias})`, 2, LineStyle.Solid);
      addLevel(usbo.fib1618, sigCol, 'USBO 161.8 (TP1)', 1, LineStyle.Dashed);
      if (usbo.fib2618 !== undefined) {
        addLevel(usbo.fib2618, sigCol, 'USBO 261.8 (TP2)', 1, LineStyle.Dotted);
      }
    }

    // 15. Kaedah Senandung Semalam — Buy Stop, Sell Stop, TP Buy (25p), TP Sell (25p)
    if (indicatorOutputs.senandungSemalam) {
      const ss = indicatorOutputs.senandungSemalam;
      const bCol = coreIndicators.senandungSemalam?.buyColor ?? '#10B981';
      const sCol = coreIndicators.senandungSemalam?.sellColor ?? '#EF4444';
      addLevel(ss.buyStop, bCol, 'Buy Stop', 1, LineStyle.Solid);
      addLevel(ss.buyTp, bCol, `TP Buy (${ss.tpPips}p)`, 1, LineStyle.Dashed);
      addLevel(ss.sellStop, sCol, 'Sell Stop', 1, LineStyle.Solid);
      addLevel(ss.sellTp, sCol, `TP Sell (${ss.tpPips}p)`, 1, LineStyle.Dashed);
    }

    // 16. Kaedah 150 — Only plot stop & TP levels when N >= minRangePips
    if (indicatorOutputs.kaedah150?.isValid) {
      const k150 = indicatorOutputs.kaedah150;
      const bCol = coreIndicators.kaedah150?.buyColor ?? '#10B981';
      const sCol = coreIndicators.kaedah150?.sellColor ?? '#EF4444';
      addLevel(k150.buyStop, bCol, 'K150 Buy Stop', 2, LineStyle.Solid);
      addLevel(k150.buyTp, bCol, `K150 TP Buy (+${k150.tpPips}p)`, 1, LineStyle.Dashed);
      addLevel(k150.sellStop, sCol, 'K150 Sell Stop', 2, LineStyle.Solid);
      addLevel(k150.sellTp, sCol, `K150 TP Sell (-${k150.tpPips}p)`, 1, LineStyle.Dashed);
    }

    // 17. Kaedah Subuh Isnin (SIS) — Plot Friday High/Low +/- offset & TP ±30 pips
    if (indicatorOutputs.subuhIsnin?.isValid) {
      const sis = indicatorOutputs.subuhIsnin;
      const bCol = coreIndicators.subuhIsnin?.buyColor ?? '#10B981';
      const sCol = coreIndicators.subuhIsnin?.sellColor ?? '#EF4444';
      addLevel(sis.buyStop, bCol, 'SIS Buy Stop (SL Sell)', 2, LineStyle.Solid);
      addLevel(sis.buyTp, bCol, `SIS TP Buy (+${sis.tpPips}p)`, 1, LineStyle.Dashed);
      addLevel(sis.sellStop, sCol, 'SIS Sell Stop (SL Buy)', 2, LineStyle.Solid);
      addLevel(sis.sellTp, sCol, `SIS TP Sell (-${sis.tpPips}p)`, 1, LineStyle.Dashed);
    }

    // 18. Kaedah Sehari Semalam — Pending orders at yesterday's High/Low when valid
    if (indicatorOutputs.sehariSemalam?.isValid) {
      const sh = indicatorOutputs.sehariSemalam;
      const bCol = coreIndicators.sehariSemalam?.buyColor ?? '#10B981';
      const sCol = coreIndicators.sehariSemalam?.sellColor ?? '#EF4444';
      addLevel(sh.buyStop, bCol, 'Sehari Buy Stop', 2, LineStyle.Solid);
      addLevel(sh.buyTp, bCol, `Sehari TP Buy (+${sh.tpPips}p)`, 1, LineStyle.Dashed);
      addLevel(sh.sellStop, sCol, 'Sehari Sell Stop', 2, LineStyle.Solid);
      addLevel(sh.sellTp, sCol, `Sehari TP Sell (-${sh.tpPips}p)`, 1, LineStyle.Dashed);
    }

    // 19. Kaedah Lawan Tren (CaReS) — Latest signal Entry, SL (pin tip), and TP zone (20-80p)
    if (indicatorOutputs.caReS?.latest) {
      const latest = indicatorOutputs.caReS.latest;
      const sigCol =
        latest.signal === 'BUY'
          ? coreIndicators.caReS?.buyColor ?? '#10B981'
          : coreIndicators.caReS?.sellColor ?? '#EF4444';
      const tpMinP = coreIndicators.caReS?.tpMinPips ?? 20;
      const tpMaxP = coreIndicators.caReS?.tpMaxPips ?? 80;
      addLevel(latest.entry, sigCol, `CaReS ${latest.signal} ENTRY`, 2, LineStyle.Solid);
      addLevel(latest.sl, '#F59E0B', 'CaReS SL (Pin)', 1, LineStyle.Dashed);
      addLevel(latest.tpMin, sigCol, `CaReS TP1 (${tpMinP}p)`, 1, LineStyle.Dashed);
      addLevel(latest.tpMax, sigCol, `CaReS TP2 (${tpMaxP}p)`, 1, LineStyle.Dotted);
    }

    // 20. Kaedah 00 ke 12 (5ke17) — Buy Stop at T (+20p TP, -20p SL) & Sell Stop at R (-20p TP, +20p SL)
    if (indicatorOutputs.kaedah00ke12) {
      const k12 = indicatorOutputs.kaedah00ke12;
      const bCol = coreIndicators.kaedah00ke12?.buyColor ?? '#10B981';
      const sCol = coreIndicators.kaedah00ke12?.sellColor ?? '#EF4444';
      addLevel(k12.buyStop, bCol, '5ke17 Buy Stop (T)', 2, LineStyle.Solid);
      addLevel(k12.buyTp, bCol, `5ke17 Buy TP (+${k12.tpPips}p)`, 1, LineStyle.Dashed);
      addLevel(k12.buySl, '#F59E0B', `5ke17 Buy SL (-${k12.slPips}p)`, 1, LineStyle.Dotted);
      addLevel(k12.sellStop, sCol, '5ke17 Sell Stop (R)', 2, LineStyle.Solid);
      addLevel(k12.sellTp, sCol, `5ke17 Sell TP (-${k12.tpPips}p)`, 1, LineStyle.Dashed);
      addLevel(k12.sellSl, '#F59E0B', `5ke17 Sell SL (+${k12.slPips}p)`, 1, LineStyle.Dotted);
    }

    // 21. Kaedah 00 ke 08 (5ke3) — Open 16:00 MYT +/- 12 pips & TP 41-50 pips
    if (indicatorOutputs.kaedah00ke08) {
      const k08 = indicatorOutputs.kaedah00ke08;
      const bCol = coreIndicators.kaedah00ke08?.buyColor ?? '#10B981';
      const sCol = coreIndicators.kaedah00ke08?.sellColor ?? '#EF4444';
      addLevel(k08.buyStop, bCol, '5ke3 Buy Stop (SL Sell)', 2, LineStyle.Solid);
      addLevel(k08.buyTp, bCol, `5ke3 Buy TP (+${k08.tpPips}p)`, 1, LineStyle.Dashed);
      addLevel(k08.sellStop, sCol, '5ke3 Sell Stop (SL Buy)', 2, LineStyle.Solid);
      addLevel(k08.sellTp, sCol, `5ke3 Sell TP (-${k08.tpPips}p)`, 1, LineStyle.Dashed);
    }

    // 22. Kaedah Separuh Semalam — Median M pivot line & directional pending order
    if (indicatorOutputs.separuhSemalam) {
      const sep = indicatorOutputs.separuhSemalam;
      const mCol = coreIndicators.separuhSemalam?.medianColor ?? '#FACC15';
      addLevel(sep.medianM, mCol, 'M (Median)', 2, LineStyle.Solid);
      if (sep.pendingOrder !== null && sep.tp !== null && sep.sl !== null && sep.bias !== 'NEUTRAL') {
        const sigCol =
          sep.bias === 'BUY'
            ? coreIndicators.separuhSemalam?.buyColor ?? '#10B981'
            : coreIndicators.separuhSemalam?.sellColor ?? '#EF4444';
        addLevel(sep.pendingOrder, sigCol, `Separuh ${sep.bias} STOP`, 2, LineStyle.Solid);
        addLevel(sep.tp, sigCol, `Separuh TP (${sep.tpPips}p)`, 1, LineStyle.Dashed);
        addLevel(
          sep.sl,
          '#EF4444',
          sep.slMode === 'median' ? 'Separuh SL (M)' : 'Separuh SL (20p)',
          1,
          LineStyle.Dashed
        );
      }
    }

    // 23–25. Kaedah 4 Lilin Jepun, 4 Lilin British, and 3 Lilin Amerika
    const plotSessionBoxOrders = (
      box: typeof indicatorOutputs.lilinJepun4,
      cfg: { buyColor?: string; sellColor?: string } | undefined,
      prefix: string
    ) => {
      if (!box) return;
      const bCol = cfg?.buyColor ?? '#10B981';
      const sCol = cfg?.sellColor ?? '#EF4444';
      addLevel(box.buyStop, bCol, `${prefix} Buy Stop (SL Sell)`, 2, LineStyle.Solid);
      addLevel(box.buyTp, bCol, `${prefix} Buy TP (+${box.tpPips}p)`, 1, LineStyle.Dashed);
      addLevel(box.sellStop, sCol, `${prefix} Sell Stop (SL Buy)`, 2, LineStyle.Solid);
      addLevel(box.sellTp, sCol, `${prefix} Sell TP (-${box.tpPips}p)`, 1, LineStyle.Dashed);
    };

    plotSessionBoxOrders(indicatorOutputs.lilinJepun4, coreIndicators.lilinJepun4, '4L-JPY');
    plotSessionBoxOrders(indicatorOutputs.lilinBritish4, coreIndicators.lilinBritish4, '4L-GBP');
    plotSessionBoxOrders(indicatorOutputs.lilinAmerika3, coreIndicators.lilinAmerika3, '3L-USD');

    // 26. Kaedah Malas — Horizontal breakout brackets around latest trigger
    if (indicatorOutputs.kaedahMalas?.latest) {
      const m = indicatorOutputs.kaedahMalas.latest;
      const bCol = coreIndicators.kaedahMalas?.buyColor ?? '#10B981';
      const sCol = coreIndicators.kaedahMalas?.sellColor ?? '#EF4444';
      addLevel(m.buyStop, bCol, `Malas Buy Stop (+${m.offsetPips}p)`, 2, LineStyle.Solid);
      addLevel(m.buyTp, bCol, `Malas Buy TP (+${m.tpPips}p)`, 1, LineStyle.Dashed);
      addLevel(m.sellStop, sCol, `Malas Sell Stop (-${m.offsetPips}p)`, 2, LineStyle.Solid);
      addLevel(m.sellTp, sCol, `Malas Sell TP (-${m.tpPips}p)`, 1, LineStyle.Dashed);
    }

    // 27. Kaedah Xlitang Malas — Signal Entry, TP (±100p), SL (∓50p) when valid
    const xlitang = indicatorOutputs.xlitangMalas;
    if (
      xlitang &&
      xlitang.latestStatus !== 'NO_TRADE' &&
      xlitang.latestTp !== null &&
      xlitang.latestSl !== null
    ) {
      const sigCol =
        xlitang.latestStatus === 'BUY'
          ? coreIndicators.xlitangMalas?.buyColor ?? '#10B981'
          : coreIndicators.xlitangMalas?.sellColor ?? '#EF4444';
      addLevel(xlitang.latestEntry, sigCol, `Xlitang ${xlitang.latestStatus}`, 2, LineStyle.Solid);
      addLevel(xlitang.latestTp, sigCol, 'Xlitang TP', 1, LineStyle.Dashed);
      addLevel(xlitang.latestSl, '#F59E0B', 'Xlitang SL', 1, LineStyle.Dashed);
    }

    // 28. Kaedah Rugi 1000 (SoNaR Risk Overlay) — Entry, TP1 (+100p), TP2 (+200p), SL (-1000p)
    if (indicatorOutputs.rugi1000) {
      const r = indicatorOutputs.rugi1000;
      const sigCol =
        r.direction === 'BUY'
          ? coreIndicators.rugi1000?.buyColor ?? '#10B981'
          : coreIndicators.rugi1000?.sellColor ?? '#EF4444';
      addLevel(r.entry, sigCol, `SoNaR ${r.direction} ENTRY`, 2, LineStyle.Solid);
      addLevel(r.tpMin, sigCol, `SoNaR TP1 (${r.tpMinPips}p)`, 1, LineStyle.Dashed);
      addLevel(r.tpMax, sigCol, `SoNaR TP2 (${r.tpMaxPips}p)`, 1, LineStyle.Dotted);
      addLevel(r.sl, '#EF4444', `SoNaR SL (-${r.slPips}p)`, 2, LineStyle.Dashed);
    }

    // 29. Kaedah Licik 15 — Latest M15 scalping Entry, micro TP (3-15p), and SL
    if (indicatorOutputs.licik15?.latest) {
      const l15 = indicatorOutputs.licik15.latest;
      const sigCol =
        l15.signal === 'BUY'
          ? coreIndicators.licik15?.buyColor ?? '#10B981'
          : coreIndicators.licik15?.sellColor ?? '#EF4444';
      const tpP = coreIndicators.licik15?.tpPips ?? 10;
      addLevel(l15.entry, sigCol, `Licik15 ${l15.signal} ENTRY`, 2, LineStyle.Solid);
      addLevel(l15.tp, sigCol, `Licik15 TP (${tpP}p)`, 1, LineStyle.Dashed);
      addLevel(l15.sl, '#F59E0B', 'Licik15 SL', 1, LineStyle.Dotted);
    }
  }, [
    indicatorOutputs.gapTrading,
    indicatorOutputs.sundayBar,
    indicatorOutputs.pivotH1,
    indicatorOutputs.asianBreakout,
    indicatorOutputs.londonBreakout,
    indicatorOutputs.usBreakout,
    indicatorOutputs.senandungSemalam,
    indicatorOutputs.kaedah150,
    indicatorOutputs.subuhIsnin,
    indicatorOutputs.sehariSemalam,
    indicatorOutputs.caReS,
    indicatorOutputs.kaedah00ke12,
    indicatorOutputs.kaedah00ke08,
    indicatorOutputs.separuhSemalam,
    indicatorOutputs.lilinJepun4,
    indicatorOutputs.lilinBritish4,
    indicatorOutputs.lilinAmerika3,
    indicatorOutputs.kaedahMalas,
    indicatorOutputs.xlitangMalas,
    indicatorOutputs.rugi1000,
    indicatorOutputs.licik15,
    coreIndicators.gapTrading,
    coreIndicators.sundayBar,
    coreIndicators.pivotH1,
    coreIndicators.asianBreakout,
    coreIndicators.londonBreakout,
    coreIndicators.usBreakout,
    coreIndicators.senandungSemalam,
    coreIndicators.kaedah150,
    coreIndicators.subuhIsnin,
    coreIndicators.sehariSemalam,
    coreIndicators.caReS,
    coreIndicators.kaedah00ke12,
    coreIndicators.kaedah00ke08,
    coreIndicators.separuhSemalam,
    coreIndicators.lilinJepun4,
    coreIndicators.lilinBritish4,
    coreIndicators.lilinAmerika3,
    coreIndicators.kaedahMalas,
    coreIndicators.xlitangMalas,
    coreIndicators.rugi1000,
    coreIndicators.licik15,
    indicatorOutputs.autoFib,
    coreIndicators.autoFib,
  ]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    // Clean up previous indicator series and extra panes (> 0)
    for (const s of indicatorSeriesRefs.current) {
      try {
        chart.removeSeries(s);
      } catch {
        // Ignore already removed series
      }
    }
    indicatorSeriesRefs.current = [];

    const existingPanes = chart.panes();
    for (let i = existingPanes.length - 1; i >= 1; i--) {
      try {
        chart.removePane(i);
      } catch {
        // Ignore
      }
    }

    const addOverlayLine = (
      data: Array<{ time: number; value: number }>,
      color: string,
      lineWidth = 1.5,
      lineStyle = LineStyle.Solid
    ) => {
      const s = chart.addSeries(
        LineSeries,
        {
          color,
          lineWidth: lineWidth as 1 | 2 | 3 | 4,
          lineStyle,
          priceLineVisible: false,
          lastValueVisible: false,
        },
        0
      );
      s.setData(data.map((d) => ({ time: d.time as Time, value: d.value })));
      indicatorSeriesRefs.current.push(s);
      return s;
    };

    // Core Overlays on Pane 0
    if (indicatorOutputs.ma && indicatorOutputs.ma.length) {
      addOverlayLine(
        indicatorOutputs.ma,
        coreIndicators.ma.color,
        coreIndicators.ma.lineWidth
      );
    }

    if (indicatorOutputs.bb) {
      addOverlayLine(indicatorOutputs.bb.upper, coreIndicators.bb.upperColor, 1);
      addOverlayLine(
        indicatorOutputs.bb.middle,
        coreIndicators.bb.middleColor,
        1,
        LineStyle.Dashed
      );
      addOverlayLine(indicatorOutputs.bb.lower, coreIndicators.bb.lowerColor, 1);
    }

    if (indicatorOutputs.ichimoku) {
      addOverlayLine(indicatorOutputs.ichimoku.tenkan, coreIndicators.ichimoku.tenkanColor, 1);
      addOverlayLine(indicatorOutputs.ichimoku.kijun, coreIndicators.ichimoku.kijunColor, 1);
      addOverlayLine(indicatorOutputs.ichimoku.senkouA, coreIndicators.ichimoku.senkouAColor, 1);
      addOverlayLine(indicatorOutputs.ichimoku.senkouB, coreIndicators.ichimoku.senkouBColor, 1);
      addOverlayLine(
        indicatorOutputs.ichimoku.chikou,
        coreIndicators.ichimoku.chikouColor,
        1,
        LineStyle.Dotted
      );
    }

    if (indicatorOutputs.alligator) {
      const alg = coreIndicators.alligator;
      if (indicatorOutputs.alligator.jaws.length) {
        addOverlayLine(indicatorOutputs.alligator.jaws, alg?.jawsColor ?? '#EF4444', 2);
      }
      if (indicatorOutputs.alligator.lips.length) {
        addOverlayLine(indicatorOutputs.alligator.lips, alg?.lipsColor ?? '#3B82F6', 1.5);
      }
      if (indicatorOutputs.alligator.teeth.length) {
        addOverlayLine(indicatorOutputs.alligator.teeth, alg?.teethColor ?? '#10B981', 1.5);
      }
    }

    // Custom Overlays on Pane 0
    for (const item of indicatorOutputs.custom) {
      if (item.result?.target === 'overlay') {
        for (const ser of item.result.series) {
          if (ser.type === 'histogram') {
            const hs = chart.addSeries(
              HistogramSeries,
              { color: ser.color, priceLineVisible: false, lastValueVisible: false },
              0
            );
            hs.setData(
              ser.data.map((d) => ({
                time: d.time as Time,
                value: d.value,
                ...(d.color ? { color: d.color } : {}),
              }))
            );
            indicatorSeriesRefs.current.push(hs);
          } else {
            addOverlayLine(ser.data, ser.color, ser.lineWidth || 1.5);
          }
        }
      }
    }

    // Sub-Panes
    let nextPaneIdx = 1;

    if (indicatorOutputs.rsi && indicatorOutputs.rsi.length) {
      const pane = chart.addPane();
      pane.setStretchFactor(1);
      const s = pane.addSeries(LineSeries, {
        color: coreIndicators.rsi.color,
        lineWidth: 2,
        priceLineVisible: false,
      });
      s.setData(indicatorOutputs.rsi.map((d) => ({ time: d.time as Time, value: d.value })));
      s.createPriceLine({
        price: coreIndicators.rsi.overbought,
        color: 'rgba(239,68,68,0.5)',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: 'OB',
      });
      s.createPriceLine({
        price: coreIndicators.rsi.oversold,
        color: 'rgba(16,185,129,0.5)',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: 'OS',
      });
      indicatorSeriesRefs.current.push(s);
      nextPaneIdx++;
    }

    if (indicatorOutputs.macd && indicatorOutputs.macd.macd.length) {
      const pane = chart.addPane();
      pane.setStretchFactor(1);
      const hist = pane.addSeries(HistogramSeries, {
        priceLineVisible: false,
        lastValueVisible: false,
      });
      hist.setData(
        indicatorOutputs.macd.histogram.map((h) => ({
          time: h.time as Time,
          value: h.value,
          color: h.color,
        }))
      );
      const macdLine = pane.addSeries(LineSeries, {
        color: coreIndicators.macd.macdColor,
        lineWidth: 2,
        priceLineVisible: false,
      });
      macdLine.setData(
        indicatorOutputs.macd.macd.map((d) => ({ time: d.time as Time, value: d.value }))
      );
      const sigLine = pane.addSeries(LineSeries, {
        color: coreIndicators.macd.signalColor,
        lineWidth: 1,
        priceLineVisible: false,
      });
      sigLine.setData(
        indicatorOutputs.macd.signal.map((d) => ({ time: d.time as Time, value: d.value }))
      );
      indicatorSeriesRefs.current.push(hist, macdLine, sigLine);
      nextPaneIdx++;
    }

    if (indicatorOutputs.stoch && indicatorOutputs.stoch.k.length) {
      const pane = chart.addPane();
      pane.setStretchFactor(1);
      const kLine = pane.addSeries(LineSeries, {
        color: coreIndicators.stoch.kColor,
        lineWidth: 2,
        priceLineVisible: false,
      });
      kLine.setData(
        indicatorOutputs.stoch.k.map((d) => ({ time: d.time as Time, value: d.value }))
      );
      const dLine = pane.addSeries(LineSeries, {
        color: coreIndicators.stoch.dColor,
        lineWidth: 1,
        priceLineVisible: false,
      });
      dLine.setData(
        indicatorOutputs.stoch.d.map((d) => ({ time: d.time as Time, value: d.value }))
      );
      kLine.createPriceLine({
        price: coreIndicators.stoch.overbought,
        color: 'rgba(239,68,68,0.5)',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: '80',
      });
      kLine.createPriceLine({
        price: coreIndicators.stoch.oversold,
        color: 'rgba(16,185,129,0.5)',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: '20',
      });
      indicatorSeriesRefs.current.push(kLine, dLine);
      nextPaneIdx++;
    }

    if (indicatorOutputs.atr && indicatorOutputs.atr.length) {
      const pane = chart.addPane();
      pane.setStretchFactor(1);
      const atrLine = pane.addSeries(LineSeries, {
        color: coreIndicators.atr.color,
        lineWidth: 2,
        priceLineVisible: false,
      });
      atrLine.setData(indicatorOutputs.atr.map((d) => ({ time: d.time as Time, value: d.value })));
      indicatorSeriesRefs.current.push(atrLine);
      nextPaneIdx++;
    }

    for (const item of indicatorOutputs.custom) {
      if (item.result?.target === 'pane' && item.result.series.length) {
        const pane = chart.addPane();
        pane.setStretchFactor(1);
        let firstSeries: ISeriesApi<any> | null = null;
        for (const ser of item.result.series) {
          if (ser.type === 'histogram') {
            const hs = pane.addSeries(HistogramSeries, {
              color: ser.color,
              priceLineVisible: false,
            });
            hs.setData(
              ser.data.map((d) => ({
                time: d.time as Time,
                value: d.value,
                ...(d.color ? { color: d.color } : {}),
              }))
            );
            indicatorSeriesRefs.current.push(hs);
            if (!firstSeries) firstSeries = hs;
          } else {
            const ls = pane.addSeries(LineSeries, {
              color: ser.color,
              lineWidth: (ser.lineWidth || 2) as 1 | 2 | 3 | 4,
              priceLineVisible: false,
            });
            ls.setData(ser.data.map((d) => ({ time: d.time as Time, value: d.value })));
            indicatorSeriesRefs.current.push(ls);
            if (!firstSeries) firstSeries = ls;
          }
        }
        if (firstSeries && item.result.levels) {
          for (const lvl of item.result.levels) {
            firstSeries.createPriceLine({
              price: lvl,
              color: 'rgba(148,163,184,0.4)',
              lineWidth: 1,
              lineStyle: LineStyle.Dashed,
              axisLabelVisible: true,
              title: String(lvl),
            });
          }
        }
        nextPaneIdx++;
      }
    }

    // Give Main Pane 0 dominant vertical stretch relative to sub-panes
    const allPanes = chart.panes();
    if (allPanes[0]) {
      allPanes[0].setStretchFactor(nextPaneIdx > 1 ? 3 : 1);
    }

    const ps = chart.paneSize(0);
    setPaneSize({ width: ps.width, height: ps.height });
    requestAnimationFrame(redrawCanvas);
  }, [indicatorOutputs, coreIndicators]);

  // Redraw canvas whenever drawings or selection changes
  useEffect(() => {
    requestAnimationFrame(redrawCanvas);
  }, [drawings, selectedDrawingId, paneSize]);

  // Pointer interaction on Pane 0 (Drawings + News Markers)
  const getLocalCoords = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const lockChartScroll = (lock: boolean) => {
    chartRef.current?.applyOptions({
      handleScroll: lock
        ? false
        : {
            mouseWheel: true,
            pressedMouseMove: true,
            horzTouchDrag: true,
            vertTouchDrag: true,
          },
      handleScale: lock
        ? false
        : {
            mouseWheel: true,
            pinch: true,
            axisPressedMouseMove: true,
          },
    });
  };

  const handlePointerDownCapture = (e: React.PointerEvent<HTMLDivElement>) => {
    const chart = chartRef.current;
    const series = candleSeriesRef.current;
    if (!chart || !series || !candlesRef.current.length) return;

    const { x, y } = getLocalCoords(e);
    // Only handle pointer events inside Pane 0 area
    const ps = chart.paneSize(0);
    if (x < 0 || x > ps.width || y < 0 || y > ps.height) return;

    const mapper = createCoordMapper(chart, series, candlesRef.current);

    // Check if user tapped a High-Impact news marker near bottom of pane 0
    if (activeTool === 'select' && y >= ps.height - 26) {
      for (const m of newsMarkersRef.current) {
        const mx = mapper.timeToX(m.candleTime);
        if (mx !== null && Math.abs(mx - x) <= 14) {
          e.stopPropagation();
          setHoveredNews({ marker: m, x: mx, y: ps.height - 28 });
          return;
        }
      }
    }
    if (hoveredNews) setHoveredNews(null);

    if (activeTool !== 'select') {
      e.stopPropagation();
      const time = mapper.xToTime(x);
      const price = mapper.yToPrice(y);
      if (time === null || price === null) return;

      const pt: ChartPoint = { time, price };
      const id = `drw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const initialPoints = createDefaultPointsForTool(activeTool, pt, pt);

      const newObj: DrawingObject = {
        id,
        type: activeTool,
        points: initialPoints,
        color:
          activeTool === 'long_rr'
            ? '#10B981'
            : activeTool === 'short_rr'
            ? '#EF4444'
            : '#3B82F6',
        lineWidth: 2,
        lineStyle: 'solid',
        locked: false,
      };

      if (activeTool === 'hline' || activeTool === 'vline') {
        onDrawingsChange([...drawingsRef.current, newObj]);
        onSelectDrawing(id);
        onToolComplete();
        return;
      }

      draftDrawingRef.current = newObj;
      dragRef.current = {
        mode: 'create',
        drawingId: id,
        startPointer: { x, y },
        startPoints: initialPoints,
      };
      lockChartScroll(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      requestAnimationFrame(redrawCanvas);
      return;
    }

    // Select mode: hit-test existing drawings
    const isTouch = e.pointerType === 'touch';
    const hit = hitTestDrawings(
      drawingsRef.current,
      selectedIdRef.current,
      x,
      y,
      mapper,
      ps.width,
      ps.height,
      isTouch ? 18 : 11
    );

    if (hit) {
      onSelectDrawing(hit.drawingId);
      const target = drawingsRef.current.find((d) => d.id === hit.drawingId);
      if (target && !target.locked) {
        e.stopPropagation();
        dragRef.current = {
          mode: hit.handleIndex !== null ? 'handle' : 'move',
          drawingId: target.id,
          handleIndex: hit.handleIndex ?? undefined,
          startPointer: { x, y },
          startPoints: target.points.map((p) => ({ ...p })),
        };
        lockChartScroll(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      return;
    }

    // Missed drawings: clear selection and let chart pan/zoom natively
    if (selectedIdRef.current) {
      onSelectDrawing(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const chart = chartRef.current;
    const series = candleSeriesRef.current;
    if (!chart || !series) return;

    const { x, y } = getLocalCoords(e);
    const mapper = createCoordMapper(chart, series, candlesRef.current);

    if (!dragRef.current) {
      // Hover check for High-Impact news markers
      if (activeTool === 'select') {
        const ps = chart.paneSize(0);
        if (y >= ps.height - 26 && y <= ps.height) {
          for (const m of newsMarkersRef.current) {
            const mx = mapper.timeToX(m.candleTime);
            if (mx !== null && Math.abs(mx - x) <= 14) {
              setHoveredNews({ marker: m, x: mx, y: ps.height - 28 });
              return;
            }
          }
        }
        if (hoveredNews) setHoveredNews(null);
      }
      return;
    }

    e.stopPropagation();
    const drag = dragRef.current;
    const currTime = mapper.xToTime(x);
    const currPrice = mapper.yToPrice(y);
    if (currTime === null || currPrice === null) return;

    if (drag.mode === 'create' && draftDrawingRef.current) {
      const p1 = drag.startPoints[0];
      const p2: ChartPoint = { time: currTime, price: currPrice };
      draftDrawingRef.current = {
        ...draftDrawingRef.current,
        points: createDefaultPointsForTool(draftDrawingRef.current.type, p1, p2),
      };
      requestAnimationFrame(redrawCanvas);
      return;
    }

    if (drag.mode === 'handle' && drag.handleIndex !== undefined) {
      const next = drawingsRef.current.map((d) => {
        if (d.id !== drag.drawingId) return d;
        const pts = d.points.map((p) => ({ ...p }));
        pts[drag.handleIndex!] = { time: currTime, price: currPrice };
        return { ...d, points: pts };
      });
      onDrawingsChange(next);
      return;
    }

    if (drag.mode === 'move') {
      const startTime = mapper.xToTime(drag.startPointer.x);
      const startPrice = mapper.yToPrice(drag.startPointer.y);
      if (startTime === null || startPrice === null) return;
      const dt = currTime - startTime;
      const dp = currPrice - startPrice;

      const next = drawingsRef.current.map((d) => {
        if (d.id !== drag.drawingId) return d;
        return {
          ...d,
          points: drag.startPoints.map((p) => ({
            time: Math.round(p.time + dt),
            price: p.price + dp,
          })),
        };
      });
      onDrawingsChange(next);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    e.stopPropagation();

    if (dragRef.current.mode === 'create' && draftDrawingRef.current) {
      const created = draftDrawingRef.current;
      draftDrawingRef.current = null;
      onDrawingsChange([...drawingsRef.current, created]);
      onSelectDrawing(created.id);
      onToolComplete();
    }

    dragRef.current = null;
    lockChartScroll(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }
    requestAnimationFrame(redrawCanvas);
  };

  const activeCandle = hoveredCandle || (candles.length ? candles[candles.length - 1] : null);
  const candleChange = activeCandle
    ? ((activeCandle.close - activeCandle.open) / activeCandle.open) * 100
    : 0;

  return (
    <div
      className={`relative w-full h-full select-none overflow-hidden ${
        activeTool !== 'select' ? 'cursor-crosshair touch-none' : ''
      }`}
      onPointerDownCapture={handlePointerDownCapture}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Lightweight Charts Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Drawing & News Marker Canvas Overlay aligned strictly to Pane 0 */}
      <canvas
        ref={canvasRef}
        style={{
          width: `${paneSize.width}px`,
          height: `${paneSize.height}px`,
        }}
        className="absolute top-0 left-0 pointer-events-none z-10"
      />

      {/* OHLCV Live Readout & Active Strategy HUD Overlay */}
      {activeCandle && (
        <div className="absolute top-2 left-2 z-20 pointer-events-none flex flex-col gap-1 max-w-[calc(100%-72px)]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 px-2.5 py-1 rounded bg-[#0B0E14]/85 backdrop-blur-sm border border-[#1E2638]/70 text-[11px] font-mono-tabular">
            <span className="font-semibold text-slate-200">{meta.displaySymbol}</span>
            <span className="text-slate-400">
              O <span className="text-slate-100">{activeCandle.open.toFixed(meta.decimals)}</span>
            </span>
            <span className="text-slate-400">
              H <span className="text-slate-100">{activeCandle.high.toFixed(meta.decimals)}</span>
            </span>
            <span className="text-slate-400">
              L <span className="text-slate-100">{activeCandle.low.toFixed(meta.decimals)}</span>
            </span>
            <span className="text-slate-400">
              C{' '}
              <span className={candleChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {activeCandle.close.toFixed(meta.decimals)}
              </span>
            </span>
            <span className={candleChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {candleChange >= 0 ? '+' : ''}
              {candleChange.toFixed(2)}%
            </span>
            {activeCandle.volume > 0 && (
              <span className="hidden sm:inline text-slate-400">
                V <span className="text-slate-200">{activeCandle.volume.toFixed(2)}</span>
              </span>
            )}
          </div>

          {(coreIndicators.alligator?.enabled ||
            coreIndicators.autoFib?.enabled ||
            coreIndicators.andrewsPitchfork?.enabled ||
            coreIndicators.gapTrading?.enabled ||
            coreIndicators.sundayBar?.enabled ||
            coreIndicators.pivotH1?.enabled ||
            coreIndicators.tripleBreakout?.enabled ||
            coreIndicators.asianBreakout?.enabled ||
            coreIndicators.londonBreakout?.enabled ||
            coreIndicators.usBreakout?.enabled ||
            coreIndicators.senandungSemalam?.enabled ||
            coreIndicators.kaedah150?.enabled ||
            coreIndicators.subuhIsnin?.enabled ||
            coreIndicators.sehariSemalam?.enabled ||
            coreIndicators.caReS?.enabled ||
            coreIndicators.kaedah00ke12?.enabled ||
            coreIndicators.kaedah00ke08?.enabled ||
            coreIndicators.separuhSemalam?.enabled ||
            coreIndicators.lilinJepun4?.enabled ||
            coreIndicators.lilinBritish4?.enabled ||
            coreIndicators.lilinAmerika3?.enabled ||
            coreIndicators.kaedahMalas?.enabled ||
            coreIndicators.xlitangMalas?.enabled ||
            coreIndicators.rugi1000?.enabled ||
            coreIndicators.licik15?.enabled) && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono-tabular">
              {coreIndicators.alligator?.enabled && indicatorOutputs.alligator && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  Alligator ({coreIndicators.alligator.jawsPeriod}/{coreIndicators.alligator.lipsPeriod}/
                  {coreIndicators.alligator.teethPeriod})
                  {indicatorOutputs.alligator.latestSignal && (
                    <span
                      className={`ml-1.5 font-semibold ${
                        indicatorOutputs.alligator.latestSignal.type === 'BUY'
                          ? 'text-emerald-400'
                          : indicatorOutputs.alligator.latestSignal.type === 'SELL'
                          ? 'text-rose-400'
                          : 'text-amber-400'
                      }`}
                    >
                      · {indicatorOutputs.alligator.latestSignal.type}
                    </span>
                  )}
                </div>
              )}

              {coreIndicators.autoFib?.enabled && indicatorOutputs.autoFib && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  Auto-Fib ({indicatorOutputs.autoFib.lookbackDays}D): H{' '}
                  {indicatorOutputs.autoFib.highPrice.toFixed(meta.decimals)} · L{' '}
                  {indicatorOutputs.autoFib.lowPrice.toFixed(meta.decimals)}
                </div>
              )}

              {coreIndicators.andrewsPitchfork?.enabled && indicatorOutputs.andrewsPitchfork && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  Serampang Andrews ({coreIndicators.andrewsPitchfork.lookbackValue}
                  {coreIndicators.andrewsPitchfork.lookbackUnit === 'days' ? 'D' : 'B'}) · P0{' '}
                  {indicatorOutputs.andrewsPitchfork.p0.price.toFixed(meta.decimals)}
                </div>
              )}

              {coreIndicators.pivotH1?.enabled && indicatorOutputs.pivotH1 && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    indicatorOutputs.pivotH1.bias === 'BUY'
                      ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                      : indicatorOutputs.pivotH1.bias === 'SELL'
                      ? 'bg-rose-950/80 border-rose-500/40 text-rose-300'
                      : 'bg-[#0B0E14]/85 border-[#1E2638] text-slate-300'
                  }`}
                >
                  BIAS: {indicatorOutputs.pivotH1.bias} · P{' '}
                  {indicatorOutputs.pivotH1.pivot.toFixed(meta.decimals)}
                </div>
              )}

              {coreIndicators.sundayBar?.enabled && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    indicatorOutputs.sundayBar?.isRisky
                      ? 'bg-amber-950/85 border-amber-500/50 text-amber-300'
                      : 'bg-[#0B0E14]/85 border-[#1E2638] text-slate-200'
                  }`}
                >
                  {indicatorOutputs.sundayBar ? (
                    <>
                      Bar Ahad: {indicatorOutputs.sundayBar.rangePips.toFixed(1)} pip
                      {indicatorOutputs.sundayBar.isRisky && (
                        <span className="ml-1.5 font-semibold text-amber-400">
                          · {t.riskWarningSunday}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-400">{t.noSundaySession}</span>
                  )}
                </div>
              )}

              {coreIndicators.gapTrading?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  {indicatorOutputs.gapTrading?.latest ? (
                    <>
                      <span
                        className={
                          indicatorOutputs.gapTrading.latest.signal === 'BUY'
                            ? 'text-emerald-400 font-semibold'
                            : 'text-rose-400 font-semibold'
                        }
                      >
                        {indicatorOutputs.gapTrading.latest.signal} GAP
                      </span>{' '}
                      ({indicatorOutputs.gapTrading.latest.gapPips.toFixed(1)} pip) · TP{' '}
                      {indicatorOutputs.gapTrading.latest.tp.toFixed(meta.decimals)} · SL{' '}
                      {indicatorOutputs.gapTrading.latest.sl.toFixed(meta.decimals)}
                    </>
                  ) : (
                    <span className="text-slate-400">{t.noGapDetected}</span>
                  )}
                </div>
              )}

              {coreIndicators.asianBreakout?.enabled && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    indicatorOutputs.asianBreakout?.isLowRange
                      ? 'bg-amber-950/85 border-amber-500/50 text-amber-300'
                      : 'bg-[#0B0E14]/85 border-[#1E2638] text-slate-200'
                  }`}
                >
                  {indicatorOutputs.asianBreakout ? (
                    <>
                      ABO ({indicatorOutputs.asianBreakout.bias}):{' '}
                      {indicatorOutputs.asianBreakout.rangePips.toFixed(1)} pip
                      {indicatorOutputs.asianBreakout.isLowRange && (
                        <span className="ml-1.5 font-semibold text-amber-400">
                          · {t.lowRange20Warning}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-400">ABO: {t.noSessionBox}</span>
                  )}
                </div>
              )}

              {coreIndicators.londonBreakout?.enabled && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    indicatorOutputs.londonBreakout?.isLowRange
                      ? 'bg-amber-950/85 border-amber-500/50 text-amber-300'
                      : 'bg-[#0B0E14]/85 border-[#1E2638] text-slate-200'
                  }`}
                >
                  {indicatorOutputs.londonBreakout ? (
                    <>
                      LBO ({indicatorOutputs.londonBreakout.bias}):{' '}
                      {indicatorOutputs.londonBreakout.rangePips.toFixed(1)} pip
                      {indicatorOutputs.londonBreakout.isLowRange && (
                        <span className="ml-1.5 font-semibold text-amber-400">
                          · {t.lowRange20Warning}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-400">LBO: {t.noSessionBox}</span>
                  )}
                </div>
              )}

              {coreIndicators.tripleBreakout?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  Triple Breakout: {indicatorOutputs.tripleBreakout?.sessions.length || 0} sesi ·{' '}
                  {indicatorOutputs.tripleBreakout?.patterns.length || 0} pola
                </div>
              )}

              {coreIndicators.usBreakout?.enabled && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    indicatorOutputs.usBreakout?.isLowRange
                      ? 'bg-amber-950/85 border-amber-500/50 text-amber-300'
                      : 'bg-[#0B0E14]/85 border-[#1E2638] text-slate-200'
                  }`}
                >
                  {indicatorOutputs.usBreakout ? (
                    <>
                      USBO ({indicatorOutputs.usBreakout.bias}):{' '}
                      {indicatorOutputs.usBreakout.rangePips.toFixed(1)} pip
                      {indicatorOutputs.usBreakout.isLowRange && (
                        <span className="ml-1.5 font-semibold text-amber-400">
                          · {t.lowRange15Warning}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-400">USBO: {t.noSessionBox}</span>
                  )}
                </div>
              )}

              {coreIndicators.senandungSemalam?.enabled && indicatorOutputs.senandungSemalam && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  Senandung: T {indicatorOutputs.senandungSemalam.prevHighT.toFixed(meta.decimals)} ·{' '}
                  R {indicatorOutputs.senandungSemalam.prevLowR.toFixed(meta.decimals)}
                </div>
              )}

              {coreIndicators.kaedah150?.enabled && indicatorOutputs.kaedah150 && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    !indicatorOutputs.kaedah150.isValid
                      ? 'bg-rose-950/85 border-rose-500/50 text-rose-300'
                      : 'bg-[#0B0E14]/85 border-[#1E2638] text-slate-200'
                  }`}
                >
                  Kaedah 150: {indicatorOutputs.kaedah150.prevRangePips.toFixed(1)} pip
                  {!indicatorOutputs.kaedah150.isValid ? (
                    <span className="ml-1.5 font-semibold text-rose-400">
                      · {t.kaedah150Invalid}
                    </span>
                  ) : (
                    <span className="ml-1.5 text-emerald-400">
                      · E ±{(indicatorOutputs.kaedah150.prevRangePips * 0.3).toFixed(1)}p
                    </span>
                  )}
                </div>
              )}

              {coreIndicators.subuhIsnin?.enabled && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    indicatorOutputs.subuhIsnin && !indicatorOutputs.subuhIsnin.isValid
                      ? 'bg-amber-950/85 border-amber-500/50 text-amber-300'
                      : 'bg-[#0B0E14]/85 border-[#1E2638] text-slate-200'
                  }`}
                >
                  {indicatorOutputs.subuhIsnin ? (
                    <>
                      SIS (Jumaat {indicatorOutputs.subuhIsnin.fridayRangePips.toFixed(1)}p
                      {indicatorOutputs.subuhIsnin.hasWeekendGap
                        ? ` · Gap ${indicatorOutputs.subuhIsnin.weekendGapPips.toFixed(1)}p`
                        : ''}
                      ):{' '}
                      {indicatorOutputs.subuhIsnin.isValid ? (
                        <span className="text-amber-300">{t.sisOcoNote}</span>
                      ) : (
                        <span className="text-amber-400 font-semibold">{t.sisInvalidRange}</span>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-400">{t.sisNoFriday}</span>
                  )}
                </div>
              )}

              {coreIndicators.sehariSemalam?.enabled && indicatorOutputs.sehariSemalam && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    !indicatorOutputs.sehariSemalam.isValid
                      ? 'bg-rose-950/85 border-rose-500/50 text-rose-300'
                      : 'bg-[#0B0E14]/85 border-[#1E2638] text-slate-200'
                  }`}
                >
                  Sehari Semalam: {indicatorOutputs.sehariSemalam.prevRangePips.toFixed(1)} pip
                  {indicatorOutputs.sehariSemalam.detectedPattern ? (
                    <span className="ml-1.5 font-semibold text-rose-400">
                      · {t.sehariInvalidPattern} [{indicatorOutputs.sehariSemalam.detectedPattern}]
                    </span>
                  ) : !indicatorOutputs.sehariSemalam.isRangeValid ? (
                    <span className="ml-1.5 font-semibold text-rose-400">
                      · {t.sehariInvalidRange}
                    </span>
                  ) : (
                    <span className="ml-1.5 text-emerald-400">
                      · TP ±{indicatorOutputs.sehariSemalam.tpPips}p
                    </span>
                  )}
                </div>
              )}

              {coreIndicators.caReS?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  {indicatorOutputs.caReS?.latest ? (
                    <>
                      <span
                        className={
                          indicatorOutputs.caReS.latest.signal === 'BUY'
                            ? 'text-emerald-400 font-semibold'
                            : 'text-rose-400 font-semibold'
                        }
                      >
                        CaReS {indicatorOutputs.caReS.latest.signal}
                      </span>{' '}
                      · Entry {indicatorOutputs.caReS.latest.entry.toFixed(meta.decimals)} · SL{' '}
                      {indicatorOutputs.caReS.latest.sl.toFixed(meta.decimals)} · TP{' '}
                      {indicatorOutputs.caReS.latest.tpMin.toFixed(meta.decimals)}–
                      {indicatorOutputs.caReS.latest.tpMax.toFixed(meta.decimals)}
                    </>
                  ) : (
                    <span className="text-slate-400">{t.caresNoSignal}</span>
                  )}
                </div>
              )}

              {coreIndicators.kaedah00ke12?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  {indicatorOutputs.kaedah00ke12 ? (
                    <>
                      5ke17: T {indicatorOutputs.kaedah00ke12.highT.toFixed(meta.decimals)} · R{' '}
                      {indicatorOutputs.kaedah00ke12.lowR.toFixed(meta.decimals)} (
                      {indicatorOutputs.kaedah00ke12.rangePips.toFixed(1)}p)
                    </>
                  ) : (
                    <span className="text-slate-400">5ke17: {t.noSessionBox}</span>
                  )}
                </div>
              )}

              {coreIndicators.kaedah00ke08?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  {indicatorOutputs.kaedah00ke08 ? (
                    <>
                      5ke3 (16:00 MYT): Open{' '}
                      {indicatorOutputs.kaedah00ke08.openPrice.toFixed(meta.decimals)} · ±
                      {indicatorOutputs.kaedah00ke08.offsetPips}p · TP{' '}
                      {indicatorOutputs.kaedah00ke08.tpPips}p
                    </>
                  ) : (
                    <span className="text-slate-400">{t.no1600Candle}</span>
                  )}
                </div>
              )}

              {coreIndicators.separuhSemalam?.enabled && indicatorOutputs.separuhSemalam && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    indicatorOutputs.separuhSemalam.bias === 'BUY'
                      ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                      : indicatorOutputs.separuhSemalam.bias === 'SELL'
                      ? 'bg-rose-950/80 border-rose-500/40 text-rose-300'
                      : 'bg-[#0B0E14]/85 border-[#1E2638] text-slate-300'
                  }`}
                >
                  Separuh Semalam: BIAS {indicatorOutputs.separuhSemalam.bias} · M{' '}
                  {indicatorOutputs.separuhSemalam.medianM.toFixed(meta.decimals)} · Open{' '}
                  {indicatorOutputs.separuhSemalam.todayOpen.toFixed(meta.decimals)}
                </div>
              )}

              {coreIndicators.lilinJepun4?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  {indicatorOutputs.lilinJepun4 ? (
                    <>
                      4 Lilin Jepun: T {indicatorOutputs.lilinJepun4.highT.toFixed(meta.decimals)} · R{' '}
                      {indicatorOutputs.lilinJepun4.lowR.toFixed(meta.decimals)} (TP{' '}
                      {indicatorOutputs.lilinJepun4.tpPips}p)
                    </>
                  ) : (
                    <span className="text-slate-400">4 Lilin Jepun: {t.noSessionBox}</span>
                  )}
                </div>
              )}

              {coreIndicators.lilinBritish4?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  {indicatorOutputs.lilinBritish4 ? (
                    <>
                      4 Lilin British: T {indicatorOutputs.lilinBritish4.highT.toFixed(meta.decimals)} · R{' '}
                      {indicatorOutputs.lilinBritish4.lowR.toFixed(meta.decimals)} (TP{' '}
                      {indicatorOutputs.lilinBritish4.tpPips}p)
                    </>
                  ) : (
                    <span className="text-slate-400">4 Lilin British: {t.noSessionBox}</span>
                  )}
                </div>
              )}

              {coreIndicators.lilinAmerika3?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  {indicatorOutputs.lilinAmerika3 ? (
                    <>
                      3 Lilin Amerika: T {indicatorOutputs.lilinAmerika3.highT.toFixed(meta.decimals)} · R{' '}
                      {indicatorOutputs.lilinAmerika3.lowR.toFixed(meta.decimals)} (TP{' '}
                      {indicatorOutputs.lilinAmerika3.tpPips}p)
                    </>
                  ) : (
                    <span className="text-slate-400">3 Lilin Amerika: {t.noSessionBox}</span>
                  )}
                </div>
              )}

              {coreIndicators.kaedahMalas?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  {indicatorOutputs.kaedahMalas?.latest ? (
                    <>
                      Kaedah Malas ({indicatorOutputs.kaedahMalas.latest.label}): ±
                      {indicatorOutputs.kaedahMalas.latest.offsetPips}p · TP{' '}
                      {indicatorOutputs.kaedahMalas.latest.tpPips}p
                    </>
                  ) : (
                    <span className="text-slate-400">
                      Kaedah Malas: {indicatorOutputs.kaedahMalas?.markers.length || 0} penanda MYT
                    </span>
                  )}
                </div>
              )}

              {coreIndicators.xlitangMalas?.enabled && indicatorOutputs.xlitangMalas && (
                <div
                  className={`px-2 py-0.5 rounded border backdrop-blur-sm ${
                    indicatorOutputs.xlitangMalas.latestStatus === 'BUY'
                      ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                      : indicatorOutputs.xlitangMalas.latestStatus === 'SELL'
                      ? 'bg-rose-950/80 border-rose-500/40 text-rose-300'
                      : 'bg-amber-950/85 border-amber-500/50 text-amber-300'
                  }`}
                >
                  Xlitang Malas ({indicatorOutputs.xlitangMalas.latestBodyPips.toFixed(1)}p):{' '}
                  {indicatorOutputs.xlitangMalas.latestStatus === 'NO_TRADE'
                    ? t.xlitangNoTrade
                    : `${indicatorOutputs.xlitangMalas.latestStatus} · TP ${indicatorOutputs.xlitangMalas.latestTp?.toFixed(meta.decimals)} · SL ${indicatorOutputs.xlitangMalas.latestSl?.toFixed(meta.decimals)}`}
                </div>
              )}

              {coreIndicators.rugi1000?.enabled && indicatorOutputs.rugi1000 && (
                <div className="px-2.5 py-1 rounded bg-rose-950/90 border border-rose-500/50 text-rose-200 backdrop-blur-sm">
                  <div className="font-semibold">
                    SoNaR ({indicatorOutputs.rugi1000.direction} @{' '}
                    {indicatorOutputs.rugi1000.entry.toFixed(meta.decimals)}): TP{' '}
                    {indicatorOutputs.rugi1000.tpMin.toFixed(meta.decimals)}–
                    {indicatorOutputs.rugi1000.tpMax.toFixed(meta.decimals)} · SL{' '}
                    {indicatorOutputs.rugi1000.sl.toFixed(meta.decimals)} (-
                    {indicatorOutputs.rugi1000.slPips}p)
                  </div>
                  <div className="text-[10px] text-amber-300 mt-0.5">{t.sonarRiskWarning}</div>
                </div>
              )}

              {coreIndicators.licik15?.enabled && (
                <div className="px-2 py-0.5 rounded bg-[#0B0E14]/85 border border-[#1E2638] text-slate-200 backdrop-blur-sm">
                  {indicatorOutputs.licik15?.latest ? (
                    <>
                      Licik 15 ({indicatorOutputs.licik15.activeSession}):{' '}
                      <span
                        className={
                          indicatorOutputs.licik15.latest.signal === 'BUY'
                            ? 'text-emerald-400 font-semibold'
                            : 'text-rose-400 font-semibold'
                        }
                      >
                        {indicatorOutputs.licik15.latest.signal}
                      </span>{' '}
                      · :45 ({indicatorOutputs.licik15.latest.len45Pips.toFixed(1)}p) &gt; :30 (
                      {indicatorOutputs.licik15.latest.len30Pips.toFixed(1)}p) · TP{' '}
                      {coreIndicators.licik15.tpPips}p
                    </>
                  ) : (
                    <span className="text-slate-400">{t.licikNoSignal}</span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* High-Impact News Marker Tooltip */}
      {hoveredNews && (
        <div
          style={{
            left: Math.min(Math.max(8, hoveredNews.x - 120), Math.max(8, paneSize.width - 256)),
            top: Math.max(8, hoveredNews.y - 96),
          }}
          className="absolute z-30 w-64 p-2.5 rounded-lg bg-[#111622] border border-rose-500/40 shadow-xl text-xs pointer-events-none"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-rose-400 mb-1">
            <span>{t.newsMarkerTooltip}</span>
            <span className="font-mono-tabular text-slate-300">
              {new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-US', {
                hour: '2-digit',
                minute: '2-digit',
              }).format(new Date(hoveredNews.marker.events[0].time))}
            </span>
          </div>
          <div className="space-y-1.5">
            {hoveredNews.marker.events.map((ev) => (
              <div key={ev.id} className="border-t border-[#1E2638] pt-1 first:border-t-0 first:pt-0">
                <div className="font-medium text-slate-100 leading-snug">
                  <span className="text-rose-400 font-mono-tabular mr-1.5">{ev.currency}</span>
                  {ev.event}
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono-tabular text-slate-400 mt-0.5">
                  <span>
                    {t.forecast}: {ev.forecast || '—'}
                  </span>
                  <span>·</span>
                  <span>
                    {t.previous}: {ev.previous || '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
