export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'pt' | 'ar' | 'hi' | 'ru' | 'zh' | 'ja';

export interface Candle {
  time: number;
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndicatorSeries {
  sma20: (number | null)[];
  sma50: (number | null)[];
  ema12: (number | null)[];
  ema26: (number | null)[];
  rsi14: (number | null)[];
  macdLine: (number | null)[];
  macdSignal: (number | null)[];
  macdHist: (number | null)[];
}

export type PositionSide = 'LONG' | 'SHORT';

export interface OpenPosition {
  id: string;
  side: PositionSide;
  entryPrice: number;
  entryIndex: number;
  entryLabel: string;
  units: number;
  stopLoss: number | null;
  takeProfit: number | null;
}

export type ExitReason = 'MANUAL' | 'STOP_LOSS' | 'TAKE_PROFIT' | 'SCENARIO_END';

export interface ClosedTrade {
  id: string;
  scenarioId: string;
  symbol: string;
  side: PositionSide;
  entryPrice: number;
  exitPrice: number;
  entryIndex: number;
  exitIndex: number;
  entryLabel: string;
  exitLabel: string;
  units: number;
  stopLoss: number | null;
  takeProfit: number | null;
  pnl: number;
  pnlPct: number;
  reason: ExitReason;
}

export type ScenarioCategory = 'example' | 'test';
export type ScenarioDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface TestCriteria {
  preferredSide: PositionSide;
  requireStopLoss: boolean;
  minRiskReward: number;
  rsiZone?: { min: number; max: number };
  minTrades?: number;
}

export interface ScenarioDefinition {
  id: string;
  symbol: string;
  timeframe: string;
  category: ScenarioCategory;
  difficulty: ScenarioDifficulty;
  decimals: number;
  initialVisibleCount: number;
  criteria: TestCriteria;
  candles: Candle[];
  titleKey: string;
  goalKey: string;
  hintKey: string;
}

export interface TestCheckResult {
  key: string;
  passed: boolean;
}

export interface TestEvaluation {
  scenarioId: string;
  passed: boolean;
  score: number;
  checks: TestCheckResult[];
  totalPnl: number;
  completedAt: number;
}

export interface ChallengePayload {
  v: 1;
  sid: string;
  sym: string;
  tf: string;
  idx: number;
  bal: number;
  pnl: number;
  wr: number;
  dd: number;
  note?: string;
  candles?: [string, number, number, number, number, number][];
}

export interface OverlayConfig {
  sma20: boolean;
  sma50: boolean;
  ema12: boolean;
  ema26: boolean;
  volume: boolean;
  rsi: boolean;
  macd: boolean;
}

export interface StoredWorkspaceState {
  version: 1;
  balance: number;
  initialBalance: number;
  closedTrades: ClosedTrade[];
  completedTests: Record<string, TestEvaluation>;
  notes: string;
  customDataset: {
    symbol: string;
    timeframe: string;
    decimals: number;
    candles: Candle[];
  } | null;
}
