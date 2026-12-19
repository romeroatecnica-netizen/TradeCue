import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FastForward,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Share2,
  SkipForward,
  Upload,
  X,
} from 'lucide-react';
import { ConditionalPrivacyNotice } from './components/ConditionalPrivacyNotice';
import { DataImportPanel } from './components/DataImportPanel';
import { EditorialSeoSection } from './components/EditorialSeoSection';
import { TradingChartCanvas } from './components/TradingChartCanvas';
import { CATALOG_ORIGIN, detectInitialLanguage, SUPPORTED_LANGUAGES, updateDocumentSEO } from './config/seo';
import { SCENARIOS } from './data/scenarios';
import {
  buildChallengeShareUrl,
  buildWhatsAppChallengeUrl,
  decodeChallengeHash,
  hydrateCustomCandles,
} from './engine/challengeShare';
import { computeAllIndicators } from './engine/indicators';
import { TranslationBundle, TRANSLATIONS } from './i18n/translations';
import {
  Candle,
  ChallengePayload,
  ClosedTrade,
  ExitReason,
  LanguageCode,
  OpenPosition,
  OverlayConfig,
  PositionSide,
  StoredWorkspaceState,
  TestEvaluation,
} from './types/trading';

const STORAGE_KEY = 'tradecue_workspace_v1';
const DEFAULT_INITIAL_BALANCE = 10000;

function loadWorkspace(): StoredWorkspaceState {
  const fallback: StoredWorkspaceState = {
    version: 1,
    balance: DEFAULT_INITIAL_BALANCE,
    initialBalance: DEFAULT_INITIAL_BALANCE,
    closedTrades: [],
    completedTests: {},
    notes: '',
    customDataset: null,
  };

  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredWorkspaceState>;
    if (parsed && parsed.version === 1) {
      return {
        version: 1,
        balance: typeof parsed.balance === 'number' && Number.isFinite(parsed.balance) ? parsed.balance : DEFAULT_INITIAL_BALANCE,
        initialBalance:
          typeof parsed.initialBalance === 'number' && parsed.initialBalance > 0
            ? parsed.initialBalance
            : DEFAULT_INITIAL_BALANCE,
        closedTrades: Array.isArray(parsed.closedTrades) ? parsed.closedTrades : [],
        completedTests: parsed.completedTests && typeof parsed.completedTests === 'object' ? parsed.completedTests : {},
        notes: typeof parsed.notes === 'string' ? parsed.notes : '',
        customDataset: parsed.customDataset ?? null,
      };
    }
  } catch {
    // Fallback to clean state
  }
  return fallback;
}

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(() => detectInitialLanguage());
  const t: TranslationBundle = TRANSLATIONS[lang] ?? TRANSLATIONS.en;

  const [workspace, setWorkspace] = useState<StoredWorkspaceState>(() => loadWorkspace());
  const [activeTab, setActiveTab] = useState<'test' | 'example' | 'custom'>('test');
  const [activeScenarioId, setActiveScenarioId] = useState<string>(SCENARIOS[0].id);
  const [visibleCount, setVisibleCount] = useState<number>(SCENARIOS[0].initialVisibleCount);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playSpeedMs, setPlaySpeedMs] = useState<number>(700);
  const [windowSize, setWindowSize] = useState<number>(70);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [dataNotice, setDataNotice] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [receivedChallenge, setReceivedChallenge] = useState<ChallengePayload | null>(null);

  const [overlays, setOverlays] = useState<OverlayConfig>({
    sma20: true,
    sma50: true,
    ema12: false,
    ema26: false,
    volume: true,
    rsi: true,
    macd: true,
  });

  // Order ticket state
  const [allocationPct, setAllocationPct] = useState<number>(25);
  const [stopLossInput, setStopLossInput] = useState<string>('');
  const [takeProfitInput, setTakeProfitInput] = useState<string>('');
  const [activePosition, setActivePosition] = useState<OpenPosition | null>(null);
  const [latestEvaluation, setLatestEvaluation] = useState<TestEvaluation | null>(null);

  const jsonImportRef = useRef<HTMLInputElement | null>(null);

  // Sync SEO meta tags, canonical, hreflang, dir="rtl", and JSON-LD whenever language changes
  useEffect(() => {
    updateDocumentSEO(lang, {
      title: t.seoTitle,
      description: t.seoDescription,
      howToTitle: t.howToTitle,
      howToSteps: t.howToSteps,
      faqs: t.faqs,
    });
    try {
      window.localStorage.setItem('tradecue_lang', lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang, t]);

  // Persist workspace to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore quota errors
    }
  }, [workspace]);

  // Decode URL #c=... challenge on initial load
  useEffect(() => {
    const decoded = decodeChallengeHash(window.location.hash);
    if (!decoded) return;

    setReceivedChallenge(decoded);
    if (decoded.candles && decoded.candles.length >= 30) {
      const hydrated = hydrateCustomCandles(decoded.candles);
      setWorkspace((prev) => ({
        ...prev,
        customDataset: {
          symbol: decoded.sym || 'CHALLENGE',
          timeframe: decoded.tf || '4H',
          decimals: hydrated[0].close < 5 ? 4 : 2,
          candles: hydrated,
        },
      }));
      setActiveTab('custom');
      setActiveScenarioId('custom_dataset');
      setVisibleCount(Math.min(hydrated.length, Math.max(30, decoded.idx || 45)));
    } else {
      const found = SCENARIOS.find((s) => s.id === decoded.sid);
      if (found) {
        setActiveTab(found.category);
        setActiveScenarioId(found.id);
        setVisibleCount(Math.min(found.candles.length, Math.max(30, decoded.idx || found.initialVisibleCount)));
      }
    }
  }, []);

  // Determine active candle series & metadata
  const activeScenario = useMemo(
    () => SCENARIOS.find((s) => s.id === activeScenarioId) ?? SCENARIOS[0],
    [activeScenarioId]
  );

  const isCustomActive = activeScenarioId === 'custom_dataset' && workspace.customDataset !== null;
  const candles: Candle[] = isCustomActive ? workspace.customDataset!.candles : activeScenario.candles;
  const symbol = isCustomActive ? workspace.customDataset!.symbol : activeScenario.symbol;
  const timeframe = isCustomActive ? workspace.customDataset!.timeframe : activeScenario.timeframe;
  const decimals = isCustomActive ? workspace.customDataset!.decimals : activeScenario.decimals;

  // Compute all indicators locally on the dataset
  const indicators = useMemo(() => computeAllIndicators(candles), [candles]);

  const currentIdx = Math.min(candles.length - 1, Math.max(0, visibleCount - 1));
  const currentCandle = candles[currentIdx];
  const readoutIdx = hoverIdx !== null && hoverIdx <= currentIdx ? hoverIdx : currentIdx;
  const readoutCandle = candles[readoutIdx];

  // Switch scenario cleanly
  const selectScenario = (id: string) => {
    const target = SCENARIOS.find((s) => s.id === id);
    if (!target) return;
    setIsPlaying(false);
    setActivePosition(null);
    setLatestEvaluation(workspace.completedTests[id] ?? null);
    setActiveScenarioId(id);
    setActiveTab(target.category);
    setVisibleCount(target.initialVisibleCount);
    setStopLossInput('');
    setTakeProfitInput('');
    setShowHint(false);
    setHoverIdx(null);
  };

  const closeActivePositionAt = useCallback(
    (exitPrice: number, exitIdx: number, reason: ExitReason) => {
      if (!activePosition) return;
      const diff =
        activePosition.side === 'LONG'
          ? exitPrice - activePosition.entryPrice
          : activePosition.entryPrice - exitPrice;
      const pnl = Number((diff * activePosition.units).toFixed(2));
      const notional = activePosition.entryPrice * activePosition.units;
      const pnlPct = notional > 0 ? Number(((pnl / notional) * 100).toFixed(2)) : 0;

      const closed: ClosedTrade = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        scenarioId: activeScenarioId,
        symbol,
        side: activePosition.side,
        entryPrice: activePosition.entryPrice,
        exitPrice,
        entryIndex: activePosition.entryIndex,
        exitIndex: exitIdx,
        entryLabel: activePosition.entryLabel,
        exitLabel: candles[exitIdx]?.label ?? currentCandle.label,
        units: activePosition.units,
        stopLoss: activePosition.stopLoss,
        takeProfit: activePosition.takeProfit,
        pnl,
        pnlPct,
        reason,
      };

      setWorkspace((prev) => ({
        ...prev,
        balance: Number((prev.balance + pnl).toFixed(2)),
        closedTrades: [closed, ...prev.closedTrades],
      }));
      setActivePosition(null);
    },
    [activePosition, activeScenarioId, symbol, candles, currentCandle]
  );

  // Advance simulation by N candles, checking SL/TP triggers candle-by-candle
  const stepForward = useCallback(
    (steps: number) => {
      let nextCount = visibleCount;
      let pos = activePosition;

      for (let s = 0; s < steps; s++) {
        if (nextCount >= candles.length) {
          setIsPlaying(false);
          break;
        }
        const nextCandleIdx = nextCount;
        const c = candles[nextCandleIdx];
        nextCount += 1;

        if (pos) {
          if (pos.side === 'LONG') {
            if (pos.stopLoss !== null && c.low <= pos.stopLoss) {
              closeActivePositionAt(pos.stopLoss, nextCandleIdx, 'STOP_LOSS');
              pos = null;
            } else if (pos.takeProfit !== null && c.high >= pos.takeProfit) {
              closeActivePositionAt(pos.takeProfit, nextCandleIdx, 'TAKE_PROFIT');
              pos = null;
            }
          } else {
            if (pos.stopLoss !== null && c.high >= pos.stopLoss) {
              closeActivePositionAt(pos.stopLoss, nextCandleIdx, 'STOP_LOSS');
              pos = null;
            } else if (pos.takeProfit !== null && c.low <= pos.takeProfit) {
              closeActivePositionAt(pos.takeProfit, nextCandleIdx, 'TAKE_PROFIT');
              pos = null;
            }
          }
        }
      }

      setVisibleCount(nextCount);
      if (nextCount >= candles.length) {
        setIsPlaying(false);
      }
    },
    [visibleCount, candles, activePosition, closeActivePositionAt]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      stepForward(1);
    }, playSpeedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, playSpeedMs, stepForward]);

  const handleResetScenario = () => {
    setIsPlaying(false);
    setActivePosition(null);
    setVisibleCount(isCustomActive ? Math.min(45, candles.length) : activeScenario.initialVisibleCount);
    setStopLossInput('');
    setTakeProfitInput('');
    setHoverIdx(null);
  };

  // Paper Order calculations
  const parsedSL = stopLossInput.trim() ? Number(stopLossInput) : null;
  const parsedTP = takeProfitInput.trim() ? Number(takeProfitInput) : null;
  const effectiveUnits = useMemo(() => {
    if (!currentCandle || currentCandle.close <= 0) return 0;
    const capitalToUse = Math.max(0, workspace.balance * (allocationPct / 100));
    const rawUnits = capitalToUse / currentCandle.close;
    return currentCandle.close >= 100 ? Number(rawUnits.toFixed(4)) : Number(rawUnits.toFixed(2));
  }, [workspace.balance, allocationPct, currentCandle]);

  const applyPresetSlTp = (sideBias: PositionSide) => {
    const px = currentCandle.close;
    const slDist = px * 0.02;
    const tpDist = px * 0.04;
    if (sideBias === 'LONG') {
      setStopLossInput((px - slDist).toFixed(decimals));
      setTakeProfitInput((px + tpDist).toFixed(decimals));
    } else {
      setStopLossInput((px + slDist).toFixed(decimals));
      setTakeProfitInput((px - tpDist).toFixed(decimals));
    }
  };

  const previewRiskReward = useMemo(() => {
    if (parsedSL === null || parsedTP === null || !Number.isFinite(parsedSL) || !Number.isFinite(parsedTP)) {
      return null;
    }
    const px = currentCandle.close;
    const risk = Math.abs(px - parsedSL);
    const reward = Math.abs(parsedTP - px);
    if (risk <= 0) return null;
    return Number((reward / risk).toFixed(2));
  }, [parsedSL, parsedTP, currentCandle]);

  const openOrder = (side: PositionSide) => {
    if (activePosition || effectiveUnits <= 0) return;
    const px = currentCandle.close;

    let validSL: number | null =
      parsedSL !== null && Number.isFinite(parsedSL) && parsedSL > 0 ? parsedSL : null;
    let validTP: number | null =
      parsedTP !== null && Number.isFinite(parsedTP) && parsedTP > 0 ? parsedTP : null;

    if (side === 'LONG') {
      if (validSL !== null && validSL >= px) validSL = null;
      if (validTP !== null && validTP <= px) validTP = null;
    } else {
      if (validSL !== null && validSL <= px) validSL = null;
      if (validTP !== null && validTP >= px) validTP = null;
    }

    setActivePosition({
      id: `${Date.now()}`,
      side,
      entryPrice: px,
      entryIndex: currentIdx,
      entryLabel: currentCandle.label,
      units: effectiveUnits,
      stopLoss: validSL,
      takeProfit: validTP,
    });
  };

  // Performance metrics (tabular-nums)
  const floatingPnl = useMemo(() => {
    if (!activePosition) return 0;
    const diff =
      activePosition.side === 'LONG'
        ? currentCandle.close - activePosition.entryPrice
        : activePosition.entryPrice - currentCandle.close;
    return Number((diff * activePosition.units).toFixed(2));
  }, [activePosition, currentCandle]);

  const equity = Number((workspace.balance + floatingPnl).toFixed(2));
  const realizedPnl = Number((workspace.balance - workspace.initialBalance).toFixed(2));

  const performanceStats = useMemo(() => {
    const total = workspace.closedTrades.length;
    const wins = workspace.closedTrades.filter((tr) => tr.pnl > 0).length;
    const winRate = total > 0 ? (wins / total) * 100 : 0;

    // Chronological equity curve for max drawdown
    const chronological = [...workspace.closedTrades].reverse();
    let peak = workspace.initialBalance;
    let running = workspace.initialBalance;
    let maxDd = 0;
    for (const tr of chronological) {
      running += tr.pnl;
      if (running > peak) peak = running;
      const dd = peak > 0 ? ((peak - running) / peak) * 100 : 0;
      if (dd > maxDd) maxDd = dd;
    }

    return {
      total,
      winRate: Number(winRate.toFixed(1)),
      maxDrawdown: Number(maxDd.toFixed(1)),
    };
  }, [workspace.closedTrades, workspace.initialBalance]);

  // Evaluate practical guided test
  const evaluateCurrentTest = () => {
    const scenarioTrades = workspace.closedTrades.filter((tr) => tr.scenarioId === activeScenarioId);
    const hasTrade = scenarioTrades.length >= (activeScenario.criteria.minTrades ?? 1);
    const aligned = scenarioTrades.some((tr) => tr.side === activeScenario.criteria.preferredSide);
    const usedSl = scenarioTrades.some((tr) => tr.stopLoss !== null);
    const metRr = scenarioTrades.some((tr) => {
      if (tr.stopLoss === null || tr.takeProfit === null) return false;
      const risk = Math.abs(tr.entryPrice - tr.stopLoss);
      const reward = Math.abs(tr.takeProfit - tr.entryPrice);
      return risk > 0 && reward / risk >= activeScenario.criteria.minRiskReward;
    });
    const scenarioPnl = scenarioTrades.reduce((acc, tr) => acc + tr.pnl, 0);
    const goodOutcome = hasTrade && (scenarioPnl >= 0 || scenarioTrades.every((tr) => tr.stopLoss !== null));

    const checks = [
      { key: 'checkTradeExecuted', passed: hasTrade },
      { key: 'checkPreferredDirection', passed: aligned },
      { key: 'checkStopLossUsed', passed: usedSl },
      { key: 'checkRiskReward', passed: metRr },
      { key: 'checkPositiveOutcome', passed: goodOutcome },
    ];

    const passedCount = checks.filter((c) => c.passed).length;
    const evaluation: TestEvaluation = {
      scenarioId: activeScenarioId,
      passed: passedCount >= 4 && hasTrade && usedSl,
      score: Math.round((passedCount / checks.length) * 100),
      checks,
      totalPnl: Number(scenarioPnl.toFixed(2)),
      completedAt: Date.now(),
    };

    setLatestEvaluation(evaluation);
    if (evaluation.passed) {
      setWorkspace((prev) => ({
        ...prev,
        completedTests: {
          ...prev.completedTests,
          [activeScenarioId]: evaluation,
        },
      }));
    }
  };

  // Share Challenge via URL #c=... and WhatsApp
  const getCurrentShareUrl = () => {
    const payload: ChallengePayload = {
      v: 1,
      sid: activeScenarioId,
      sym: symbol,
      tf: timeframe,
      idx: visibleCount,
      bal: equity,
      pnl: realizedPnl,
      wr: performanceStats.winRate,
      dd: performanceStats.maxDrawdown,
      note: workspace.notes.trim().slice(0, 120) || undefined,
    };
    return buildChallengeShareUrl(payload, isCustomActive ? candles : undefined);
  };

  const handleCopyChallenge = async () => {
    const url = getCurrentShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      window.location.hash = url.split('#')[1] ?? '';
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    }
  };

  const handleShareWhatsApp = () => {
    const url = getCurrentShareUrl();
    const waUrl = buildWhatsAppChallengeUrl(
      `${t.sharePromptText} (${symbol} · ${timeframe} · PnL ${realizedPnl >= 0 ? '+' : ''}$${realizedPnl.toFixed(2)})`,
      url
    );
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  // JSON Backup Export / Import
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tradecue-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? '')) as Partial<StoredWorkspaceState>;
        if (parsed && parsed.version === 1 && typeof parsed.balance === 'number') {
          setWorkspace({
            version: 1,
            balance: parsed.balance,
            initialBalance: parsed.initialBalance ?? DEFAULT_INITIAL_BALANCE,
            closedTrades: Array.isArray(parsed.closedTrades) ? parsed.closedTrades : [],
            completedTests: parsed.completedTests ?? {},
            notes: typeof parsed.notes === 'string' ? parsed.notes : '',
            customDataset: parsed.customDataset ?? null,
          });
          setDataNotice('JSON backup restored locally.');
        }
      } catch {
        setDataNotice('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem('tradecue_lang', nextLang);
    } catch {
      // Ignore storage restrictions
    }
  };

  const testsList = SCENARIOS.filter((s) => s.category === 'test');
  const examplesList = SCENARIOS.filter((s) => s.category === 'example');

  const formatSignedDollar = (val: number) => `${val >= 0 ? '+' : '-'}$${Math.abs(val).toFixed(2)}`;

  const getScenarioText = (key: string): string => {
    return (t as unknown as Record<string, string>)[key] ?? key;
  };

  const getDifficultyLabel = (diff: string) => {
    if (diff === 'beginner') return t.diffBeginner;
    if (diff === 'intermediate') return t.diffIntermediate;
    return t.diffAdvanced;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8, single row */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 print:hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark + Direct Catalog Return Link (visible on mobile & desktop) */}
          <div className="flex items-center gap-3 shrink-0 min-w-0">
            <a
              href={CATALOG_ORIGIN}
              className="text-xs font-medium text-slate-600 hover:text-[#1E40AF] hover:underline whitespace-nowrap shrink-0"
            >
              {t.backToCatalog}
            </a>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">|</span>
            <a
              href="#trainer"
              className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hidden sm:inline"
            >
              TradeCue
            </a>
          </div>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#trainer" className="hover:text-[#1E40AF] hover:underline whitespace-nowrap shrink-0">
              {t.navTrainer}
            </a>
            <a
              href="#trainer"
              onClick={() => setActiveTab('test')}
              className="hover:text-[#1E40AF] hover:underline whitespace-nowrap shrink-0"
            >
              {t.navTests}
            </a>
            <a href="#journal" className="hover:text-[#1E40AF] hover:underline whitespace-nowrap shrink-0">
              {t.navJournal}
            </a>
            <a href="#guide" className="hover:text-[#1E40AF] hover:underline whitespace-nowrap shrink-0">
              {t.navGuide}
            </a>
            <a href="#faq" className="hover:text-[#1E40AF] hover:underline whitespace-nowrap shrink-0">
              {t.navFaq}
            </a>
          </nav>

          {/* Zone 3: Language selector & Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="lang-select" className="sr-only">
              Language
            </label>
            <select
              id="lang-select"
              value={lang}
              onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-[#1E40AF] focus:outline-none whitespace-nowrap shrink-0"
            >
              {SUPPORTED_LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label} · {item.nativeName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleCopyChallenge}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? t.copiedSuccess : t.copyChallengeLink}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {/* Hero Intro */}
        <section id="trainer" className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                {t.heroTitle}
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">{t.heroSubtitle}</p>
            </div>
            <div className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
              <span>{t.paperNotice}</span>
            </div>
          </div>

          {/* Shared Challenge Banner (#c=...) */}
          {receivedChallenge && (
            <div className="mt-4 bg-white border border-[#D97706]/50 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-slate-900">
                  {t.challengeReceivedTitle}: {receivedChallenge.sym} · {receivedChallenge.tf}
                </div>
                <div className="text-xs text-slate-600 tabular-nums-mono">
                  {t.challengeReceivedMeta}: {formatSignedDollar(receivedChallenge.pnl)} · {t.winRate}:{' '}
                  {receivedChallenge.wr}% · {t.maxDrawdown}: {receivedChallenge.dd}%
                  {receivedChallenge.note ? ` · "${receivedChallenge.note}"` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceivedChallenge(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg border border-[#E2E8F0] whitespace-nowrap shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.dismiss}</span>
              </button>
            </div>
          )}
        </section>

        {/* Scenario / Guided Test / Data Import Toolbar */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 mb-6 no-print">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-1 p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab('test')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'test' ? 'bg-[#1E40AF] text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.tabTests}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('example')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'example' ? 'bg-[#1E40AF] text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.tabExamples}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('custom')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'custom' ? 'bg-[#1E40AF] text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.tabCustomData}
              </button>
            </div>

            {dataNotice && <span className="text-xs font-medium text-[#059669]">{dataNotice}</span>}
          </div>

          {activeTab === 'test' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3">
              {testsList.map((sc) => {
                const isSelected = activeScenarioId === sc.id;
                const isDone = Boolean(workspace.completedTests[sc.id]?.passed);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => selectScenario(sc.id)}
                    className={`text-start p-3.5 rounded-lg border transition-colors ${
                      isSelected
                        ? 'border-[#1E40AF] bg-[#1E40AF]/5'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        {sc.symbol} · {sc.timeframe} · {getDifficultyLabel(sc.difficulty)}
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">
                      {getScenarioText(sc.titleKey)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'example' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3">
              {examplesList.map((sc) => {
                const isSelected = activeScenarioId === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => selectScenario(sc.id)}
                    className={`text-start p-3.5 rounded-lg border transition-colors ${
                      isSelected
                        ? 'border-[#1E40AF] bg-[#1E40AF]/5'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white'
                    }`}
                  >
                    <div className="text-xs text-slate-500">
                      {sc.symbol} · {sc.timeframe} · {getDifficultyLabel(sc.difficulty)}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">
                      {getScenarioText(sc.titleKey)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'custom' && (
            <DataImportPanel
              t={t}
              onDatasetLoaded={(dataset) => {
                setIsPlaying(false);
                setActivePosition(null);
                setWorkspace((prev) => ({
                  ...prev,
                  customDataset: {
                    symbol: dataset.symbol,
                    timeframe: dataset.timeframe,
                    decimals: dataset.decimals,
                    candles: dataset.candles,
                  },
                }));
                setActiveScenarioId('custom_dataset');
                setVisibleCount(Math.min(50, dataset.candles.length));
                setDataNotice(dataset.notice);
                setStopLossInput('');
                setTakeProfitInput('');
              }}
            />
          )}
        </section>

        {/* Main Analytical Workspace: Chart Stage (Left) + Control & Simulation Deck (Right) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Chart & Indicator Stage */}
          <div className="xl:col-span-8 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden print-card">
            {/* Scenario Objective & Hint Bar */}
            {!isCustomActive && (
              <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#1E40AF]">{t.goalLabel}</div>
                  <p className="text-xs sm:text-sm text-slate-700">{getScenarioText(activeScenario.goalKey)}</p>
                  {showHint && (
                    <p className="text-xs text-[#D97706] font-medium pt-1">
                      {getScenarioText(activeScenario.hintKey)}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-[#E2E8F0] hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  {showHint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showHint ? t.hintHide : t.hintShow}</span>
                </button>
              </div>
            )}

            {/* Live OHLCV + Synchronized Indicator Readout Bar */}
            <div className="px-4 py-2.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-slate-900">
                  {symbol} · {timeframe}
                </span>
                <span className="text-slate-400">|</span>
                <span className="tabular-nums-mono text-slate-600">{readoutCandle?.label}</span>
                <div className="flex flex-wrap items-center gap-2.5 tabular-nums-mono">
                  <span>
                    <span className="text-slate-400">{t.openLabel}:</span>{' '}
                    <span className="text-slate-900">{readoutCandle?.open.toFixed(decimals)}</span>
                  </span>
                  <span>
                    <span className="text-slate-400">{t.highLabel}:</span>{' '}
                    <span className="text-slate-900">{readoutCandle?.high.toFixed(decimals)}</span>
                  </span>
                  <span>
                    <span className="text-slate-400">{t.lowLabel}:</span>{' '}
                    <span className="text-slate-900">{readoutCandle?.low.toFixed(decimals)}</span>
                  </span>
                  <span>
                    <span className="text-slate-400">{t.closeLabel}:</span>{' '}
                    <span
                      className={`font-semibold ${
                        readoutCandle && readoutCandle.close >= readoutCandle.open
                          ? 'text-[#059669]'
                          : 'text-[#DC2626]'
                      }`}
                    >
                      {readoutCandle?.close.toFixed(decimals)}
                    </span>
                  </span>
                  <span>
                    <span className="text-slate-400">{t.volumeLabel}:</span>{' '}
                    <span className="text-slate-700">{readoutCandle?.volume.toLocaleString()}</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 tabular-nums-mono text-[11px]">
                {indicators.sma20[readoutIdx] !== null && (
                  <span className="text-[#1E40AF]">
                    SMA20: {(indicators.sma20[readoutIdx] as number).toFixed(decimals)}
                  </span>
                )}
                {indicators.ema12[readoutIdx] !== null && (
                  <span className="text-[#059669]">
                    EMA12: {(indicators.ema12[readoutIdx] as number).toFixed(decimals)}
                  </span>
                )}
                {indicators.rsi14[readoutIdx] !== null && (
                  <span className="text-slate-800">
                    RSI(14): {(indicators.rsi14[readoutIdx] as number).toFixed(1)}
                  </span>
                )}
                {indicators.macdLine[readoutIdx] !== null && (
                  <span className="text-[#D97706]">
                    MACD: {(indicators.macdLine[readoutIdx] as number).toFixed(decimals === 4 ? 4 : 2)}
                  </span>
                )}
              </div>
            </div>

            {/* Playback & Indicator Toggle Controls */}
            <div className="px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  disabled={visibleCount >= candles.length}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? t.pause : t.play}</span>
                </button>

                <button
                  type="button"
                  onClick={() => stepForward(1)}
                  disabled={visibleCount >= candles.length}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-[#E2E8F0] hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>{t.nextCandle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => stepForward(5)}
                  disabled={visibleCount >= candles.length}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-[#E2E8F0] hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>{t.next5Candles}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetScenario}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-[#E2E8F0] hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.reset}</span>
                </button>

                <span className="text-xs text-slate-600 tabular-nums-mono px-1 whitespace-nowrap shrink-0">
                  {t.candleCounter} {visibleCount}/{candles.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">{t.speedLabel}:</span>
                  <select
                    value={playSpeedMs}
                    onChange={(e) => setPlaySpeedMs(Number(e.target.value))}
                    className="rounded border border-[#E2E8F0] bg-white px-2 py-1 text-xs tabular-nums-mono"
                  >
                    <option value={1000}>1x</option>
                    <option value={500}>2x</option>
                    <option value={220}>4x</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">{t.windowLabel}:</span>
                  <select
                    value={windowSize}
                    onChange={(e) => setWindowSize(Number(e.target.value))}
                    className="rounded border border-[#E2E8F0] bg-white px-2 py-1 text-xs tabular-nums-mono"
                  >
                    <option value={50}>50</option>
                    <option value={70}>70</option>
                    <option value={105}>105</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Overlay & Panel Checkboxes */}
            <div className="px-4 py-2 border-b border-[#E2E8F0] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs no-print">
              <span className="text-slate-500 font-medium">{t.overlaysLabel}:</span>
              {(
                [
                  ['sma20', 'SMA 20', '#1E40AF'],
                  ['sma50', 'SMA 50', '#475569'],
                  ['ema12', 'EMA 12', '#059669'],
                  ['ema26', 'EMA 26', '#D97706'],
                ] as const
              ).map(([key, label, dotColor]) => (
                <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={overlays[key]}
                    onChange={(e) => setOverlays((o) => ({ ...o, [key]: e.target.checked }))}
                    className="accent-[#1E40AF] rounded"
                  />
                  <span className="w-2.5 h-0.5 inline-block" style={{ backgroundColor: dotColor }} />
                  <span>{label}</span>
                </label>
              ))}

              <span className="text-slate-300">|</span>
              <span className="text-slate-500 font-medium">{t.panesLabel}:</span>
              {(
                [
                  ['volume', 'Volume'],
                  ['rsi', 'RSI (14)'],
                  ['macd', 'MACD'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={overlays[key]}
                    onChange={(e) => setOverlays((o) => ({ ...o, [key]: e.target.checked }))}
                    className="accent-[#1E40AF] rounded"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            {/* Real Synchronized Canvas Charts */}
            <TradingChartCanvas
              candles={candles}
              indicators={indicators}
              visibleCount={visibleCount}
              windowSize={windowSize}
              decimals={decimals}
              overlays={overlays}
              activePosition={activePosition}
              closedTrades={workspace.closedTrades}
              activeScenarioId={activeScenarioId}
              onHoverIndexChange={setHoverIdx}
            />

            {visibleCount >= candles.length && (
              <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] text-xs font-medium text-[#D97706]">
                {t.endOfSeriesReached}
              </div>
            )}
          </div>

          {/* Right Control Deck: Performance Scoreboard, Order Ticket, Test Evaluation & Challenge Sharing */}
          <div className="xl:col-span-4 space-y-5">
            {/* Scoreboard (tabular-nums) */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 print-card">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-x-4 gap-y-4">
                <div>
                  <div className="text-xs text-slate-500">{t.virtualEquity}</div>
                  <div className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums-mono">
                    ${equity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t.realizedPnl}</div>
                  <div
                    className={`mt-0.5 text-lg font-bold tabular-nums-mono ${
                      realizedPnl >= 0 ? 'text-[#059669]' : 'text-[#DC2626]'
                    }`}
                  >
                    {formatSignedDollar(realizedPnl)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t.floatingPnl}</div>
                  <div
                    className={`mt-0.5 text-base font-semibold tabular-nums-mono ${
                      floatingPnl > 0
                        ? 'text-[#059669]'
                        : floatingPnl < 0
                          ? 'text-[#DC2626]'
                          : 'text-slate-700'
                    }`}
                  >
                    {formatSignedDollar(floatingPnl)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t.winRate}</div>
                  <div className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums-mono">
                    {performanceStats.winRate.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t.maxDrawdown}</div>
                  <div className="mt-0.5 text-base font-semibold text-[#D97706] tabular-nums-mono">
                    {performanceStats.maxDrawdown.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t.tradesCount}</div>
                  <div className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums-mono">
                    {performanceStats.total}
                  </div>
                </div>
              </div>
            </div>

            {/* Paper Order Ticket */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 no-print">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">{t.ticketTitle}</h2>
                <span className="text-xs font-medium text-slate-500 tabular-nums-mono">
                  {currentCandle.close.toFixed(decimals)}
                </span>
              </div>

              {activePosition ? (
                <div className="space-y-3 pt-1">
                  <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-2 text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span className={activePosition.side === 'LONG' ? 'text-[#059669]' : 'text-[#DC2626]'}>
                        {t.activePosition} · {activePosition.side}
                      </span>
                      <span
                        className={`tabular-nums-mono ${
                          floatingPnl >= 0 ? 'text-[#059669]' : 'text-[#DC2626]'
                        }`}
                      >
                        {formatSignedDollar(floatingPnl)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 tabular-nums-mono text-slate-600">
                      <span>
                        {t.entryPriceLabel}: {activePosition.entryPrice.toFixed(decimals)}
                      </span>
                      <span>
                        {t.unitsLabel}: {activePosition.units}
                      </span>
                      <span>
                        SL: {activePosition.stopLoss !== null ? activePosition.stopLoss.toFixed(decimals) : '—'}
                      </span>
                      <span>
                        TP: {activePosition.takeProfit !== null ? activePosition.takeProfit.toFixed(decimals) : '—'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => closeActivePositionAt(currentCandle.close, currentIdx, 'MANUAL')}
                    className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {t.closePosition} ({currentCandle.close.toFixed(decimals)})
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-600 font-medium">{t.allocationLabel}</span>
                      <span className="tabular-nums-mono text-slate-700">
                        {allocationPct}% · {effectiveUnits} {t.unitsLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[10, 25, 50, 100].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setAllocationPct(pct)}
                          className={`py-1.5 text-xs font-medium rounded-md border tabular-nums-mono transition-colors ${
                            allocationPct === pct
                              ? 'border-[#1E40AF] bg-[#1E40AF]/10 text-[#1E40AF]'
                              : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-white'
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">{t.stopLossLabel}</label>
                      <input
                        type="number"
                        step="any"
                        value={stopLossInput}
                        onChange={(e) => setStopLossInput(e.target.value)}
                        placeholder={(currentCandle.close * 0.98).toFixed(decimals)}
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-xs tabular-nums-mono focus:border-[#1E40AF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">{t.takeProfitLabel}</label>
                      <input
                        type="number"
                        step="any"
                        value={takeProfitInput}
                        onChange={(e) => setTakeProfitInput(e.target.value)}
                        placeholder={(currentCandle.close * 1.04).toFixed(decimals)}
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-xs tabular-nums-mono focus:border-[#1E40AF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        applyPresetSlTp(!isCustomActive ? activeScenario.criteria.preferredSide : 'LONG')
                      }
                      className="text-[#1E40AF] font-medium hover:underline"
                    >
                      {t.presetSlTp}
                    </button>
                    <span className="text-slate-600 tabular-nums-mono">
                      {t.riskRewardLabel}: {previewRiskReward !== null ? `1 : ${previewRiskReward}` : '—'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => openOrder('LONG')}
                      className="py-2.5 px-3 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap"
                    >
                      {t.buyLong}
                    </button>
                    <button
                      type="button"
                      onClick={() => openOrder('SHORT')}
                      className="py-2.5 px-3 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg transition-colors whitespace-nowrap"
                    >
                      {t.sellShort}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Practical Test Evaluation Card */}
            {!isCustomActive && (
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3 print-card">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={evaluateCurrentTest}
                    className="w-full py-2 px-4 text-xs font-semibold text-[#1E40AF] bg-[#1E40AF]/10 hover:bg-[#1E40AF]/15 border border-[#1E40AF]/25 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {t.evaluateTest}
                  </button>
                </div>

                {latestEvaluation && latestEvaluation.scenarioId === activeScenarioId && (
                  <div className="pt-2 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span className={latestEvaluation.passed ? 'text-[#059669]' : 'text-[#D97706]'}>
                        {latestEvaluation.passed ? t.testPassed : t.testNeedsReview}
                      </span>
                      <span className="tabular-nums-mono text-slate-700">{latestEvaluation.score}%</span>
                    </div>
                    <ul className="space-y-1.5 text-slate-600">
                      {latestEvaluation.checks.map((chk) => (
                        <li key={chk.key} className="flex items-center justify-between gap-2">
                          <span>{getScenarioText(chk.key)}</span>
                          <span
                            className={`font-semibold tabular-nums-mono ${
                              chk.passed ? 'text-[#059669]' : 'text-slate-400'
                            }`}
                          >
                            {chk.passed ? 'OK' : '—'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Share Challenge via Link or WhatsApp (Backendless #c=...) */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2.5 no-print">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap"
                >
                  {t.shareWhatsApp}
                </button>
                <button
                  type="button"
                  onClick={handleCopyChallenge}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold text-slate-800 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedLink ? t.copiedSuccess : t.copyChallengeLink}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Simulated Journal, Local Notes, JSON Export/Import & @media print */}
        <section id="journal" className="mt-8 bg-white border border-[#E2E8F0] rounded-xl p-6 print-card">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
            <h2 className="text-lg font-semibold text-slate-900">{t.journalTitle}</h2>
            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-lg whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.exportJson}</span>
              </button>

              <input
                ref={jsonImportRef}
                type="file"
                accept=".json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => jsonImportRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-lg whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{t.importJson}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{t.printJournal}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActivePosition(null);
                  setLatestEvaluation(null);
                  setWorkspace((prev) => ({
                    ...prev,
                    balance: DEFAULT_INITIAL_BALANCE,
                    closedTrades: [],
                    completedTests: {},
                  }));
                }}
                className="px-3 py-1.5 text-xs font-medium text-[#DC2626] bg-[#F8FAFC] hover:bg-red-50 border border-[#E2E8F0] rounded-lg whitespace-nowrap shrink-0"
              >
                {t.resetAccount}
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Trade History Table */}
            <div className="lg:col-span-2 overflow-x-auto">
              {workspace.closedTrades.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">{t.noTradesYet}</p>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-slate-500">
                      <th className="py-2 text-start font-medium">{t.colSymbol}</th>
                      <th className="py-2 text-start font-medium">{t.colSide}</th>
                      <th className="py-2 text-end font-medium">{t.colEntry}</th>
                      <th className="py-2 text-end font-medium">{t.colExit}</th>
                      <th className="py-2 text-end font-medium">{t.colUnits}</th>
                      <th className="py-2 text-end font-medium">{t.colPnl}</th>
                      <th className="py-2 text-end font-medium">{t.colReason}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {workspace.closedTrades.slice(0, 25).map((tr) => (
                      <tr key={tr.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 font-medium text-slate-900">{tr.symbol}</td>
                        <td
                          className={`py-2.5 font-semibold ${
                            tr.side === 'LONG' ? 'text-[#059669]' : 'text-[#DC2626]'
                          }`}
                        >
                          {tr.side}
                        </td>
                        <td className="py-2.5 text-end tabular-nums-mono text-slate-700">
                          {tr.entryPrice.toFixed(tr.entryPrice < 10 ? 4 : 2)}
                        </td>
                        <td className="py-2.5 text-end tabular-nums-mono text-slate-700">
                          {tr.exitPrice.toFixed(tr.exitPrice < 10 ? 4 : 2)}
                        </td>
                        <td className="py-2.5 text-end tabular-nums-mono text-slate-700">{tr.units}</td>
                        <td
                          className={`py-2.5 text-end font-semibold tabular-nums-mono ${
                            tr.pnl >= 0 ? 'text-[#059669]' : 'text-[#DC2626]'
                          }`}
                        >
                          {formatSignedDollar(tr.pnl)}
                        </td>
                        <td className="py-2.5 text-end text-slate-600">
                          {tr.reason === 'STOP_LOSS'
                            ? t.reasonStopLoss
                            : tr.reason === 'TAKE_PROFIT'
                              ? t.reasonTakeProfit
                              : tr.reason === 'SCENARIO_END'
                                ? t.reasonEnd
                                : t.reasonManual}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Notes saved locally */}
            <div className="space-y-2">
              <label htmlFor="analysis-notes" className="block text-xs font-semibold text-slate-700">
                {t.notesLabel}
              </label>
              <textarea
                id="analysis-notes"
                rows={6}
                value={workspace.notes}
                onChange={(e) => setWorkspace((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder={t.notesPlaceholder}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-slate-900 focus:border-[#1E40AF] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Full Editorial Manual, Reference Tables, Practical Guides, FAQ, Related Tools & Legal Footer */}
        <EditorialSeoSection lang={lang} t={t} />
      </main>

      <ConditionalPrivacyNotice />
    </div>
  );
}
