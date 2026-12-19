import { LanguageCode } from '../types/trading';

export interface RelatedToolItem {
  id: string;
  name: string;
  description: string;
  url: string;
  linkLabel: string;
}

export interface CandlestickRow {
  pattern: string;
  structure: string;
  volumeCue: string;
  interpretation: string;
  invalidations: string;
}

export interface IndicatorGuideRow {
  name: string;
  params: string;
  formulaSummary: string;
  bestRegime: string;
  commonPitfall: string;
}

export interface DrawdownRow {
  lossPct: string;
  gainNeededPct: string;
  lessons: string;
}

export interface WorkedExample {
  title: string;
  context: string;
  setup: string;
  riskPlan: string;
  takeaway: string;
}

export interface EditorialManualBundle {
  manualEyebrow: string;
  manualTitle: string;
  manualLead: string;
  whatItSolvesTitle: string;
  whatItSolvesParas: string[];
  stepsTitle: string;
  steps: { num: string; title: string; body: string }[];
  candlesTitle: string;
  candlesIntro: string;
  candlesCols: {
    pattern: string;
    structure: string;
    volume: string;
    interpretation: string;
    invalidation: string;
  };
  candleRows: CandlestickRow[];
  indicatorsTitle: string;
  indicatorsIntro: string;
  indicatorCols: {
    indicator: string;
    params: string;
    mechanics: string;
    regime: string;
    pitfall: string;
  };
  indicatorRows: IndicatorGuideRow[];
  examplesTitle: string;
  workedExamples: WorkedExample[];
  riskTitle: string;
  riskIntro: string;
  drawdownCols: {
    loss: string;
    recovery: string;
    note: string;
  };
  drawdownRows: DrawdownRow[];
  checklistTitle: string;
  checklistItems: string[];
  mistakesTitle: string;
  mistakes: { title: string; body: string }[];
  relatedTitle: string;
  relatedSubtitle: string;
  relatedTools: RelatedToolItem[];
  aboutTitle: string;
  aboutParas: string[];
  legalLinks: {
    catalog: string;
    privacy: string;
    cookies: string;
    legalNotice: string;
    contact: string;
  };
  cookiesModalTitle: string;
  cookiesModalParas: string[];
  cookiesTable: { key: string; purpose: string; retention: string }[];
  legalModalTitle: string;
  legalModalParas: string[];
  closeLabel: string;
}

const EN_MANUAL: EditorialManualBundle = {
  manualEyebrow: 'Complete Field Manual & Reference',
  manualTitle: 'TradeCue Manual: Reading Charts, Technical Indicators & Risk Discipline',
  manualLead:
    'This reference handbook accompanies the interactive TradeCue simulator. Every chart series, moving average, momentum oscillator, and risk rule runs deterministically inside your browser with zero real money, zero external broker execution, and zero third-party advertising.',
  whatItSolvesTitle: 'What Problem This Simulator Solves',
  whatItSolvesParas: [
    'Most beginners learn chart patterns from static textbook screenshots where the future outcome is already visible. That creates hindsight bias: a breakout or reversal looks obvious only after the right side of the chart is printed. TradeCue removes that shortcut by revealing OHLC bars one candle at a time so you must commit to a directional hypothesis, a protective Stop Loss, and a realistic Take Profit before seeing the next session.',
    'Because every position uses virtual equity, you can test trend-continuation pullbacks, mean-reversion bounces, range patience, and breakdown risk control across repeatable scenarios without emotional or financial exposure. The simulator doubles as a practical review bench where you can import your own CSV or JSON market history, annotate trade reasoning, print a clean audit sheet, and share exact setups through URL fragments (#c=...).',
  ],
  stepsTitle: 'Step-by-Step Operating Manual',
  steps: [
    {
      num: '01',
      title: 'Choose a Scenario, Guided Test, or Custom Series',
      body: 'Start in Guided Tests for structured evaluation criteria (directional bias, mandatory Stop Loss, and minimum Risk-to-Reward ratio). Switch to Practical Examples to study classic chart regimes, or open Import / Market Feed to upload your own CSV/JSON OHLCV file.',
    },
    {
      num: '02',
      title: 'Configure Clean Visual Overlays',
      body: 'Keep chart clutter low. Pair SMA(20) and SMA(50) to establish structural trend direction, toggle EMA(12) and EMA(26) when inspecting crossover speed, and keep Volume, RSI(14), and MACD(12,26,9) visible below the main candlestick canvas.',
    },
    {
      num: '03',
      title: 'Inspect the Active Candle Without Lookahead Bias',
      body: 'Move the crosshair across historical bars to compare Open, High, Low, Close, and Volume readings. Check whether recent swings print higher highs and higher lows (uptrend), lower highs and lower lows (downtrend), or flat horizontal boundaries (range).',
    },
    {
      num: '04',
      title: 'Define Invalidation First (Stop Loss & Take Profit)',
      body: 'Before opening a simulated Long or Short, enter your Stop Loss where your setup thesis is clearly invalidated and your Take Profit near opposing structure. Use the Auto 1:2 SL/TP preset as a baseline reference, then adjust manually to fit candle wicks.',
    },
    {
      num: '05',
      title: 'Advance Candle by Candle and Respect Automated Exits',
      body: 'Use Next Candle, +5 Candles, or Play/Pause. On each new bar, the simulator checks whether the candle low or high touched your Stop Loss or Take Profit level and closes the virtual position deterministically.',
    },
    {
      num: '06',
      title: 'Evaluate, Journal, Print & Share',
      body: 'Run Evaluate Practical Test to score your execution discipline against objective rules. Log observations in your local notes, export a JSON backup, print a clean report without toolbars, or send the exact scenario state using the #c= challenge link.',
    },
  ],
  candlesTitle: 'Candlestick Anatomy & Volume Confirmation Guide',
  candlesIntro:
    'A single candlestick compresses buyer-seller pressure into four prices. Read individual candles only in the context of surrounding support, resistance, trend slope, and relative trading volume.',
  candlesCols: {
    pattern: 'Formation',
    structure: 'Price Structure',
    volume: 'Volume Cue',
    interpretation: 'Practical Reading',
    invalidation: 'Invalidation Level',
  },
  candleRows: [
    {
      pattern: 'Rejection Hammer',
      structure: 'Small real body near the top; lower wick at least 2× body length.',
      volumeCue: 'Above-average volume reinforces absorption near support.',
      interpretation: 'Sellers pushed price lower intrabar, then buyers reclaimed control before the close.',
      invalidations: 'Close below the tip of the lower wick.',
    },
    {
      pattern: 'Bearish Shooting Star',
      structure: 'Small body near the low; long upper wick probing resistance.',
      volumeCue: 'Elevated turnover highlights supply capping the rally.',
      interpretation: 'Intraday rally stalled as sellers faded higher prices into the close.',
      invalidations: 'Decisive close above the upper wick high.',
    },
    {
      pattern: 'Engulfing Expansion',
      structure: 'Large directional body completely spanning the prior candle body.',
      volumeCue: 'Clear volume step-up confirms institutional participation.',
      interpretation: 'Momentum shifts decisively toward the engulfing candle direction.',
      invalidations: 'Return below/above the midpoint or origin of the engulfing bar.',
    },
    {
      pattern: 'Indecision Doji',
      structure: 'Open and close nearly equal with balanced upper and lower wicks.',
      volumeCue: 'Contracting volume suggests pause; spike suggests battle.',
      interpretation: 'Temporary equilibrium between buyers and sellers ahead of a directional move.',
      invalidations: 'Break and close outside the high-low range of the doji.',
    },
    {
      pattern: 'Breakout Marubozu',
      structure: 'Wide real body with minimal wicks closing near the bar extreme.',
      volumeCue: 'Strong volume expansion separating true breaks from thin drift.',
      interpretation: 'One side dominated the entire session through the close.',
      invalidations: 'Failure back inside the broken consolidation boundary.',
    },
  ],
  indicatorsTitle: 'Technical Indicator Reference Manual',
  indicatorsIntro:
    'Every indicator in TradeCue is derived purely from the visible OHLC series inside your browser using classic mathematical definitions. Treat indicators as structured summaries of price and momentum—never as isolated prediction machines.',
  indicatorCols: {
    indicator: 'Indicator',
    params: 'Default Params',
    mechanics: 'Core Mechanics',
    regime: 'Best Market Regime',
    pitfall: 'Frequent Mistake',
  },
  indicatorRows: [
    {
      name: 'Simple Moving Average (SMA)',
      params: '20 / 50',
      mechanics: 'Equal-weighted arithmetic mean of the previous N closing prices, smoothing short-term noise.',
      regime: 'Trending markets and dynamic support/resistance review.',
      commonPitfall: 'Reacting late during sharp V-shaped reversals.',
    },
    {
      name: 'Exponential Moving Average (EMA)',
      params: '12 / 26',
      mechanics: 'Applies heavier smoothing weight to recent closes via multiplier 2/(N+1), reacting faster than SMA.',
      regime: 'Momentum shifts, trend pullbacks, and crossover confirmation.',
      commonPitfall: 'Repeated false crossovers inside tight sideways ranges.',
    },
    {
      name: 'Relative Strength Index (RSI)',
      params: '14 (Wilder)',
      mechanics: 'Bounded 0–100 oscillator comparing smoothed average gains against average losses.',
      regime: 'Mean-reversion ranges, overbought/oversold context, and divergence checks.',
      commonPitfall: 'Shorting solely because RSI exceeds 70 during a strong uptrend.',
    },
    {
      name: 'MACD',
      params: '12, 26, 9',
      mechanics: 'Difference between EMA(12) and EMA(26), plotted alongside a 9-period signal EMA and histogram.',
      regime: 'Identifying expanding or decelerating trend momentum.',
      commonPitfall: 'Ignoring higher-timeframe structure when taking counter-trend crosses.',
    },
  ].map((row) => ({
    name: row.name,
    params: row.params,
    formulaSummary: row.mechanics,
    bestRegime: row.regime,
    commonPitfall: row.commonPitfall,
  })),
  examplesTitle: 'Worked Practical Walkthroughs',
  workedExamples: [
    {
      title: 'Walkthrough 1: Oversold Support Reversal (AAPL · 1D)',
      context: 'Price declines toward multi-week support while RSI(14) dips near 28 and daily volume swells.',
      setup: 'Wait for a bullish close stabilizing above the prior bar low rather than guessing the exact bottom.',
      riskPlan: 'Place Stop Loss beneath the rejection wick and aim for SMA(20) / prior consolidation to achieve at least 1.5:1 R:R.',
      takeaway: 'Patience for one confirmation candle cuts unnecessary stopped-out attempts during falling knives.',
    },
    {
      title: 'Walkthrough 2: Uptrend Pullback With MACD Turn (NVDA · 4H)',
      context: 'Price trades above a rising SMA(50) and retraces gently toward the EMA(12)/SMA(20) pocket on lighter volume.',
      setup: 'Enter a simulated Long when MACD histogram narrows and crosses upward as buyers defend the moving average cluster.',
      riskPlan: 'Invalidate below the pullback swing low and target the prior trend high or an extension at 1:2 R:R.',
      takeaway: 'Trading in alignment with the prevailing moving-average slope usually improves follow-through consistency.',
    },
    {
      title: 'Walkthrough 3: High-Volume Support Breakdown (ETH-USD · 1H)',
      context: 'Horizontal support fails on expanding red volume while EMA(12) crosses underneath EMA(26).',
      setup: 'Wait for a decisive close below support before simulating a Short, avoiding premature entries on wick pokes.',
      riskPlan: 'Position Stop Loss back inside the broken structure zone with Take Profit scaled toward the next demand shelf.',
      takeaway: 'Volume expansion separates authentic structural breaks from stop-hunt sweeps that snap right back.',
    },
    {
      title: 'Walkthrough 4: Horizontal Range Discipline (XAU-USD · 4H)',
      context: 'SMA(20) flattens horizontally and price rotates steadily between defined ceiling and floor zones.',
      setup: 'Skip mid-range entries where distance to both boundaries is equal, degrading Reward-to-Risk below 1:1.',
      riskPlan: 'Act only near outer edges with tight invalidation just outside the range boundary.',
      takeaway: 'In sideways markets, deciding not to trade the middle is itself a high-value risk-management decision.',
    },
  ],
  riskTitle: 'Risk Management & Drawdown Recovery Reference',
  riskIntro:
    'Losses are asymmetric: recovering from a steep drawdown demands a disproportionately larger percentage gain. Sizing virtual trades consistently keeps a losing streak survivable.',
  drawdownCols: {
    loss: 'Account Drawdown',
    recovery: 'Gain Required to Break Even',
    note: 'Operational Impact',
  },
  drawdownRows: [
    { lossPct: '-5%', gainNeededPct: '+5.3%', lessons: 'Normal variance; easily recovered with disciplined setups.' },
    { lossPct: '-10%', gainNeededPct: '+11.1%', lessons: 'Manageable; review recent journal entries for rule drift.' },
    { lossPct: '-20%', gainNeededPct: '+25.0%', lessons: 'Meaningful drag; pause sizing up and verify Stop Loss adherence.' },
    { lossPct: '-33%', gainNeededPct: '+49.3%', lessons: 'Requires nearly half again of remaining equity just to reset.' },
    { lossPct: '-50%', gainNeededPct: '+100.0%', lessons: 'Must double remaining balance; capital preservation prevents this.' },
  ],
  checklistTitle: 'Pre-Trade Discipline Checklist',
  checklistItems: [
    'Higher-context structure classified: uptrend, downtrend, or horizontal range.',
    'Confirmation cue noted across price action, volume, and at least one momentum gauge.',
    'Invalidation Stop Loss placed at a structural level—not an arbitrary round number.',
    'Take Profit yields at least 1.5:1 Reward-to-Risk relative to Stop Loss distance.',
    'Position size stays modest relative to virtual equity so consecutive losses stay controlled.',
    'One-sentence entry thesis written down before advancing to the next candle.',
  ],
  mistakesTitle: 'Common Analytical Mistakes & Corrective Actions',
  mistakes: [
    {
      title: 'Indicator Overload',
      body: 'Stacking five correlated oscillators creates conflicting excuses rather than clarity. Keep one trend frame (SMA/EMA), one volume confirmation pane, and one or two momentum tools (RSI/MACD).',
    },
    {
      title: 'Moving the Stop Loss After Entry',
      body: 'Widening a Stop Loss mid-trade turns a controlled test into an unmeasured drawdown. Decide invalidation while flat and let the candle sequence execute your plan honestly.',
    },
    {
      title: 'Chasing Extended Breakout Candles',
      body: 'Entering far above moving averages inflates Stop Loss distance and compresses Reward-to-Risk. Wait for consolidation or a pullback retest.',
    },
    {
      title: 'Ignoring Losing Trade Reviews',
      body: 'A disciplined losing trade that followed every rule scores higher in long-term execution quality than a lucky profitable trade taken without a Stop Loss.',
    },
  ],
  relatedTitle: 'Related Tools',
  relatedSubtitle: 'Companion practical guides and reference tools from the bastelar.com catalog.',
  relatedTools: [
    {
      id: 'position-guide',
      name: 'Position Risk & Drawdown Guide',
      description: 'Practical reference scheme for sizing trades, tracking R-multiples, and curbing equity drawdowns.',
      url: 'https://bastelar.com/g/position-guide/',
      linkLabel: 'Open guide',
    },
    {
      id: 'macro-calendar',
      name: 'Market Session & Macro Guide',
      description: 'Structured walkthrough of overlapping trading sessions, liquidity windows, and scheduled catalysts.',
      url: 'https://bastelar.com/g/macro-calendar/',
      linkLabel: 'Open guide',
    },
    {
      id: 'journal-templates',
      name: 'Trade Review & Log Templates',
      description: 'Printable review frameworks for documenting entry criteria, execution discipline, and post-session notes.',
      url: 'https://bastelar.com/g/journal-templates/',
      linkLabel: 'Open templates',
    },
  ],
  aboutTitle: 'About bastelar.com & Methodology',
  aboutParas: [
    'bastelar.com publishes independent, practical browser tools, interactive simulators, and clear reference manuals designed for everyday learning and analytical decision-making. Every resource in the catalog prioritizes direct utility, clean readable layouts, and transparent local processing without clutter.',
    'Content and simulation formulas inside TradeCue are reviewed against standard textbook definitions of OHLC charting, Simple and Exponential Moving Averages, Wilder Relative Strength Index, and MACD. All series playback and indicator logic run deterministically inside your own browser without external accounts.',
    'Methodological note: TradeCue is strictly an educational, indicative paper-trading simulator. Simulated outcomes, historical or deterministic price series, and analytical guides do not constitute financial, legal, or investment advice and carry no binding brokerage execution.',
  ],
  legalLinks: {
    catalog: 'bastelar.com',
    privacy: 'Privacy Policy',
    cookies: 'Cookies & Local Storage',
    legalNotice: 'Legal Notice',
    contact: 'Contact',
  },
  cookiesModalTitle: 'Cookies & Local Storage Policy',
  cookiesModalParas: [
    'TradeCue operates without advertising networks, behavioral tracking cookies, or third-party analytics scripts. Your chart replay, simulated balance, and analysis notes stay strictly inside your device.',
    'Only strictly necessary technical browser storage (localStorage) is used to preserve your selected language and saved paper-trading journal across reloads. You can clear these keys at any time via Reset Virtual Balance or your browser settings.',
  ],
  cookiesTable: [
    { key: 'tradecue_lang', purpose: 'Remembers your selected interface language (technical preference).', retention: 'Persistent until cleared' },
    { key: 'tradecue_workspace_v1', purpose: 'Stores your virtual balance, closed paper trades, notes, and imported CSV/JSON dataset locally.', retention: 'Persistent until cleared' },
  ],
  legalModalTitle: 'Legal Notice',
  legalModalParas: [
    'Responsible Publisher: bastelar.com — Independent digital catalog of practical browser simulators, guides, and reference manuals.',
    'Canonical Tool URL: https://bastelar.com/g/tradecue/',
    'Contact Email: contacto@bastelar.com (for support, content corrections, suggestions, and privacy inquiries).',
    'Disclaimer: All materials, simulated market series, indicator outputs, and written guides are provided for educational and informational purposes only. No real money is accepted, transmitted, or wagered, and nothing on this site constitutes regulated investment advice.',
  ],
  closeLabel: 'Close',
};

const ES_MANUAL: EditorialManualBundle = {
  manualEyebrow: 'Manual Completo y Guía de Referencia',
  manualTitle: 'Manual de TradeCue: Lectura de Gráficas, Indicadores Técnicos y Gestión del Riesgo',
  manualLead:
    'Este manual acompaña al simulador interactivo TradeCue. Cada serie OHLC, media móvil, oscilador de momento y regla de riesgo funciona de forma determinista dentro de tu navegador, sin dinero real, sin ejecución en bróker y sin publicidad de terceros.',
  whatItSolvesTitle: 'Qué Resuelve Este Simulador',
  whatItSolvesParas: [
    'La mayoría aprende patrones gráficos en capturas estáticas donde el resultado futuro ya es visible. Ese enfoque genera sesgo retrospectivo: una ruptura parece evidente solo cuando el lado derecho del gráfico ya se dibujó. TradeCue elimina ese atajo revelando una vela cada vez para obligarte a definir hipótesis, Stop Loss y Take Profit antes de conocer la siguiente sesión.',
    'Al operar únicamente con capital virtual, puedes practicar retrocesos en tendencia, rebotes en sobreventa, paciencia en rangos laterales y rupturas con volumen sin presión emocional ni riesgo económico. Además, permite importar archivos CSV o JSON propios, anotar criterios de entrada, imprimir informes limpios y compartir escenarios exactos mediante enlaces #c=.',
  ],
  stepsTitle: 'Manual de Uso Paso a Paso',
  steps: [
    {
      num: '01',
      title: 'Elige una Prueba Guiada, Ejemplo o Serie Propia',
      body: 'Empieza en Pruebas Guiadas para recibir evaluación objetiva (sesgo direccional, Stop Loss obligatorio y relación Riesgo:Beneficio). Cambia a Ejemplos Prácticos para estudiar regímenes clásicos o abre Importar / Mercado para subir tus propios archivos CSV/JSON.',
    },
    {
      num: '02',
      title: 'Configura Superposiciones Limpias',
      body: 'Mantén la gráfica despejada. Combina SMA(20) y SMA(50) para definir la estructura de tendencia, activa EMA(12)/EMA(26) al analizar cruces rápidos y conserva Volumen, RSI(14) y MACD(12,26,9) visibles debajo.',
    },
    {
      num: '03',
      title: 'Analiza la Vela Activa Sin Ver el Futuro',
      body: 'Desplaza el cursor por las velas históricas para comparar Apertura, Máximo, Mínimo, Cierre y Volumen. Determina si la secuencia forma máximos y mínimos crecientes (alcista), decrecientes (bajista) o un canal horizontal (rango).',
    },
    {
      num: '04',
      title: 'Define Primero la Invalidación (Stop Loss y Take Profit)',
      body: 'Antes de abrir Largo o Corto simulado, fija el Stop Loss donde tu idea deja de ser válida y el Take Profit cerca de la siguiente estructura opuesta. El ajuste automático 1:2 sirve como referencia inicial antes de afinarlo con las mechas.',
    },
    {
      num: '05',
      title: 'Avanza Vela a Vela y Respeta las Salidas Automáticas',
      body: 'Pulsa Siguiente Vela, +5 Velas o Reproducir/Pausar. En cada nueva vela el simulador comprueba si el mínimo o máximo tocó el Stop Loss o Take Profit y cierra la operación de forma determinista.',
    },
    {
      num: '06',
      title: 'Evalúa, Documenta, Imprime y Comparte',
      body: 'Usa Evaluar Prueba Práctica para comprobar tus criterios. Registra aprendizajes en tus notas locales, exporta copia de seguridad en JSON, imprime el diario limpio o comparte el reto con la URL #c=.',
    },
  ],
  candlesTitle: 'Guía de Anatomía de Velas y Confirmación por Volumen',
  candlesIntro:
    'Cada vela resume la presión entre compradores y vendedores en cuatro precios. Interpreta las velas únicamente dentro del contexto de soportes, resistencias, pendiente de medias y volumen relativo.',
  candlesCols: {
    pattern: 'Formación',
    structure: 'Estructura de Precio',
    volume: 'Señal de Volumen',
    interpretation: 'Lectura Práctica',
    invalidation: 'Invalidación',
  },
  candleRows: [
    {
      pattern: 'Martillo de Rechazo',
      structure: 'Cuerpo pequeño en la parte superior; mecha inferior al menos 2× el cuerpo.',
      volumeCue: 'Volumen superior a la media refuerza absorción en soporte.',
      interpretation: 'Los vendedores empujaron a la baja y los compradores retomaron el control al cierre.',
      invalidations: 'Cierre por debajo de la punta de la mecha inferior.',
    },
    {
      pattern: 'Estrella Fugaz',
      structure: 'Cuerpo pequeño abajo; mecha superior larga probando resistencia.',
      volumeCue: 'Volumen alto evidencia oferta frenando el avance.',
      interpretation: 'El impulso intradía se agotó frente a ventas antes del cierre.',
      invalidations: 'Cierre claro por encima del máximo de la mecha superior.',
    },
    {
      pattern: 'Vela Envolvente',
      structure: 'Cuerpo amplio que cubre por completo el cuerpo de la vela anterior.',
      volumeCue: 'Incremento claro de volumen confirma participación.',
      interpretation: 'El impulso gira con decisión hacia la dirección envolvente.',
      invalidations: 'Regreso por debajo/encima del origen de la envolvente.',
    },
    {
      pattern: 'Doji de Indecisión',
      structure: 'Apertura y cierre casi iguales con mechas equilibradas.',
      volumeCue: 'Volumen bajo sugiere pausa; pico sugiere disputa intensa.',
      interpretation: 'Equilibrio temporal antes de un desplazamiento direccional.',
      invalidations: 'Ruptura y cierre fuera del rango máximo-mínimo del doji.',
    },
    {
      pattern: 'Marubozu de Ruptura',
      structure: 'Cuerpo extenso con mechas mínimas cerrando cerca del extremo.',
      volumeCue: 'Expansión clara de volumen separando rupturas reales de trampas.',
      interpretation: 'Un lado dominó toda la sesión hasta el cierre.',
      invalidations: 'Reentrada dentro del rango roto.',
    },
  ],
  indicatorsTitle: 'Manual de Referencia de Indicadores Técnicos',
  indicatorsIntro:
    'Todos los indicadores de TradeCue se obtienen localmente en el navegador sobre la serie OHLC visible. Utilízalos como resúmenes objetivos de tendencia y momento, nunca como predictores infalibles aislados.',
  indicatorCols: {
    indicator: 'Indicador',
    params: 'Parámetros',
    mechanics: 'Funcionamiento Base',
    regime: 'Régimen Óptimo',
    pitfall: 'Error Frecuente',
  },
  indicatorRows: [
    {
      name: 'Media Móvil Simple (SMA)',
      params: '20 / 50',
      formulaSummary: 'Promedio aritmético simple de los últimos N cierres para suavizar el ruido diario.',
      bestRegime: 'Tendencias sostenidas y zonas dinámicas de referencia.',
      commonPitfall: 'Reaccionar tarde ante giros rápidos en forma de V.',
    },
    {
      name: 'Media Móvil Exponencial (EMA)',
      params: '12 / 26',
      formulaSummary: 'Da mayor peso a los cierres recientes mediante 2/(N+1), respondiendo antes que la SMA.',
      bestRegime: 'Cambios de ritmo, retrocesos tendenciales y cruces.',
      commonPitfall: 'Señales falsas repetidas dentro de rangos estrechos.',
    },
    {
      name: 'Índice de Fuerza Relativa (RSI)',
      params: '14 (Wilder)',
      formulaSummary: 'Oscilador acotado entre 0 y 100 que compara ganancias y pérdidas medias suavizadas.',
      bestRegime: 'Zonas de sobrecompra/sobreventa y divergencias.',
      commonPitfall: 'Vender solo porque el RSI supere 70 en tendencia fuerte.',
    },
    {
      name: 'MACD',
      params: '12, 26, 9',
      formulaSummary: 'Diferencia entre EMA(12) y EMA(26) acompañada por señal EMA(9) e histograma.',
      bestRegime: 'Aceleración o desaceleración del impulso tendencial.',
      commonPitfall: 'Ignorar la estructura general al operar cruces contra tendencia.',
    },
  ],
  examplesTitle: 'Recorridos Prácticos Paso a Paso',
  workedExamples: [
    {
      title: 'Caso 1: Reversión en Sobreventa (AAPL · 1D)',
      context: 'El precio cae hacia soporte mientras RSI(14) roza 28 y aumenta el volumen.',
      setup: 'Espera una vela alcista que confirme estabilidad sobre el mínimo previo en lugar de adivinar el suelo exacto.',
      riskPlan: 'Sitúa el Stop Loss bajo la mecha de rechazo buscando la SMA(20) para lograr al menos 1.5:1 R:B.',
      takeaway: 'Esperar una sola vela de confirmación reduce salidas prematuras en caídas verticales.',
    },
    {
      title: 'Caso 2: Retroceso en Tendencia con MACD (NVDA · 4H)',
      context: 'Cotización sobre SMA(50) ascendente que retrocede con menor volumen hacia EMA(12)/SMA(20).',
      setup: 'Abre Largo simulado cuando el histograma del MACD se gira al alza desde la zona de medias.',
      riskPlan: 'Invalidación bajo el mínimo del retroceso con objetivo en máximos previos o 1:2 R:B.',
      takeaway: 'Alinearte con la pendiente principal de la media mejora la consistencia del seguimiento.',
    },
    {
      title: 'Caso 3: Ruptura de Soporte con Volumen (ETH-USD · 1H)',
      context: 'Un soporte horizontal cede con volumen vendedor creciente y EMA(12) bajo EMA(26).',
      setup: 'Aguarda cierre firme bajo soporte antes de simular Corto, evitando falsas perforaciones intradía.',
      riskPlan: 'Coloca el Stop Loss sobre la zona rota y busca la siguiente base de demanda.',
      takeaway: 'El volumen distingue rupturas estructurales genuinas de barridos rápidos de liquidez.',
    },
    {
      title: 'Caso 4: Disciplina en Rango Lateral (XAU-USD · 4H)',
      context: 'La SMA(20) se aplana y el precio oscila entre un techo y un suelo definidos.',
      setup: 'Evita operar en la mitad del canal donde la distancia a ambos extremos reduce la relación R:B por debajo de 1:1.',
      riskPlan: 'Actúa únicamente en los bordes con invalidación ceñida fuera del rango.',
      takeaway: 'En mercados laterales, no operar el centro es en sí mismo una decisión profesional de riesgo.',
    },
  ],
  riskTitle: 'Gestión del Riesgo y Recuperación de Drawdown',
  riskIntro:
    'Las pérdidas son asimétricas: recuperarse de una caída profunda exige una ganancia porcentual mucho mayor. Mantener tamaños moderados protege la continuidad del estudio.',
  drawdownCols: {
    loss: 'Caída Acumulada',
    recovery: 'Ganancia Necesaria para Empatar',
    note: 'Impacto Operativo',
  },
  drawdownRows: [
    { lossPct: '-5%', gainNeededPct: '+5.3%', lessons: 'Variación normal; recuperable con criterios constantes.' },
    { lossPct: '-10%', gainNeededPct: '+11.1%', lessons: 'Controlable; conviene revisar si hubo desvíos de reglas.' },
    { lossPct: '-20%', gainNeededPct: '+25.0%', lessons: 'Desgaste relevante; reduce tamaño y refuerza uso de Stop Loss.' },
    { lossPct: '-33%', gainNeededPct: '+49.3%', lessons: 'Exige casi la mitad del saldo restante solo para volver al inicio.' },
    { lossPct: '-50%', gainNeededPct: '+100.0%', lessons: 'Obliga a duplicar el capital restante; evitarlo es prioridad absoluta.' },
  ],
  checklistTitle: 'Lista de Verificación Antes de Operar',
  checklistItems: [
    'Contexto general identificado: tendencia alcista, bajista o rango horizontal.',
    'Confirmación coherente entre acción del precio, volumen y oscilador de momento.',
    'Stop Loss colocado en un nivel estructural claro y no en una cifra arbitraria.',
    'Take Profit planteado con al menos relación 1.5:1 respecto al riesgo asumido.',
    'Tamaño de posición prudente para resistir una racha negativa sin grandes caídas.',
    'Motivo resumido por escrito antes de avanzar a la siguiente vela.',
  ],
  mistakesTitle: 'Errores Frecuentes y Cómo Corregirlos',
  mistakes: [
    {
      title: 'Exceso de Indicadores',
      body: 'Acumular cinco osciladores redundantes genera confusión en lugar de claridad. Mantén una guía de tendencia (SMA/EMA), volumen y uno o dos filtros de momento (RSI/MACD).',
    },
    {
      title: 'Alejar el Stop Loss Tras Entrar',
      body: 'Ampliar la pérdida aceptada convierte un ensayo controlado en un drawdown desmedido. Decide la invalidación antes de entrar y respeta el plan.',
    },
    {
      title: 'Perseguir Velas Extendidas',
      body: 'Entrar muy lejos de las medias agranda el riesgo necesario hasta el soporte. Espera consolidaciones o retrocesos ordenados.',
    },
    {
      title: 'Ignorar la Revisión de Operaciones Perdedoras',
      body: 'Una pérdida ejecutada con Stop Loss y criterio escrito tiene más valor formativo que un acierto casual sin control del riesgo.',
    },
  ],
  relatedTitle: 'Herramientas relacionadas',
  relatedSubtitle: 'Guías prácticas y recursos complementarios del catálogo bastelar.com.',
  relatedTools: [
    {
      id: 'position-guide',
      name: 'Guía de Riesgo y Drawdown',
      description: 'Esquema práctico para dimensionar posiciones virtuales, múltiplos R y recuperación de capital.',
      url: 'https://bastelar.com/g/position-guide/',
      linkLabel: 'Abrir guía',
    },
    {
      id: 'macro-calendar',
      name: 'Guía de Sesiones y Macroeconomía',
      description: 'Recorrido por horarios de solapamiento, liquidez por sesión y eventos programados.',
      url: 'https://bastelar.com/g/macro-calendar/',
      linkLabel: 'Abrir guía',
    },
    {
      id: 'journal-templates',
      name: 'Plantillas de Diario y Revisión',
      description: 'Esquemas imprimibles para registrar criterios de entrada, disciplina y revisión posterior.',
      url: 'https://bastelar.com/g/journal-templates/',
      linkLabel: 'Ver plantillas',
    },
  ],
  aboutTitle: 'Sobre nosotros · bastelar.com',
  aboutParas: [
    'bastelar.com desarrolla herramientas web independientes, simuladores educativos y manuales de referencia orientados a la utilidad directa y a la lectura clara. Cada proyecto del catálogo prioriza interfaces limpias, ejecución rápida y ausencia de ruido innecesario.',
    'Las fórmulas de TradeCue siguen definiciones estándar de gráficas OHLC, medias móviles simples y exponenciales, RSI de Wilder y MACD. Todo el procesamiento y la reproducción vela a vela se ejecutan localmente en el navegador del usuario.',
    'Nota metodológica: TradeCue tiene carácter estrictamente orientativo y educativo. Los escenarios deterministas, series históricas y guías no constituyen asesoramiento financiero vinculante ni implican ejecución en mercados reales.',
  ],
  legalLinks: {
    catalog: 'bastelar.com',
    privacy: 'Política de Privacidad',
    cookies: 'Cookies y Almacenamiento Local',
    legalNotice: 'Aviso Legal',
    contact: 'Contacto',
  },
  cookiesModalTitle: 'Política de Cookies y Almacenamiento Local',
  cookiesModalParas: [
    'TradeCue funciona sin redes publicitarias, sin cookies de seguimiento y sin scripts de analítica de terceros. Tu progreso y tus notas permanecen únicamente en tu dispositivo.',
    'Solo se utiliza almacenamiento técnico local (localStorage) para recordar el idioma elegido y guardar tu diario de simulación entre sesiones. Puedes borrar estos datos en cualquier momento desde Reiniciar Saldo Virtual o desde los ajustes del navegador.',
  ],
  cookiesTable: [
    { key: 'tradecue_lang', purpose: 'Guarda la preferencia técnica de idioma de la interfaz.', retention: 'Persistente hasta borrado' },
    { key: 'tradecue_workspace_v1', purpose: 'Almacena saldo virtual, historial simulado, notas y archivo CSV/JSON importado en local.', retention: 'Persistente hasta borrado' },
  ],
  legalModalTitle: 'Aviso Legal',
  legalModalParas: [
    'Responsable editorial: bastelar.com — Catálogo digital de simuladores educativos, guías y manuales prácticos.',
    'URL canónica oficial: https://bastelar.com/g/tradecue/',
    'Correo de contacto: contacto@bastelar.com (soporte, sugerencias, correcciones y derechos de privacidad).',
    'Exención: Todos los contenidos, series simuladas y guías tienen finalidad exclusivamente educativa e informativa. No se acepta ni gestiona dinero real ni se presta asesoramiento oficial de inversión.',
  ],
  closeLabel: 'Cerrar',
};

const DE_MANUAL: EditorialManualBundle = {
  ...EN_MANUAL,
  manualEyebrow: 'Vollständiges Handbuch & Nachschlagewerk',
  manualTitle: 'TradeCue-Handbuch: Charts, technische Indikatoren & Risikodisziplin',
  manualLead:
    'Dieses Praxishandbuch begleitet den lokalen TradeCue-Simulator. Alle Kerzenserien, gleitenden Durchschnitte, Oszillatoren und Risikoregeln laufen deterministisch im Browser — ohne Echtgeld, ohne Broker und ohne Werbung.',
  whatItSolvesTitle: 'Welches Problem dieses Werkzeug löst',
  stepsTitle: 'Schritt-für-Schritt-Anleitung',
  candlesTitle: 'Candlestick-Anatomie & Volumenbestätigung',
  indicatorsTitle: 'Referenzhandbuch technischer Indikatoren',
  examplesTitle: 'Praxisnahe Durchgänge',
  riskTitle: 'Risikomanagement & Drawdown-Erholung',
  checklistTitle: 'Checkliste vor dem Einstieg',
  mistakesTitle: 'Häufige Fehler und Korrekturen',
  relatedTitle: 'Ähnliche Tools',
  relatedSubtitle: 'Weiterführende Praxisleitfäden und Vorlagen aus dem Katalog bastelar.com.',
  relatedTools: [
    {
      id: 'position-guide',
      name: 'Positions- & Drawdown-Leitfaden',
      description: 'Praxisnahes Entscheidungsschema für Positionsgrößen, R-Multiples und Kapitalerhalt.',
      url: 'https://bastelar.com/g/position-guide/',
      linkLabel: 'Leitfaden öffnen',
    },
    {
      id: 'macro-calendar',
      name: 'Marktzeiten- & Makro-Überblick',
      description: 'Strukturierter Leitfaden zu Handelszeiten, Liquiditätsfenstern und wichtigen Terminen.',
      url: 'https://bastelar.com/g/macro-calendar/',
      linkLabel: 'Überblick öffnen',
    },
    {
      id: 'journal-templates',
      name: 'Review- & Journal-Vorlagen',
      description: 'Druckbare Vorlagen für Einstiegskriterien, Disziplin und Nachbesprechung.',
      url: 'https://bastelar.com/g/journal-templates/',
      linkLabel: 'Vorlagen ansehen',
    },
  ],
  aboutTitle: 'Über uns · bastelar.com',
  aboutParas: [
    'bastelar.com bietet unabhängige, praxistaugliche Browser-Simulatoren und übersichtliche Handbücher ohne unnötigen Ballast.',
    'Alle Indikatorformeln in TradeCue folgen bewährten Lehrbuchdefinitionen (SMA, EMA, Wilder-RSI, MACD) und werden lokal im Browser ausgeführt.',
    'Methodischer Hinweis: TradeCue dient ausschließlich der Orientierung und Weiterbildung. Keine echte Orderausführung und keine verbindliche Anlageberatung.',
  ],
  legalLinks: {
    catalog: 'bastelar.com',
    privacy: 'Datenschutz',
    cookies: 'Cookies & Lokaler Speicher',
    legalNotice: 'Impressum',
    contact: 'Kontakt',
  },
  cookiesModalTitle: 'Cookies & lokaler Speicher',
  legalModalTitle: 'Impressum & rechtlicher Hinweis',
  closeLabel: 'Schließen',
};

export function getEditorialManual(lang: LanguageCode): EditorialManualBundle {
  if (lang === 'es') return ES_MANUAL;
  if (lang === 'de') return DE_MANUAL;
  return EN_MANUAL;
}
