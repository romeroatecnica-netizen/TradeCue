import { Candle, IndicatorSeries } from '../types/trading';

export function calculateSMA(values: number[], period: number): (number | null)[] {
  const result: (number | null)[] = new Array(values.length).fill(null);
  if (period <= 0 || values.length < period) {
    return result;
  }

  let rollingSum = 0;
  for (let i = 0; i < values.length; i++) {
    rollingSum += values[i];
    if (i >= period) {
      rollingSum -= values[i - period];
    }
    if (i >= period - 1) {
      result[i] = rollingSum / period;
    }
  }
  return result;
}

export function calculateEMA(values: number[], period: number): (number | null)[] {
  const result: (number | null)[] = new Array(values.length).fill(null);
  if (period <= 0 || values.length < period) {
    return result;
  }

  let initialSum = 0;
  for (let i = 0; i < period; i++) {
    initialSum += values[i];
  }

  let prevEma = initialSum / period;
  result[period - 1] = prevEma;

  const multiplier = 2 / (period + 1);
  for (let i = period; i < values.length; i++) {
    prevEma = (values[i] - prevEma) * multiplier + prevEma;
    result[i] = prevEma;
  }

  return result;
}

export function calculateRSI(closes: number[], period = 14): (number | null)[] {
  const result: (number | null)[] = new Array(closes.length).fill(null);
  if (closes.length <= period) {
    return result;
  }

  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) {
      gainSum += diff;
    } else {
      lossSum += Math.abs(diff);
    }
  }

  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;
  result[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    if (avgLoss === 0) {
      result[i] = 100;
    } else {
      const rs = avgGain / avgLoss;
      result[i] = 100 - 100 / (1 + rs);
    }
  }

  return result;
}

export function calculateMACD(
  closes: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): {
  macdLine: (number | null)[];
  signalLine: (number | null)[];
  histogram: (number | null)[];
} {
  const emaFast = calculateEMA(closes, fastPeriod);
  const emaSlow = calculateEMA(closes, slowPeriod);

  const macdLine: (number | null)[] = new Array(closes.length).fill(null);
  const validMacdValues: number[] = [];
  const validMacdIndices: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    const fastVal = emaFast[i];
    const slowVal = emaSlow[i];
    if (fastVal !== null && slowVal !== null) {
      const macd = fastVal - slowVal;
      macdLine[i] = macd;
      validMacdValues.push(macd);
      validMacdIndices.push(i);
    }
  }

  const signalLine: (number | null)[] = new Array(closes.length).fill(null);
  const histogram: (number | null)[] = new Array(closes.length).fill(null);

  const rawSignal = calculateEMA(validMacdValues, signalPeriod);
  for (let j = 0; j < validMacdIndices.length; j++) {
    const origIdx = validMacdIndices[j];
    const sig = rawSignal[j];
    if (sig !== null && macdLine[origIdx] !== null) {
      signalLine[origIdx] = sig;
      histogram[origIdx] = (macdLine[origIdx] as number) - sig;
    }
  }

  return { macdLine, signalLine, histogram };
}

export function computeAllIndicators(candles: Candle[]): IndicatorSeries {
  const closes = candles.map((c) => c.close);
  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  const rsi14 = calculateRSI(closes, 14);
  const macd = calculateMACD(closes, 12, 26, 9);

  return {
    sma20,
    sma50,
    ema12,
    ema26,
    rsi14,
    macdLine: macd.macdLine,
    macdSignal: macd.signalLine,
    macdHist: macd.histogram,
  };
}
