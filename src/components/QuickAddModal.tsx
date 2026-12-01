import React, { useEffect, useState } from 'react';
import { Camera, Delete, Keyboard, Lock, Mic, Sparkles, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode, PartnerId, SpaceScope, SplitMode, TxType } from '../types/finance';
import { CURRENCY_RATES_TO_TWD, CURRENCY_SYMBOLS } from '../data/demoData';
import { evaluateSimpleCalc } from '../utils/financeEngine';
import { parseNaturalEntry } from '../utils/aiCfo';

export const QuickAddModal: React.FC = () => {
  const { state, quickAddOpen, quickAddInitialMode, closeQuickAdd, addTransaction, showToast } =
    useApp();

  const [inputMode, setInputMode] = useState<'manual' | 'receipt' | 'voice'>('manual');
  const [scope, setScope] = useState<SpaceScope>('shared');
  const [txType, setTxType] = useState<TxType>('expense');
  const [expr, setExpr] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('TWD');
  const [categoryId, setCategoryId] = useState('food');
  const [merchant, setMerchant] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paidBy, setPaidBy] = useState<PartnerId | 'joint'>('me');
  const [splitMode, setSplitMode] = useState<SplitMode>('income_ratio');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiParsing, setAiParsing] = useState(false);

  useEffect(() => {
    if (quickAddOpen) {
      setInputMode(quickAddInitialMode);
      setScope(state.activeView === 'personal' ? 'personal' : 'shared');
      setPaidBy(state.activeUserId);
      setCurrency(state.household.primaryCurrency);
      setExpr('');
      setMerchant('');
      setAiPrompt('');
      setTxType('expense');
      setCategoryId('food');
    }
  }, [quickAddOpen, quickAddInitialMode, state.activeView, state.activeUserId, state.household.primaryCurrency]);

  if (!quickAddOpen) return null;

  const computedAmount = evaluateSimpleCalc(expr);
  const filteredCats = state.categories
    .filter((c) => c.type === (txType === 'income' ? 'income' : 'expense'))
    .slice(0, 8);

  const handleKey = (k: string) => {
    if (k === 'DEL') {
      setExpr((prev) => prev.slice(0, -1));
      return;
    }
    setExpr((prev) => (prev.length < 16 ? prev + k : prev));
  };

  const handleAiParse = async (sampleText?: string) => {
    const text = (sampleText ?? aiPrompt).trim();
    if (!text) return;
    setAiParsing(true);
    try {
      const parsed = await parseNaturalEntry(text, state);
      if (parsed.amount > 0) setExpr(String(parsed.amount));
      setMerchant(parsed.merchant);
      setCategoryId(parsed.categoryId);
      setScope(parsed.scope);
      setInputMode('manual');
      showToast('✨ AI 已填妥，確認即可記下');
    } finally {
      setAiParsing(false);
    }
  };

  const handleSubmit = () => {
    if (computedAmount <= 0) {
      showToast('請先輸入金額');
      return;
    }
    const cat = state.categories.find((c) => c.id === categoryId);
    const defaultAccount =
      state.accounts.find((a) => a.scope === scope && (scope === 'shared' || a.ownerId === state.activeUserId)) ??
      state.accounts[0];

    const splitRatioMe =
      splitMode === 'equal'
        ? 0.5
        : splitMode === 'income_ratio'
        ? state.household.defaultSplitMeRatio
        : splitMode === 'paid_for_other'
        ? paidBy === 'me'
          ? 0
          : 1
        : 0.5;

    addTransaction({
      ownerId: state.activeUserId,
      paidBy: scope === 'shared' ? paidBy : state.activeUserId,
      accountId: defaultAccount?.id ?? 'acc_shared_pool',
      scope,
      type: txType,
      amount: computedAmount,
      currency,
      exchangeRateSnapshot: CURRENCY_RATES_TO_TWD[currency],
      categoryId,
      date,
      merchant: merchant.trim() || cat?.name || '日常記帳',
      note: '',
      splitMode: scope === 'shared' ? splitMode : undefined,
      splitRatioMe: scope === 'shared' ? splitRatioMe : undefined,
      isSettled: scope === 'shared' && paidBy === 'joint',
    });

    closeQuickAdd();
  };

  const isShared = scope === 'shared';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-obsidian-950/75 backdrop-blur-md sm:items-center sm:p-4 animate-fade-in"
      onClick={closeQuickAdd}
    >
      {/* Ultra-compact zero-scroll modal — fits cleanly inside 680px viewports */}
      <div
        className="w-full max-w-md overflow-hidden rounded-t-[28px] border border-slate-200 bg-white shadow-2xl dark:border-amber-400/20 dark:bg-[#0B101D] sm:rounded-[28px] animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Guard Bar */}
        <div
          className={`flex items-center justify-between px-4 py-2.5 ${
            isShared
              ? 'bg-gradient-to-r from-amber-500/20 via-gold-400/15 to-transparent text-amber-700 dark:text-gold-300'
              : 'bg-gradient-to-r from-indigo-500/20 via-blue-500/10 to-transparent text-indigo-700 dark:text-indigo-300'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setScope('personal')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                !isShared
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Lock className="h-3 w-3" /> 私密
            </button>
            <button
              type="button"
              onClick={() => setScope('shared')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                isShared
                  ? 'ark-gold-btn'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Users className="h-3 w-3" /> 共享
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {(['manual', 'receipt', 'voice'] as const).map((m) => {
              const Icon = m === 'manual' ? Keyboard : m === 'receipt' ? Camera : Mic;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setInputMode(m)}
                  title={m === 'manual' ? '手記' : m === 'receipt' ? '拍收據' : '語音 AI'}
                  className={`rounded-lg p-1.5 transition ${
                    inputMode === m
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-400 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
            <button
              onClick={closeQuickAdd}
              className="ml-1 rounded-full p-1 text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3 p-4">
          {inputMode !== 'manual' ? (
            <div className="space-y-3 py-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gold-500 dark:text-gold-300">
                <Sparkles className="h-3.5 w-3.5" />
                {inputMode === 'receipt' ? '上傳收據或刷卡截圖' : '一句話 AI 記帳'}
              </div>
              {inputMode === 'receipt' && (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-gold-400/40 bg-gold-400/5 py-5 text-xs text-slate-400 hover:bg-gold-400/10">
                  <Camera className="mb-1.5 h-6 w-6 text-gold-400" />
                  <span>點擊拍照或選取截圖</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleAiParse(`全聯採買 865元`);
                    }}
                  />
                </label>
              )}
              <textarea
                rows={2}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="例：跟另一半吃拉麵 640 我先墊"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
              <div className="flex flex-wrap gap-1.5">
                {['跟另一半吃拉麵 640 我先墊', '好市多日用品 1580 共同', '買咖啡豆 480 私密'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleAiParse(s)}
                    className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:border-gold-400 hover:text-gold-500 dark:border-white/10 dark:text-slate-300"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={aiParsing}
                onClick={() => handleAiParse()}
                className="ark-gold-btn w-full rounded-xl py-2.5 text-xs font-extrabold"
              >
                {aiParsing ? '解析中...' : '✨ 自動解析填入'}
              </button>
            </div>
          ) : (
            <>
              {/* Compact Hero Amount Row */}
              <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
                <div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const next = txType === 'expense' ? 'income' : 'expense';
                        setTxType(next);
                        setCategoryId(next === 'income' ? 'salary' : 'food');
                      }}
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                        txType === 'expense'
                          ? 'bg-rose-500/15 text-rose-500'
                          : 'bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {txType === 'expense' ? '支出 ⇄' : '收入 ⇄'}
                    </button>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                      className="bg-transparent text-[11px] font-bold text-slate-400 outline-none"
                    >
                      <option value="TWD" className="text-slate-900">TWD</option>
                      <option value="JPY" className="text-slate-900">JPY</option>
                      <option value="USD" className="text-slate-900">USD</option>
                    </select>
                    {(expr.includes('+') || expr.includes('-')) && (
                      <span className="font-mono text-[11px] text-slate-400">{expr}</span>
                    )}
                  </div>
                  <div className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">
                    {CURRENCY_SYMBOLS[currency]}{' '}
                    {computedAmount > 0 ? computedAmount.toLocaleString('zh-TW') : '0'}
                  </div>
                </div>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:bg-obsidian-850 dark:text-slate-300"
                />
              </div>

              {/* 4x2 Compact Category Grid */}
              <div className="grid grid-cols-4 gap-1.5">
                {filteredCats.map((cat) => {
                  const active = categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`flex items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition ${
                        active
                          ? isShared
                            ? 'ark-gold-btn'
                            : 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/10'
                      }`}
                    >
                      <span>{cat.emoji}</span>
                      <span className="truncate">{cat.name.slice(0, 2)}</span>
                    </button>
                  );
                })}
              </div>

              {/* Single-line Shared Split Strip + Merchant */}
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                  placeholder="品項 / 商家（選填）"
                  className="min-w-[120px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-gold-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                />
                {isShared && txType === 'expense' && (
                  <>
                    <select
                      value={paidBy}
                      onChange={(e) => setPaidBy(e.target.value as PartnerId | 'joint')}
                      className="rounded-xl border border-gold-400/30 bg-gold-400/10 px-2 py-1.5 text-[11px] font-bold text-amber-700 dark:bg-obsidian-850 dark:text-gold-300"
                    >
                      <option value="me">{state.partners.me.name}先付</option>
                      <option value="partner">{state.partners.partner.name}先付</option>
                      <option value="joint">公基金</option>
                    </select>
                    {paidBy !== 'joint' && (
                      <select
                        value={splitMode}
                        onChange={(e) => setSplitMode(e.target.value as SplitMode)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-bold text-slate-700 dark:border-white/10 dark:bg-obsidian-850 dark:text-slate-200"
                      >
                        <option value="income_ratio">
                          {Math.round(state.household.defaultSplitMeRatio * 100)}/
                          {Math.round((1 - state.household.defaultSplitMeRatio) * 100)}
                        </option>
                        <option value="equal">50/50</option>
                        <option value="paid_for_other">全額代墊</option>
                      </select>
                    )}
                  </>
                )}
              </div>

              {/* Compact Calculator Keypad (Fits cleanly in 680px!) */}
              <div className="grid grid-cols-4 gap-1.5">
                {['7', '8', '9', 'DEL', '4', '5', '6', '+', '1', '2', '3', '-', '00', '0', '.'].map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleKey(key)}
                      className="flex h-10 items-center justify-center rounded-xl border border-slate-200/70 bg-slate-100 text-sm font-bold text-slate-900 transition hover:bg-slate-200 active:scale-95 dark:border-white/10 dark:bg-[#161F33] dark:text-white dark:hover:bg-[#1E2942]"
                    >
                      {key === 'DEL' ? <Delete className="h-4 w-4" /> : key}
                    </button>
                  )
                )}
                <button
                  type="button"
                  onClick={handleSubmit}
                  className={`flex h-10 items-center justify-center rounded-xl text-xs font-extrabold transition active:scale-95 ${
                    isShared ? 'ark-gold-btn' : 'bg-indigo-600 text-white hover:bg-indigo-500'
                  }`}
                >
                  ✓ 記下
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
