import { Candle, ScenarioDefinition } from '../types/trading';

function createPRNG(seedInit: number) {
  let seed = seedInit | 0;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function interpolateTargets(
  waypoints: [number, number][],
  totalCandles: number,
  volatility: number,
  baseVolume: number,
  decimals: number,
  seed: number,
  stepMs: number,
  volumeBoostRanges: [number, number, number][] = []
): Candle[] {
  const rand = createPRNG(seed);
  const candles: Candle[] = [];
  const startTs = Date.UTC(2026, 8, 1, 0, 0, 0);

  const getTargetAt = (idx: number): number => {
    for (let w = 0; w < waypoints.length - 1; w++) {
      const [x0, y0] = waypoints[w];
      const [x1, y1] = waypoints[w + 1];
      if (idx >= x0 && idx <= x1) {
        const t = x1 === x0 ? 0 : (idx - x0) / (x1 - x0);
        // Smooth cosine easing between price regimes
        const eased = (1 - Math.cos(t * Math.PI)) / 2;
        return y0 + (y1 - y0) * eased;
      }
    }
    return waypoints[waypoints.length - 1][1];
  };

  let prevClose = waypoints[0][1];

  for (let i = 0; i < totalCandles; i++) {
    const target = getTargetAt(i);
    const drift = (target - prevClose) * 0.52;
    const microNoise = (rand() - 0.5) * volatility * prevClose;
    const open = prevClose;
    const rawClose = Math.max(0.01, open + drift + microNoise);

    const bodySize = Math.abs(rawClose - open);
    const wickBase = Math.max(bodySize * 0.45, prevClose * volatility * (0.35 + rand() * 0.7));
    const upperWick = wickBase * (0.25 + rand() * 0.85);
    const lowerWick = wickBase * (0.25 + rand() * 0.85);

    const high = Math.max(open, rawClose) + upperWick;
    const low = Math.max(0.005, Math.min(open, rawClose) - lowerWick);

    let boost = 1;
    for (const [startIdx, endIdx, mult] of volumeBoostRanges) {
      if (i >= startIdx && i <= endIdx) {
        boost = Math.max(boost, mult);
      }
    }

    const moveFactor = 1 + (bodySize / Math.max(0.01, open)) * 35;
    const volume = Math.round(baseVolume * boost * moveFactor * (0.7 + rand() * 0.6));

    const ts = startTs + i * stepMs;
    const d = new Date(ts);
    const label = `${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')} ${String(d.getUTCHours()).padStart(2, '0')}:00`;

    const round = (v: number) => Number(v.toFixed(decimals));
    const roundedClose = round(rawClose);

    candles.push({
      time: ts,
      label,
      open: round(open),
      high: round(Math.max(high, open, roundedClose)),
      low: round(Math.min(low, open, roundedClose)),
      close: roundedClose,
      volume,
    });

    prevClose = roundedClose;
  }

  return candles;
}

export const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'test_oversold_sl',
    symbol: 'AAPL',
    timeframe: '1D',
    category: 'test',
    difficulty: 'beginner',
    decimals: 2,
    initialVisibleCount: 58,
    criteria: {
      preferredSide: 'LONG',
      requireStopLoss: true,
      minRiskReward: 1.5,
      rsiZone: { min: 18, max: 45 },
      minTrades: 1,
    },
    titleKey: 'sc_test_oversold_title',
    goalKey: 'sc_test_oversold_goal',
    hintKey: 'sc_test_oversold_hint',
    candles: interpolateTargets(
      [
        [0, 212],
        [24, 224],
        [40, 218],
        [57, 195],
        [63, 193],
        [78, 212],
        [95, 226],
        [119, 234],
      ],
      120,
      0.011,
      4200000,
      2,
      1042,
      86400000,
      [
        [54, 64, 1.85],
        [72, 82, 1.45],
      ]
    ),
  },
  {
    id: 'test_trend_pullback',
    symbol: 'NVDA',
    timeframe: '4H',
    category: 'test',
    difficulty: 'intermediate',
    decimals: 2,
    initialVisibleCount: 64,
    criteria: {
      preferredSide: 'LONG',
      requireStopLoss: true,
      minRiskReward: 1.6,
      rsiZone: { min: 35, max: 60 },
      minTrades: 1,
    },
    titleKey: 'sc_test_pullback_title',
    goalKey: 'sc_test_pullback_goal',
    hintKey: 'sc_test_pullback_hint',
    candles: interpolateTargets(
      [
        [0, 118],
        [28, 134],
        [48, 146],
        [64, 136],
        [72, 138],
        [92, 156],
        [119, 168],
      ],
      120,
      0.013,
      9800000,
      2,
      2089,
      14400000,
      [
        [44, 50, 1.5],
        [66, 76, 1.75],
      ]
    ),
  },
  {
    id: 'test_breakdown_short',
    symbol: 'ETH-USD',
    timeframe: '1H',
    category: 'test',
    difficulty: 'advanced',
    decimals: 2,
    initialVisibleCount: 62,
    criteria: {
      preferredSide: 'SHORT',
      requireStopLoss: true,
      minRiskReward: 1.5,
      rsiZone: { min: 32, max: 62 },
      minTrades: 1,
    },
    titleKey: 'sc_test_breakdown_title',
    goalKey: 'sc_test_breakdown_goal',
    hintKey: 'sc_test_breakdown_hint',
    candles: interpolateTargets(
      [
        [0, 3260],
        [22, 3390],
        [44, 3290],
        [58, 3285],
        [66, 3190],
        [86, 2980],
        [104, 2920],
        [119, 2860],
      ],
      120,
      0.011,
      16500,
      2,
      3317,
      3600000,
      [
        [60, 72, 2.1],
        [82, 90, 1.55],
      ]
    ),
  },
  {
    id: 'ex_bull_cross',
    symbol: 'BTC-USD',
    timeframe: '4H',
    category: 'example',
    difficulty: 'beginner',
    decimals: 2,
    initialVisibleCount: 56,
    criteria: {
      preferredSide: 'LONG',
      requireStopLoss: true,
      minRiskReward: 1.4,
      minTrades: 1,
    },
    titleKey: 'sc_ex_bull_title',
    goalKey: 'sc_ex_bull_goal',
    hintKey: 'sc_ex_bull_hint',
    candles: interpolateTargets(
      [
        [0, 79200],
        [25, 76400],
        [50, 77100],
        [60, 79800],
        [84, 86400],
        [105, 89200],
        [119, 92400],
      ],
      120,
      0.012,
      1420,
      2,
      4190,
      14400000,
      [
        [56, 68, 1.9],
        [80, 90, 1.4],
      ]
    ),
  },
  {
    id: 'ex_bear_div',
    symbol: 'EUR-USD',
    timeframe: '1H',
    category: 'example',
    difficulty: 'intermediate',
    decimals: 4,
    initialVisibleCount: 62,
    criteria: {
      preferredSide: 'SHORT',
      requireStopLoss: true,
      minRiskReward: 1.5,
      minTrades: 1,
    },
    titleKey: 'sc_ex_bear_title',
    goalKey: 'sc_ex_bear_goal',
    hintKey: 'sc_ex_bear_hint',
    candles: interpolateTargets(
      [
        [0, 1.072],
        [26, 1.094],
        [40, 1.086],
        [58, 1.0975],
        [66, 1.091],
        [90, 1.075],
        [119, 1.069],
      ],
      120,
      0.0022,
      8400,
      4,
      5581,
      3600000,
      [
        [56, 67, 1.75],
        [75, 85, 1.4],
      ]
    ),
  },
  {
    id: 'ex_range_chop',
    symbol: 'XAU-USD',
    timeframe: '4H',
    category: 'example',
    difficulty: 'intermediate',
    decimals: 2,
    initialVisibleCount: 55,
    criteria: {
      preferredSide: 'LONG',
      requireStopLoss: true,
      minRiskReward: 1.4,
      minTrades: 1,
    },
    titleKey: 'sc_ex_range_title',
    goalKey: 'sc_ex_range_goal',
    hintKey: 'sc_ex_range_hint',
    candles: interpolateTargets(
      [
        [0, 2615],
        [18, 2678],
        [34, 2612],
        [52, 2675],
        [66, 2614],
        [84, 2676],
        [102, 2618],
        [119, 2668],
      ],
      120,
      0.0045,
      3200,
      2,
      6703,
      14400000,
      [
        [63, 70, 1.4],
        [80, 88, 1.4],
      ]
    ),
  },
];
