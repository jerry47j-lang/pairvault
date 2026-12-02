import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  HelpCircle,
  KeyRound,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isSoundEnabled, playDepositPop, playToggleSwitch, setSoundEnabled } from '../utils/soundFx';
import { parseCsvTransactions } from '../utils/financeEngine';
import { CurrencyCode } from '../types/finance';
import { SHARE_ARK_URL } from '../data/demoData';
import { MoneyText } from '../components/MoneyText';

const SAMPLE_CSV = `日期,商家,金額
2026-12-01,全聯福利中心,-745
2026-11-30,星巴克,-270`;

export const SettingsView: React.FC = () => {
  const {
    state,
    updatePartnerName,
    updateHousehold,
    updateAiSettings,
    importTransactionsBatch,
    exportJsonBackup,
    importJsonBackup,
    resetToDemo,
    startFromZero,
    setShareModalOpen,
    setTourOpen,
    setFeedbackModalOpen,
  } = useApp();

  const [csvText, setCsvText] = useState('');
  const [importScope, setImportScope] = useState<'shared' | 'personal'>('shared');
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  const handleCsvImport = (raw: string) => {
    const defaultAcc = state.accounts.find((a) => a.scope === importScope) ?? state.accounts[0];
    const { parsed, skippedDuplicates } = parseCsvTransactions(
      raw,
      state.transactions,
      importScope,
      state.activeUserId,
      defaultAcc?.id ?? 'acc_shared_zero'
    );
    importTransactionsBatch(parsed, skippedDuplicates);
    setCsvText('');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* 1. Direct Name & Profile Editor (Fixes "名字要去哪裡改"!) */}
      <div className="home-card rounded-[28px] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-charcoal-900 dark:text-white">
              個人與伴侶稱呼設定
            </h3>
            <p className="text-xs text-charcoal-500">直接修改即刻自動存檔於你的裝置</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const next = !soundOn;
                if (!next) playToggleSwitch(false);
                setSoundOn(next);
                setSoundEnabled(next);
                if (next) playDepositPop();
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-mist-200 bg-mist-50 px-3 py-1.5 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5 text-sage-600" /> : <VolumeX className="h-3.5 w-3.5" />}
              {soundOn ? '療癒音效：開' : '療癒音效：關'}
            </button>
            <button
              onClick={() => setTourOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-mist-200 bg-mist-50 px-3 py-1.5 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
            >
              <HelpCircle className="h-3.5 w-3.5" /> 質感理財 4 大特色
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="text-[11px] font-bold text-charcoal-500">你的稱呼</label>
            <input
              value={state.partners.me.name}
              onChange={(e) => updatePartnerName('me', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-charcoal-500">伴侶 / 家人稱呼</label>
            <input
              value={state.partners.partner.name}
              onChange={(e) => updatePartnerName('partner', e.target.value)}
              className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-charcoal-500">共同空間名稱</label>
            <input
              value={state.household.name}
              onChange={(e) => updateHousehold({ name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-bold text-charcoal-500">主幣別</label>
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
            <label className="text-[11px] font-bold text-charcoal-500">每月發薪日</label>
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

        {/* Solo vs Couple Mode Toggle */}
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 dark:border-charcoal-700 dark:bg-charcoal-800">
          <div>
            <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
              目前使用模式：{state.household.isSoloMode ? '一個人使用' : '伴侶 / 家人共用'}
            </div>
            <div className="text-[11px] text-charcoal-500">
              {state.household.isSoloMode
                ? '已自動隱藏伴侶切換與分帳結算，畫面更單純'
                : '開啟共同空間、支出分擔與月底結算功能'}
            </div>
          </div>
          <button
            onClick={() => updateHousehold({ isSoloMode: !state.household.isSoloMode })}
            className="shrink-0 rounded-xl border border-mist-300 bg-white px-3 py-1.5 text-xs font-extrabold text-charcoal-900 hover:bg-mist-100 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
          >
            切換為{state.household.isSoloMode ? '共用模式' : '個人模式'}
          </button>
        </div>
      </div>

      {/* 2. ACHIEVED DREAMS MEMORY WALL ("實現過的夢想回憶牆") */}
      <div className="home-card rounded-[28px] p-6">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-sage-600" />
          <h3 className="text-base font-extrabold text-charcoal-900 dark:text-white">
            實現過的夢想回憶牆 ({state.achievedGoals.length})
          </h3>
        </div>
        {state.achievedGoals.length === 0 ? (
          <p className="mt-2 text-xs text-charcoal-500">
            當你把任一個夢想目標存到 100%，就可以將它收藏在這裡，記錄每一步成長！
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {state.achievedGoals.map((ag) => (
              <div
                key={ag.id}
                className="overflow-hidden rounded-2xl border border-mist-200 bg-mist-50 dark:border-charcoal-700 dark:bg-charcoal-800"
              >
                <img src={ag.coverImage} alt={ag.name} className="h-28 w-full object-cover" />
                <div className="p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                      {ag.name}
                    </span>
                    <MoneyText
                      amountTWD={ag.amount}
                      className="text-xs font-extrabold text-sage-600 dark:text-emerald-400"
                    />
                  </div>
                  <p className="mt-1 text-xs text-charcoal-600 dark:text-slate-300">
                    「{ag.memoryNote}」
                  </p>
                  <div className="mt-1.5 text-[10px] text-charcoal-500">
                    {ag.achievedDate} · {ag.outcome === 'realized' ? '已圓夢實現' : '已轉為長期資產'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. DATA OWNERSHIP, ZERO-START / DEMO TOGGLE & PRIVACY */}
      <div className="charcoal-card rounded-[28px] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
            <div>
              <h3 className="text-sm font-extrabold text-white">100% 獨立存檔於你的裝置</h3>
              <p className="text-xs text-slate-300">0 銀行帳密 · 絕不與他人共用資料</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={startFromZero}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-charcoal-900 hover:bg-mist-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> 歸零重新開始
            </button>
            <button
              onClick={resetToDemo}
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <RefreshCw className="h-3.5 w-3.5" /> 載入範例看看
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          <button
            onClick={exportJsonBackup}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
          >
            <Download className="h-3.5 w-3.5" /> 匯出我的備份檔 (JSON)
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20">
            <Database className="h-3.5 w-3.5" /> 還原備份檔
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

      {/* 4. CSV IMPORT + BYOK AI + SHARE INVITE */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="home-card rounded-[28px] p-5">
          <div className="flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
              <Upload className="h-4 w-4 text-charcoal-600" /> CSV 帳單匯入
            </h4>
            <select
              value={importScope}
              onChange={(e) => setImportScope(e.target.value as 'shared' | 'personal')}
              className="rounded-lg border border-mist-200 bg-mist-50 px-2 py-1 text-[11px] font-bold dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            >
              <option value="shared">至我們家</option>
              <option value="personal">至自己</option>
            </select>
          </div>
          <textarea
            rows={2}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={SAMPLE_CSV}
            className="mt-3 w-full rounded-xl border border-mist-200 bg-mist-50 p-2.5 font-mono text-xs dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
          />
          <button
            onClick={() => handleCsvImport(csvText || SAMPLE_CSV)}
            className="mt-2.5 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
          >
            {csvText.trim() ? '匯入 CSV' : '測試匯入範例'}
          </button>
        </div>

        <div className="home-card flex flex-col justify-between gap-4 rounded-[28px] p-5">
          <div>
            <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
              <KeyRound className="h-4 w-4 text-charcoal-600" /> AI 理財師金鑰（選填）
            </h4>
            <select
              value={state.aiSettings.provider}
              onChange={(e) =>
                updateAiSettings({ provider: e.target.value as 'local_smart' | 'gemini' | 'openai' })
              }
              className="mt-2.5 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            >
              <option value="local_smart">🟢 本機隱私引擎（免金鑰）</option>
              <option value="gemini">✨ Google Gemini API</option>
              <option value="openai">🤖 OpenAI API</option>
            </select>
            {state.aiSettings.provider !== 'local_smart' && (
              <input
                type="password"
                value={state.aiSettings.apiKey}
                onChange={(e) => updateAiSettings({ apiKey: e.target.value })}
                placeholder="貼上 API Key（僅存本機）"
                className="mt-2 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              />
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 dark:border-charcoal-700 dark:bg-charcoal-800">
              <div>
                <div className="flex items-center gap-1 text-xs font-extrabold text-charcoal-900 dark:text-white">
                  <MessageSquare className="h-3.5 w-3.5 text-sage-600" /> 意見回饋與問題回報
                </div>
                <div className="text-[11px] text-charcoal-500">遇到問題或許願新功能，10 秒直送開發者</div>
              </div>
              <button
                onClick={() => setFeedbackModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-mist-300 bg-white px-3 py-1.5 text-xs font-extrabold text-charcoal-900 hover:bg-mist-100 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
              >
                寫回饋
              </button>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 dark:border-charcoal-700 dark:bg-charcoal-800">
              <div>
                <div className="flex items-center gap-1 text-xs font-extrabold text-charcoal-900 dark:text-white">
                  <CheckCircle2 className="h-3.5 w-3.5 text-sage-600" /> 分享給好友 / 邀請伴侶
                </div>
                <div className="font-mono text-[11px] text-charcoal-500">{SHARE_ARK_URL}</div>
              </div>
              <button
                onClick={() => setShareModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-charcoal-900 px-3 py-1.5 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
              >
                分享 <ExternalLink className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
