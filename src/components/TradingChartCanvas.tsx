import React, { useEffect, useRef, useState } from 'react';
import { Candle, ClosedTrade, IndicatorSeries, OpenPosition, OverlayConfig } from '../types/trading';

interface TradingChartCanvasProps {
  candles: Candle[];
  indicators: IndicatorSeries;
  visibleCount: number;
  windowSize: number;
  decimals: number;
  overlays: OverlayConfig;
  activePosition: OpenPosition | null;
  closedTrades: ClosedTrade[];
  activeScenarioId: string;
  onHoverIndexChange: (globalIndex: number | null) => void;
}

export const TradingChartCanvas: React.FC<TradingChartCanvasProps> = ({
  candles,
  indicators,
  visibleCount,
  windowSize,
  decimals,
  overlays,
  activePosition,
  closedTrades,
  activeScenarioId,
  onHoverIndexChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({ width: 880, height: 500 });
  const [hoverLocalIdx, setHoverLocalIdx] = useState<number | null>(null);
  const [hoverY, setHoverY] = useState<number | null>(null);

  const endIdx = Math.min(candles.length, Math.max(1, visibleCount));
  const startIdx = Math.max(0, endIdx - windowSize);
  const sliceCount = endIdx - startIdx;

  // Dynamic height calculation depending on active indicator panes
  const totalHeight =
    300 +
    (overlays.volume ? 72 : 0) +
    (overlays.rsi ? 96 : 0) +
    (overlays.macd ? 104 : 0) +
    28;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setSize({ width: Math.floor(rect.width), height: totalHeight });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [totalHeight]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || sliceCount <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = size.width;
    const height = size.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clear crisp white surface
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    const padLeft = 12;
    const padRight = 72;
    const padTop = 14;
    const axisBottom = 26;
    const chartW = Math.max(120, width - padLeft - padRight);
    const slotW = chartW / sliceCount;
    const candleW = Math.max(2.5, Math.min(14, slotW * 0.66));

    const xForLocal = (localIdx: number) => padLeft + localIdx * slotW + slotW / 2;

    // Layout panes vertically
    let cursorY = padTop;
    const priceH = 276;
    const priceTop = cursorY;
    const priceBottom = priceTop + priceH;
    cursorY = priceBottom + 8;

    const volH = overlays.volume ? 64 : 0;
    const volTop = cursorY;
    const volBottom = volTop + volH;
    if (overlays.volume) cursorY = volBottom + 8;

    const rsiH = overlays.rsi ? 88 : 0;
    const rsiTop = cursorY;
    const rsiBottom = rsiTop + rsiH;
    if (overlays.rsi) cursorY = rsiBottom + 8;

    const macdH = overlays.macd ? 96 : 0;
    const macdTop = cursorY;
    const macdBottom = macdTop + macdH;

    // --- 1. PRICE PANE RANGE ---
    let minPrice = Infinity;
    let maxPrice = -Infinity;
    let maxVol = 1;

    for (let i = startIdx; i < endIdx; i++) {
      const c = candles[i];
      if (c.low < minPrice) minPrice = c.low;
      if (c.high > maxPrice) maxPrice = c.high;
      if (c.volume > maxVol) maxVol = c.volume;

      const checkOverlay = (arr: (number | null)[], enabled: boolean) => {
        if (!enabled) return;
        const v = arr[i];
        if (v !== null) {
          if (v < minPrice) minPrice = v;
          if (v > maxPrice) maxPrice = v;
        }
      };
      checkOverlay(indicators.sma20, overlays.sma20);
      checkOverlay(indicators.sma50, overlays.sma50);
      checkOverlay(indicators.ema12, overlays.ema12);
      checkOverlay(indicators.ema26, overlays.ema26);
    }

    if (activePosition) {
      minPrice = Math.min(minPrice, activePosition.entryPrice);
      maxPrice = Math.max(maxPrice, activePosition.entryPrice);
      if (activePosition.stopLoss !== null) {
        minPrice = Math.min(minPrice, activePosition.stopLoss);
        maxPrice = Math.max(maxPrice, activePosition.stopLoss);
      }
      if (activePosition.takeProfit !== null) {
        minPrice = Math.min(minPrice, activePosition.takeProfit);
        maxPrice = Math.max(maxPrice, activePosition.takeProfit);
      }
    }

    const rawSpan = Math.max(1e-6, maxPrice - minPrice);
    minPrice -= rawSpan * 0.08;
    maxPrice += rawSpan * 0.08;
    const priceRange = maxPrice - minPrice;
    const yForPrice = (p: number) => priceTop + ((maxPrice - p) / priceRange) * priceH;

    // Draw Price Grid
    ctx.strokeStyle = '#F1F5F9';
    ctx.lineWidth = 1;
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'left';

    const gridSteps = 5;
    for (let g = 0; g <= gridSteps; g++) {
      const p = minPrice + (priceRange * g) / gridSteps;
      const y = Math.round(yForPrice(p)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
      ctx.fillText(p.toFixed(decimals), width - padRight + 6, y + 3.5);
    }

    // Vertical time grid lines
    const labelStep = Math.max(1, Math.ceil(sliceCount / 7));
    for (let local = 0; local < sliceCount; local += labelStep) {
      const x = Math.round(xForLocal(local)) + 0.5;
      ctx.beginPath();
      ctx.strokeStyle = '#F8FAFC';
      ctx.moveTo(x, priceTop);
      ctx.lineTo(x, height - axisBottom);
      ctx.stroke();
    }

    // Draw Candlesticks
    for (let local = 0; local < sliceCount; local++) {
      const i = startIdx + local;
      const c = candles[i];
      const x = xForLocal(local);
      const isBull = c.close >= c.open;
      const color = isBull ? '#059669' : '#DC2626';

      const yHigh = yForPrice(c.high);
      const yLow = yForPrice(c.low);
      const yOpen = yForPrice(c.open);
      const yClose = yForPrice(c.close);

      // Wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, yHigh);
      ctx.lineTo(x, yLow);
      ctx.stroke();

      // Body
      const bodyTop = Math.min(yOpen, yClose);
      const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));
      ctx.fillStyle = color;
      ctx.fillRect(x - candleW / 2, bodyTop, candleW, bodyH);
    }

    // Draw Moving Averages
    const drawLineSeries = (
      arr: (number | null)[],
      color: string,
      dashed = false,
      widthPx = 1.6
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = widthPx;
      if (dashed) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      let started = false;
      for (let local = 0; local < sliceCount; local++) {
        const val = arr[startIdx + local];
        if (val === null) {
          started = false;
          continue;
        }
        const x = xForLocal(local);
        const y = yForPrice(val);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.restore();
    };

    if (overlays.sma20) drawLineSeries(indicators.sma20, '#1E40AF', false, 1.6);
    if (overlays.sma50) drawLineSeries(indicators.sma50, '#475569', true, 1.5);
    if (overlays.ema12) drawLineSeries(indicators.ema12, '#059669', false, 1.4);
    if (overlays.ema26) drawLineSeries(indicators.ema26, '#D97706', false, 1.4);

    // Draw Active Position Entry / SL / TP lines
    const drawPriceLine = (price: number, color: string, tag: string) => {
      const y = Math.round(yForPrice(price)) + 0.5;
      if (y < priceTop - 4 || y > priceBottom + 4) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Price tag box on right axis
      ctx.fillStyle = color;
      ctx.fillRect(width - padRight + 2, y - 9, padRight - 4, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(`${tag} ${price.toFixed(decimals)}`, width - padRight + 5, y + 3.5);
      ctx.restore();
    };

    if (activePosition) {
      drawPriceLine(activePosition.entryPrice, '#1E40AF', activePosition.side === 'LONG' ? 'L' : 'S');
      if (activePosition.stopLoss !== null) {
        drawPriceLine(activePosition.stopLoss, '#DC2626', 'SL');
      }
      if (activePosition.takeProfit !== null) {
        drawPriceLine(activePosition.takeProfit, '#059669', 'TP');
      }
    }

    // Current latest close price tag
    const lastCandle = candles[endIdx - 1];
    if (lastCandle) {
      const yLast = Math.round(yForPrice(lastCandle.close)) + 0.5;
      const isUp = lastCandle.close >= lastCandle.open;
      ctx.fillStyle = isUp ? '#059669' : '#DC2626';
      ctx.fillRect(width - padRight + 2, yLast - 9, padRight - 6, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText(lastCandle.close.toFixed(decimals), width - padRight + 6, yLast + 3.5);
    }

    // Closed trade entry markers within visible window
    for (const tr of closedTrades) {
      if (tr.scenarioId !== activeScenarioId) continue;
      if (tr.entryIndex >= startIdx && tr.entryIndex < endIdx) {
        const x = xForLocal(tr.entryIndex - startIdx);
        const y = yForPrice(tr.entryPrice);
        ctx.fillStyle = tr.side === 'LONG' ? '#1E40AF' : '#D97706';
        ctx.beginPath();
        if (tr.side === 'LONG') {
          ctx.moveTo(x, y + 6);
          ctx.lineTo(x - 4, y + 13);
          ctx.lineTo(x + 4, y + 13);
        } else {
          ctx.moveTo(x, y - 6);
          ctx.lineTo(x - 4, y - 13);
          ctx.lineTo(x + 4, y - 13);
        }
        ctx.closePath();
        ctx.fill();
      }
    }

    // --- 2. VOLUME PANE ---
    if (overlays.volume) {
      ctx.strokeStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.moveTo(padLeft, volTop - 4);
      ctx.lineTo(width - padRight, volTop - 4);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('VOL', padLeft + 4, volTop + 10);

      for (let local = 0; local < sliceCount; local++) {
        const c = candles[startIdx + local];
        const x = xForLocal(local);
        const h = Math.max(1, (c.volume / maxVol) * (volH - 6));
        ctx.fillStyle = c.close >= c.open ? 'rgba(5, 150, 105, 0.42)' : 'rgba(220, 38, 38, 0.42)';
        ctx.fillRect(x - candleW / 2, volBottom - h, candleW, h);
      }
    }

    // --- 3. RSI (14) PANE ---
    if (overlays.rsi) {
      ctx.strokeStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.moveTo(padLeft, rsiTop - 4);
      ctx.lineTo(width - padRight, rsiTop - 4);
      ctx.stroke();

      const yForRsi = (val: number) => rsiTop + ((100 - val) / 100) * rsiH;

      // 70 / 30 shaded zone
      const y70 = yForRsi(70);
      const y30 = yForRsi(30);
      ctx.fillStyle = 'rgba(30, 64, 175, 0.035)';
      ctx.fillRect(padLeft, y70, chartW, y30 - y70);

      // 70 & 30 dashed lines
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.moveTo(padLeft, y70);
      ctx.lineTo(width - padRight, y70);
      ctx.moveTo(padLeft, y30);
      ctx.lineTo(width - padRight, y30);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#64748B';
      ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('RSI(14)', padLeft + 4, rsiTop + 10);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText('70', width - padRight + 6, y70 + 3);
      ctx.fillText('30', width - padRight + 6, y30 + 3);

      // RSI Line
      ctx.strokeStyle = '#1E40AF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      let started = false;
      for (let local = 0; local < sliceCount; local++) {
        const val = indicators.rsi14[startIdx + local];
        if (val === null) {
          started = false;
          continue;
        }
        const x = xForLocal(local);
        const y = yForRsi(val);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }

    // --- 4. MACD (12, 26, 9) PANE ---
    if (overlays.macd) {
      ctx.strokeStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.moveTo(padLeft, macdTop - 4);
      ctx.lineTo(width - padRight, macdTop - 4);
      ctx.stroke();

      let maxAbsMacd = 1e-6;
      for (let i = startIdx; i < endIdx; i++) {
        const m = indicators.macdLine[i];
        const s = indicators.macdSignal[i];
        const h = indicators.macdHist[i];
        if (m !== null) maxAbsMacd = Math.max(maxAbsMacd, Math.abs(m));
        if (s !== null) maxAbsMacd = Math.max(maxAbsMacd, Math.abs(s));
        if (h !== null) maxAbsMacd = Math.max(maxAbsMacd, Math.abs(h));
      }
      maxAbsMacd *= 1.15;

      const yZero = macdTop + macdH / 2;
      const yForMacd = (v: number) => yZero - (v / maxAbsMacd) * (macdH / 2);

      // Zero line
      ctx.strokeStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.moveTo(padLeft, yZero);
      ctx.lineTo(width - padRight, yZero);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('MACD(12,26,9)', padLeft + 4, macdTop + 10);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText('0', width - padRight + 6, yZero + 3);

      // Histogram
      for (let local = 0; local < sliceCount; local++) {
        const hVal = indicators.macdHist[startIdx + local];
        if (hVal === null) continue;
        const x = xForLocal(local);
        const yVal = yForMacd(hVal);
        ctx.fillStyle = hVal >= 0 ? 'rgba(5, 150, 105, 0.55)' : 'rgba(220, 38, 38, 0.55)';
        const barTop = Math.min(yZero, yVal);
        const barH = Math.max(1, Math.abs(yVal - yZero));
        ctx.fillRect(x - candleW / 2, barTop, candleW, barH);
      }

      // MACD & Signal Lines
      const drawMacdCurve = (arr: (number | null)[], color: string) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        let started = false;
        for (let local = 0; local < sliceCount; local++) {
          const val = arr[startIdx + local];
          if (val === null) {
            started = false;
            continue;
          }
          const x = xForLocal(local);
          const y = yForMacd(val);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      };

      drawMacdCurve(indicators.macdLine, '#1E40AF');
      drawMacdCurve(indicators.macdSignal, '#D97706');
    }

    // --- 5. BOTTOM TIME AXIS ---
    ctx.strokeStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(padLeft, height - axisBottom);
    ctx.lineTo(width - padRight, height - axisBottom);
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let local = 0; local < sliceCount; local += labelStep) {
      const c = candles[startIdx + local];
      const x = xForLocal(local);
      ctx.fillText(c.label, x, height - 8);
    }

    // --- 6. SYNCHRONIZED CROSSHAIR ---
    if (hoverLocalIdx !== null && hoverLocalIdx >= 0 && hoverLocalIdx < sliceCount) {
      const x = Math.round(xForLocal(hoverLocalIdx)) + 0.5;
      ctx.save();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, height - axisBottom);
      if (hoverY !== null && hoverY >= priceTop && hoverY <= priceBottom) {
        const ySnap = Math.round(hoverY) + 0.5;
        ctx.moveTo(padLeft, ySnap);
        ctx.lineTo(width - padRight, ySnap);

        // Price readout on Y-axis
        const hoverPrice = maxPrice - ((hoverY - priceTop) / priceH) * priceRange;
        ctx.setLineDash([]);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(width - padRight + 2, ySnap - 9, padRight - 6, 18);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'left';
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText(hoverPrice.toFixed(decimals), width - padRight + 6, ySnap + 3.5);
      }
      ctx.stroke();
      ctx.restore();
    }
  }, [
    candles,
    indicators,
    startIdx,
    endIdx,
    sliceCount,
    size,
    decimals,
    overlays,
    activePosition,
    closedTrades,
    activeScenarioId,
    hoverLocalIdx,
    hoverY,
  ]);

  const handlePointerMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || sliceCount <= 0) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0]?.clientX ?? 0 : e.clientX;
    const clientY = 'touches' in e ? e.touches[0]?.clientY ?? 0 : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const padLeft = 12;
    const padRight = 72;
    const chartW = Math.max(120, rect.width - padLeft - padRight);
    const slotW = chartW / sliceCount;
    const localIdx = Math.floor((x - padLeft) / slotW);

    if (localIdx >= 0 && localIdx < sliceCount) {
      setHoverLocalIdx(localIdx);
      setHoverY(y);
      onHoverIndexChange(startIdx + localIdx);
    } else {
      setHoverLocalIdx(null);
      setHoverY(null);
      onHoverIndexChange(null);
    }
  };

  const handlePointerLeave = () => {
    setHoverLocalIdx(null);
    setHoverY(null);
    onHoverIndexChange(null);
  };

  return (
    <div ref={containerRef} dir="ltr" className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerLeave}
        className="block w-full cursor-crosshair rounded-b-lg"
      />
    </div>
  );
};
