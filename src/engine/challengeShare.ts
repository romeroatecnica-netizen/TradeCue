import { CANONICAL_ORIGIN } from '../config/seo';
import { Candle, ChallengePayload, LanguageCode } from '../types/trading';

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeChallengeHash(
  payload: ChallengePayload,
  customCandles?: Candle[]
): string {
  const cleanPayload: ChallengePayload = {
    ...payload,
    pnl: Number(payload.pnl.toFixed(2)),
    bal: Number(payload.bal.toFixed(2)),
    wr: Number(payload.wr.toFixed(1)),
    dd: Number(payload.dd.toFixed(1)),
    note: payload.note ? payload.note.slice(0, 160) : undefined,
  };

  if (customCandles && customCandles.length >= 30) {
    // Include up to 80 candles compactly so URL stays shareable on WhatsApp
    const sliced = customCandles.slice(-80);
    cleanPayload.candles = sliced.map((c) => [
      c.label.slice(0, 16),
      Number(c.open.toFixed(4)),
      Number(c.high.toFixed(4)),
      Number(c.low.toFixed(4)),
      Number(c.close.toFixed(4)),
      Math.round(c.volume),
    ]);
    cleanPayload.idx = Math.min(cleanPayload.idx, sliced.length);
  }

  return `#c=${toBase64Url(JSON.stringify(cleanPayload))}`;
}

export function decodeChallengeHash(hash: string): ChallengePayload | null {
  if (!hash || !hash.includes('c=')) {
    return null;
  }
  const match = hash.match(/c=([A-Za-z0-9\-_]+)/);
  if (!match) {
    return null;
  }
  try {
    const jsonStr = fromBase64Url(match[1]);
    const parsed = JSON.parse(jsonStr) as ChallengePayload;
    if (!parsed || parsed.v !== 1 || typeof parsed.sid !== 'string') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildChallengeShareUrl(
  lang: LanguageCode,
  payload: ChallengePayload,
  customCandles?: Candle[]
): string {
  const hash = encodeChallengeHash(payload, customCandles);
  const langQuery = lang === 'en' ? '' : `?lang=${lang}`;
  return `${CANONICAL_ORIGIN}/${langQuery}${hash}`;
}

export function buildWhatsAppChallengeUrl(shareText: string, shareUrl: string): string {
  const fullMessage = `${shareText}\n${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(fullMessage)}`;
}

export function hydrateCustomCandles(
  compact: [string, number, number, number, number, number][]
): Candle[] {
  return compact.map((row, idx) => ({
    time: idx + 1,
    label: row[0],
    open: row[1],
    high: row[2],
    low: row[3],
    close: row[4],
    volume: row[5],
  }));
}
