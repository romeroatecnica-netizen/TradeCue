import React, { useRef, useState } from 'react';
import { Download, Globe, Upload } from 'lucide-react';
import {
  fetchPublicMarketCandles,
  parseUserMarketData,
  PublicFeedInterval,
  PublicFeedSymbol,
  SAMPLE_CSV_TEMPLATE,
} from '../engine/marketData';
import { TranslationBundle } from '../i18n/translations';
import { Candle } from '../types/trading';

interface DataImportPanelProps {
  t: TranslationBundle;
  onDatasetLoaded: (dataset: {
    symbol: string;
    timeframe: string;
    decimals: number;
    candles: Candle[];
    notice: string;
  }) => void;
}

export const DataImportPanel: React.FC<DataImportPanelProps> = ({ t, onDatasetLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteValue, setPasteValue] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedSymbol, setFeedSymbol] = useState<PublicFeedSymbol>('BTCUSDT');
  const [feedInterval, setFeedInterval] = useState<PublicFeedInterval>('4h');
  const [isFetching, setIsFetching] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const parsed = parseUserMarketData(text, file.name);
        onDatasetLoaded({
          ...parsed,
          notice: `${t.customDataLoadedNotice} (${parsed.symbol} · ${parsed.candles.length})`,
        });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to parse file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleParsePaste = () => {
    setErrorMsg(null);
    try {
      const parsed = parseUserMarketData(pasteValue, 'PASTED-OHLCV');
      onDatasetLoaded({
        ...parsed,
        notice: `${t.customDataLoadedNotice} (${parsed.candles.length})`,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid OHLCV input.');
    }
  };

  const handleDownloadSample = () => {
    const rows: string[] = [SAMPLE_CSV_TEMPLATE];
    let price = 103.75;
    for (let i = 6; i <= 45; i++) {
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const month = i <= 28 ? '10' : '11';
      const delta = Math.sin(i * 0.45) * 1.4 + 0.18;
      const open = price;
      const close = Number((open + delta).toFixed(2));
      const high = Number((Math.max(open, close) + 0.9).toFixed(2));
      const low = Number((Math.min(open, close) - 0.85).toFixed(2));
      const vol = Math.round(14000 + Math.abs(delta) * 4200);
      rows.push(`2026-${month}-${day},${open.toFixed(2)},${high.toFixed(2)},${low.toFixed(2)},${close.toFixed(2)},${vol}`);
      price = close;
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tradecue-sample-ohlcv.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFetchPublic = async () => {
    setErrorMsg(null);
    setIsFetching(true);
    try {
      const res = await fetchPublicMarketCandles(feedSymbol, feedInterval);
      onDatasetLoaded({
        symbol: res.symbol,
        timeframe: res.timeframe,
        decimals: res.decimals,
        candles: res.candles,
        notice: res.source === 'live' ? t.liveFeedNotice : t.fallbackFeedNotice,
      });
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3">
      {/* Left: CSV / JSON Local Import */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700">{t.dataModalTitle}</span>
          <button
            type="button"
            onClick={handleDownloadSample}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E40AF] hover:underline whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.downloadSampleCsv}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json,.txt"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.uploadCsvJson}</span>
          </button>
        </div>

        <div>
          <label className="block text-xs text-slate-600 mb-1.5">{t.pasteCsvJson}</label>
          <textarea
            value={pasteValue}
            onChange={(e) => setPasteValue(e.target.value)}
            rows={3}
            placeholder="2026-10-01,100.00,101.80,99.40,101.20,14200"
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs tabular-nums-mono text-slate-900 focus:border-[#1E40AF] focus:outline-none"
          />
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={handleParsePaste}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {t.loadPastedData}
            </button>
          </div>
        </div>
      </div>

      {/* Right: Optional Browser Public Market Feed with Automatic Deterministic Fallback */}
      <div className="space-y-3 border-t lg:border-t-0 lg:border-s border-[#E2E8F0] pt-4 lg:pt-0 lg:ps-6">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#1E40AF]" />
          <span className="text-xs font-semibold text-slate-700">{t.fetchPublicTitle}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Pair</label>
            <select
              value={feedSymbol}
              onChange={(e) => setFeedSymbol(e.target.value as PublicFeedSymbol)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#1E40AF] focus:outline-none"
            >
              <option value="BTCUSDT">BTC-USD</option>
              <option value="ETHUSDT">ETH-USD</option>
              <option value="SOLUSDT">SOL-USD</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Timeframe</label>
            <select
              value={feedInterval}
              onChange={(e) => setFeedInterval(e.target.value as PublicFeedInterval)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#1E40AF] focus:outline-none"
            >
              <option value="1h">1H</option>
              <option value="4h">4H</option>
              <option value="1d">1D</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleFetchPublic}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <span>{isFetching ? t.fetchingData : t.fetchPublicBtn}</span>
        </button>

        {errorMsg && (
          <p className="text-xs text-[#DC2626] font-medium" role="alert">
            {errorMsg}
          </p>
        )}
      </div>
    </div>
  );
};
