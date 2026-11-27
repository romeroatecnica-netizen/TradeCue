import { Candle } from '../types/trading';

export type PublicFeedSymbol = 'BTCUSDT' | 'ETHUSDT' | 'SOLUSDT';
export type PublicFeedInterval = '1h' | '4h' | '1d';

export interface ParsedDatasetResult {
  candles: Candle[];
  decimals: number;
  symbol: string;
  timeframe: string;
}

function inferDecimals(candles: Candle[]): number {
  const avg = candles.reduce((acc, c) => acc + c.close, 0) / Math.max(1, candles.length);
  if (avg < 2) return 4;
  if (avg < 50) return 3;
  if (avg < 1000) return 2;
  return 2;
}

function formatTimestampLabel(ts: number, index: number): string {
  if (!Number.isFinite(ts) || ts <= 0) {
    return `C${index + 1}`;
  }
  const ms = ts < 1e12 ? ts * 1000 : ts;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) {
    return `C${index + 1}`;
  }
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const hour = String(d.getUTCHours()).padStart(2, '0');
  return `${month}-${day} ${hour}:00`;
}

export function parseUserMarketData(rawText: string, fileName = 'custom-data'): ParsedDatasetResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Empty input. Provide CSV or JSON OHLCV rows.');
  }

  const baseName = fileName.replace(/\.(csv|json|txt)$/i, '').toUpperCase() || 'CUSTOM';
  let candles: Candle[] = [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new Error('Invalid JSON syntax.');
    }

    const rows = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as { candles?: unknown }).candles)
        ? (parsed as { candles: unknown[] }).candles
        : null;

    if (!rows) {
      throw new Error('JSON must be an array of OHLC objects or { candles: [...] }.');
    }

    candles = rows.map((item, idx) => {
      if (Array.isArray(item)) {
        const [t, o, h, l, c, v] = item;
        const open = Number(o);
        const high = Number(h);
        const low = Number(l);
        const close = Number(c);
        const volume = Number(v ?? 1000);
        const time = Number(t) || idx + 1;
        return {
          time,
          label: typeof t === 'string' ? t.slice(0, 16) : formatTimestampLabel(time, idx),
          open,
          high: Math.max(high, open, close),
          low: Math.min(low, open, close),
          close,
          volume: Number.isFinite(volume) && volume >= 0 ? volume : 1000,
        };
      }

      const obj = item as Record<string, unknown>;
      const open = Number(obj.open ?? obj.o);
      const high = Number(obj.high ?? obj.h);
      const low = Number(obj.low ?? obj.l);
      const close = Number(obj.close ?? obj.c);
      const volume = Number(obj.volume ?? obj.vol ?? obj.v ?? 1000);
      const rawTime = obj.time ?? obj.date ?? obj.timestamp ?? obj.t;
      const numericTime = typeof rawTime === 'number' ? rawTime : Date.parse(String(rawTime ?? '')) || idx + 1;
      const label =
        typeof obj.label === 'string' && obj.label.trim()
          ? obj.label.trim()
          : typeof rawTime === 'string' && rawTime.trim()
            ? rawTime.trim().slice(0, 16)
            : formatTimestampLabel(numericTime, idx);

      return {
        time: numericTime,
        label,
        open,
        high: Math.max(high, open, close),
        low: Math.min(low, open, close),
        close,
        volume: Number.isFinite(volume) && volume >= 0 ? volume : 1000,
      };
    });
  } else {
    const lines = trimmed
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 30) {
      throw new Error('Provide at least 30 OHLC rows so SMA/EMA/RSI/MACD can initialize cleanly.');
    }

    const delimiter = lines[0].includes(';') ? ';' : lines[0].includes('\t') ? '\t' : ',';
    const firstCols = lines[0].split(delimiter).map((s) => s.trim().toLowerCase());
    const hasHeader = firstCols.some((col) =>
      ['open', 'high', 'low', 'close', 'date', 'time', 'timestamp', 'o', 'h', 'l', 'c'].includes(col)
    );

    let timeIdx = 0;
    let openIdx = 1;
    let highIdx = 2;
    let lowIdx = 3;
    let closeIdx = 4;
    let volIdx = 5;

    if (hasHeader) {
      const findCol = (names: string[], fallback: number) => {
        const found = firstCols.findIndex((c) => names.includes(c));
        return found >= 0 ? found : fallback;
      };
      timeIdx = findCol(['time', 'date', 'timestamp', 'datetime', 't'], 0);
      openIdx = findCol(['open', 'o'], 1);
      highIdx = findCol(['high', 'h'], 2);
      lowIdx = findCol(['low', 'l'], 3);
      closeIdx = findCol(['close', 'c', 'adj close'], 4);
      volIdx = findCol(['volume', 'vol', 'v'], 5);
    }

    const dataLines = hasHeader ? lines.slice(1) : lines;
    candles = dataLines.map((line, idx) => {
      const cols = line.split(delimiter).map((s) => s.trim());
      if (cols.length < 5) {
        throw new Error(`Row ${idx + 1} has fewer than 5 columns (expected time,open,high,low,close[,volume]).`);
      }

      const rawTime = cols[timeIdx] ?? String(idx + 1);
      const open = Number(cols[openIdx]);
      const high = Number(cols[highIdx]);
      const low = Number(cols[lowIdx]);
      const close = Number(cols[closeIdx]);
      const volume = cols[volIdx] !== undefined ? Number(cols[volIdx]) : 1000;
      const parsedTime = Number.isFinite(Number(rawTime)) ? Number(rawTime) : Date.parse(rawTime) || idx + 1;

      return {
        time: parsedTime,
        label: rawTime.slice(0, 16) || `C${idx + 1}`,
        open,
        high: Math.max(high, open, close),
        low: Math.min(low, open, close),
        close,
        volume: Number.isFinite(volume) && volume >= 0 ? volume : 1000,
      };
    });
  }

  const valid = candles.filter(
    (c) =>
      Number.isFinite(c.open) &&
      Number.isFinite(c.high) &&
      Number.isFinite(c.low) &&
      Number.isFinite(c.close) &&
      c.open > 0 &&
      c.close > 0
  );

  if (valid.length < 30) {
    throw new Error('Dataset must contain at least 30 valid positive OHLC candles.');
  }

  return {
    candles: valid.slice(-300),
    decimals: inferDecimals(valid),
    symbol: baseName.slice(0, 16),
    timeframe: 'CSV/JSON',
  };
}

function buildDeterministicFallbackSeries(
  symbol: PublicFeedSymbol,
  interval: PublicFeedInterval
): Candle[] {
  const basePrice = symbol === 'BTCUSDT' ? 86400 : symbol === 'ETHUSDT' ? 3180 : 192;
  const volBase = symbol === 'BTCUSDT' ? 1450 : symbol === 'ETHUSDT' ? 18500 : 142000;
  const stepMs = interval === '1h' ? 3600000 : interval === '4h' ? 14400000 : 86400000;

  // Deterministic seeded pseudo-random generator
  let seed =
    symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 0) +
    interval.charCodeAt(0) * 97;

  const nextRand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const count = 130;
  const endTs = Date.UTC(2026, 10, 26, 20, 0, 0);
  const candles: Candle[] = [];
  let price = basePrice * 0.94;

  for (let i = 0; i < count; i++) {
    const wave = Math.sin(i * 0.14) * 0.008 + Math.cos(i * 0.06) * 0.005;
    const regimeDrift = i < 40 ? -0.001 : i < 85 ? 0.0022 : 0.0014;
    const shock = (nextRand() - 0.49) * 0.016;
    const open = price;
    const close = Math.max(basePrice * 0.5, open * (1 + wave + regimeDrift + shock));
    const spread = Math.abs(close - open) + open * (0.004 + nextRand() * 0.009);
    const high = Math.max(open, close) + spread * (0.3 + nextRand() * 0.5);
    const low = Math.min(open, close) - spread * (0.3 + nextRand() * 0.5);
    const volume = Math.round(volBase * (0.65 + nextRand() * 1.15 + Math.abs(close - open) / open * 25));
    const time = endTs - (count - 1 - i) * stepMs;

    candles.push({
      time,
      label: formatTimestampLabel(time, i),
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });

    price = close;
  }

  return candles;
}

export async function fetchPublicMarketCandles(
  symbol: PublicFeedSymbol,
  interval: PublicFeedInterval
): Promise<{
  candles: Candle[];
  source: 'live' | 'fallback';
  symbol: string;
  timeframe: string;
  decimals: number;
}> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4500);

  try {
    const endpoint = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}&limit=140`;
    const response = await fetch(endpoint, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const raw = (await response.json()) as unknown[];
    if (!Array.isArray(raw) || raw.length < 30) {
      throw new Error('Unexpected payload length');
    }

    const candles: Candle[] = raw.map((row, idx) => {
      const arr = row as (string | number)[];
      const time = Number(arr[0]);
      const open = Number(arr[1]);
      const high = Number(arr[2]);
      const low = Number(arr[3]);
      const close = Number(arr[4]);
      const volume = Number(arr[5]);
      return {
        time,
        label: formatTimestampLabel(time, idx),
        open,
        high,
        low,
        close,
        volume: Number.isFinite(volume) ? volume : 0,
      };
    });

    return {
      candles,
      source: 'live',
      symbol: symbol.replace('USDT', '-USD'),
      timeframe: interval.toUpperCase(),
      decimals: 2,
    };
  } catch {
    const fallback = buildDeterministicFallbackSeries(symbol, interval);
    return {
      candles: fallback,
      source: 'fallback',
      symbol: symbol.replace('USDT', '-USD'),
      timeframe: interval.toUpperCase(),
      decimals: 2,
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export const SAMPLE_CSV_TEMPLATE = `date,open,high,low,close,volume
2026-10-01,100.00,101.80,99.40,101.20,14200
2026-10-02,101.20,102.50,100.60,102.10,15800
2026-10-03,102.10,102.90,100.90,101.40,13100
2026-10-04,101.40,103.20,101.10,102.85,16900
2026-10-05,102.85,104.10,102.20,103.75,18400`;
