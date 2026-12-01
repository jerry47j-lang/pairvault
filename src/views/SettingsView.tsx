import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { parseCsvTransactions } from '../utils/financeEngine';
import { CurrencyCode } from '../types/finance';
import { SHARE_ARK_URL } from '../data/demoData';

const SAMPLE_CSV = `日期,商家,金額
2026-12-01,全聯福利中心生鮮採買,-745
2026-11-30,星巴克那堤兩杯,-270`;

export const SettingsView: React.FC = () => {
  const {
    state,
    updateHousehold,
    updateAiSettings,
    togglePartnerNetWorthShare,
    importTransactionsBatch,
    exportJsonBackup,
    importJsonBackup,
    resetToDemo,
    setShareModalOpen,
  } = useApp();

  const [csvText, setCsvText] = useState('');
  const [importScope, setImportScope] = useState<'shared' | 'personal'>('shared');

  const handleCsvImport = (raw: string) => {
    const defaultAcc = state.accounts.find((a) => a.scope === importScope) ?? state.accounts[0];
    const { parsed, skippedDuplicates } = parseCsvTransactions(
      raw,
      state.transactions,
      importScope,
      state.activeUserId,
      defaultAcc?.id ?? 'acc_shared_pool'
    );
    importTransactionsBatch(parsed, skippedDuplicates);
    setCsvText('');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="charcoal-card rounded-[28px] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-mist-100">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">隱私與資料自主中心</h3>
              <p className="text-xs text-slate-300">0 銀行帳密 · 私密空間上鎖 · 本機自主</p>
            </div>
          </div>
          <button
            onClick={resetToDemo}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            <RefreshCw className="h-3.5 w-3.5" /> 重置範例資料
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 text-xs">
          {[
            ['銀行帳密', '0 筆'],
            ['私密隔離', '已上鎖'],
            ['資料位置', '自己掌控'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-white/[0.06] p-3">
              <div className="text-[11px] text-slate-300">{k}</div>
              <div className="mt-1 flex items-center gap-1 font-extrabold text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> {v}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="home-card rounded-[28px] p-5">
          <h4 className="text-sm font-extrabold text-charcoal-900 dark:text-white">生活與分攤偏好</h4>
          <div className="mt-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-charcoal-500">主幣別</label>
                <select
                  value={state.household.primaryCurrency}
                  onChange={(e) => updateHousehold({ primaryCurrency: e.target.value as CurrencyCode })}
                  className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                >
                  <option value="TWD">NT$ 台幣</option>
                  <option value="JPY">¥ 日圓</option>
                  <option value="USD">US$ 美元</option>
                  <option value="EUR">€ 歐元</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-charcoal-500">發薪日</label>
                <input
                  type="number"
                  min={1}
                  max={28}
                  value={state.household.paydayStart}
                  onChange={(e) =>
                    updateHousehold({ paydayStart: Math.min(28, Math.max(1, Number(e.target.value))) })
                  }
                  className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-charcoal-500">
                預設分攤（{state.partners.me.name} {Math.round(state.household.defaultSplitMeRatio * 100)}% /{' '}
                {state.partners.partner.name} {Math.round((1 - state.household.defaultSplitMeRatio) * 100)}%）
              </label>
              <input
                type="range"
                min={20}
                max={80}
                step={5}
                value={Math.round(state.household.defaultSplitMeRatio * 100)}
                onChange={(e) => updateHousehold({ defaultSplitMeRatio: Number(e.target.value) / 100 })}
                className="mt-2 w-full accent-charcoal-900 dark:accent-white"
              />
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-mist-200 bg-mist-50 p-3 dark:border-charcoal-700 dark:bg-charcoal-800">
              <span className="text-xs font-bold text-charcoal-800 dark:text-slate-200">
                合併家庭淨值時「僅公開總額，隱藏消費明細」
              </span>
              <button
                onClick={togglePartnerNetWorthShare}
                className={`relative h-6 w-11 rounded-full transition ${
                  state.partners[state.activeUserId].shareNetWorthOnly ? 'bg-sage-600' : 'bg-mist-300 dark:bg-charcoal-600'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                    state.partners[state.activeUserId].shareNetWorthOnly ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="home-card rounded-[28px] p-5">
          <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
            <KeyRound className="h-4 w-4 text-charcoal-600 dark:text-slate-300" /> AI 理財師金鑰（選填）
          </h4>
          <div className="mt-4 space-y-3">
            <select
              value={state.aiSettings.provider}
              onChange={(e) =>
                updateAiSettings({ provider: e.target.value as 'local_smart' | 'gemini' | 'openai' })
              }
              className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            >
              <option value="local_smart">🟢 本機隱私引擎（免金鑰直接用）</option>
              <option value="gemini">✨ Google Gemini API</option>
              <option value="openai">🤖 OpenAI API</option>
            </select>
            {state.aiSettings.provider !== 'local_smart' && (
              <>
                <input
                  type="password"
                  value={state.aiSettings.apiKey}
                  onChange={(e) => updateAiSettings({ apiKey: e.target.value })}
                  placeholder="貼上 API Key（僅存本機）"
                  className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <input
                  value={state.aiSettings.model}
                  onChange={(e) => updateAiSettings({ model: e.target.value })}
                  placeholder="gemini-2.5-flash"
                  className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="home-card rounded-[28px] p-5">
          <div className="flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
              <Upload className="h-4 w-4 text-charcoal-600" /> CSV 帳單匯入（自動去重）
            </h4>
            <select
              value={importScope}
              onChange={(e) => setImportScope(e.target.value as 'shared' | 'personal')}
              className="rounded-lg border border-mist-200 bg-mist-50 px-2 py-1 text-[11px] font-bold text-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            >
              <option value="shared">至我們家</option>
              <option value="personal">至自己</option>
            </select>
          </div>
          <textarea
            rows={3}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={SAMPLE_CSV}
            className="mt-3 w-full rounded-xl border border-mist-200 bg-mist-50 p-2.5 font-mono text-xs text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="cursor-pointer rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold text-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200">
              選擇 CSV
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) handleCsvImport(await file.text());
                }}
              />
            </label>
            <button
              onClick={() => handleCsvImport(csvText || SAMPLE_CSV)}
              className="rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
            >
              {csvText.trim() ? '解析匯入' : '測試匯入範例'}
            </button>
          </div>
        </div>

        <div className="home-card flex flex-col justify-between gap-4 rounded-[28px] p-5">
          <div>
            <h4 className="text-sm font-extrabold text-charcoal-900 dark:text-white">備份與還原</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={exportJsonBackup}
                className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal-900 px-3.5 py-2 text-xs font-bold text-white dark:bg-white dark:text-charcoal-900"
              >
                <Download className="h-3.5 w-3.5" /> 匯出 JSON
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2 text-xs font-bold text-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200">
                <Database className="h-3.5 w-3.5" /> 還原備份
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) importJsonBackup(await file.text());
                  }}
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 dark:border-charcoal-700 dark:bg-charcoal-800">
            <div>
              <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                質感理財 · 下載方舟
              </div>
              <div className="font-mono text-[11px] text-charcoal-500 dark:text-slate-400">
                {SHARE_ARK_URL}
              </div>
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={() => setShareModalOpen(true)}
                className="rounded-lg border border-mist-300 bg-white px-2.5 py-1.5 text-xs font-bold text-charcoal-800 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
              >
                分享
              </button>
              <a
                href={SHARE_ARK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-charcoal-900 px-3 py-1.5 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
              >
                前往 <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
