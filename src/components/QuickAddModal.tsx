import React, { useEffect, useRef, useState } from 'react';
import { Camera, Delete, Home, Keyboard, Mic, MicOff, Sparkles, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode, PartnerId, SpaceScope, SplitMode, TxType } from '../types/finance';
import { CURRENCY_RATES_TO_TWD, CURRENCY_SYMBOLS } from '../data/demoData';
import { evaluateSimpleCalc } from '../utils/financeEngine';
import { parseNaturalEntry } from '../utils/aiCfo';
import { playNumpadKey, playPebblePop, playToggleSwitch } from '../utils/soundFx';

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export const QuickAddModal: React.FC = () => {
  const {
    state,
    quickAddOpen,
    quickAddInitialMode,
    quickAddPresetDate,
    quickAddPresetType,
    closeQuickAdd,
    addTransaction,
    showToast,
  } = useApp();

  const [inputMode, setInputMode] = useState<'manual' | 'receipt' | 'voice'>('manual');
  const [scope, setScope] = useState<SpaceScope>('shared');
  const [txType, setTxType] = useState<TxType>('expense');
  const [expr, setExpr] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('TWD');
  const [categoryId, setCategoryId] = useState('food');
  const [merchant, setMerchant] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paidBy, setPaidBy] = useState<PartnerId | 'joint'>('me');
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [customMePct, setCustomMePct] = useState(60);

  // Real Web Speech API Voice Recognition state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiParsing, setAiParsing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    setMicSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
  }, []);

  useEffect(() => {
    if (quickAddOpen) {
      setInputMode(quickAddInitialMode);
      setScope(
        state.household.isSoloMode || state.activeView === 'personal' ? 'personal' : 'shared'
      );
      setPaidBy(state.activeUserId);
      setDate(quickAddPresetDate ?? new Date().toISOString().slice(0, 10));
      setCurrency(state.household.primaryCurrency);
      setExpr('');
      setMerchant('');
      setAiPrompt('');
      const initialType = quickAddPresetType ?? 'expense';
      setTxType(initialType);
      setCategoryId(initialType === 'income' ? 'salary' : 'food');
      setSplitMode('equal');
      setCustomMePct(Math.round(state.household.defaultSplitMeRatio * 100));
    } else if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
    }
  }, [
    quickAddOpen,
    quickAddInitialMode,
    state.activeView,
    state.activeUserId,
    state.household.primaryCurrency,
    state.household.defaultSplitMeRatio,
  ]);

  if (!quickAddOpen) return null;

  const computedAmount = evaluateSimpleCalc(expr);
  const filteredCats = state.categories
    .filter((c) => c.type === (txType === 'income' ? 'income' : 'expense'))
    .slice(0, 8);

  const handleKey = (k: string) => {
    playNumpadKey(k);
    if (k === 'DEL') {
      setExpr((prev) => prev.slice(0, -1));
      return;
    }
    setExpr((prev) => (prev.length < 16 ? prev + k : prev));
  };

  const toggleLiveMic = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('此瀏覽器不支援即時語音，建議改用 Chrome / Safari 或直接輸入文字');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'zh-TW';
      rec.continuous = false;
      rec.interimResults = true;
      recognitionRef.current = rec;

      rec.onresult = (event) => {
        let transcript = '';
        let finalReached = false;
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
          if (event.results[i].isFinal) finalReached = true;
        }
        setAiPrompt(transcript);
        if (finalReached && transcript.trim()) {
          void handleAiParse(transcript);
        }
      };

      rec.onerror = (ev) => {
        setIsListening(false);
        if (ev.error === 'not-allowed') {
          showToast('請在瀏覽器網址列允許「麥克風權限」即可說話記帳');
        } else {
          showToast('語音辨識未收到聲音，請再點一次麥克風試試');
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
      showToast('無法啟動麥克風，請確認瀏覽器權限設定');
    }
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
      showToast('✨ 語音已自動填入金額與分類，確認即可完成！');
    } finally {
      setAiParsing(false);
    }
  };

  const effectiveRatioMe =
    splitMode === 'equal'
      ? 0.5
      : splitMode === 'custom'
      ? customMePct / 100
      : splitMode === 'paid_for_other'
      ? paidBy === 'me'
        ? 0
        : 1
      : 0.5;

  const handleSubmit = () => {
    if (computedAmount <= 0) {
      showToast('請先點下方數字輸入金額');
      return;
    }
    const cat = state.categories.find((c) => c.id === categoryId);
    const defaultAccount =
      state.accounts.find((a) => a.scope === scope && (scope === 'shared' || a.ownerId === state.activeUserId)) ??
      state.accounts[0];

    addTransaction({
      ownerId: state.activeUserId,
      paidBy: scope === 'shared' ? paidBy : state.activeUserId,
      accountId: defaultAccount?.id ?? 'acc_shared_zero',
      scope,
      type: txType,
      amount: computedAmount,
      currency,
      exchangeRateSnapshot: CURRENCY_RATES_TO_TWD[currency],
      categoryId,
      date,
      merchant: merchant.trim() || cat?.name || '日常開銷',
      note: '',
      splitMode: scope === 'shared' ? splitMode : undefined,
      splitRatioMe: scope === 'shared' ? effectiveRatioMe : undefined,
      isSettled: scope === 'shared' && paidBy === 'joint',
    });

    closeQuickAdd();
  };

  const isShared = scope === 'shared';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-charcoal-950/50 backdrop-blur-md sm:items-center sm:p-4 animate-fade-in"
      onClick={closeQuickAdd}
    >
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-[30px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 sm:rounded-[30px] animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clear Step Header: Scope (hidden in solo mode!) + Input Mode Switch */}
        <div className="flex items-center justify-between border-b border-mist-200 bg-mist-50 px-4 py-3 dark:border-charcoal-800 dark:bg-charcoal-800/70">
          {state.household.isSoloMode ? (
            <div className="grid grid-cols-2 gap-1 rounded-full bg-mist-200/80 p-1 dark:bg-charcoal-900">
              <button
                type="button"
                onClick={() => {
                  playToggleSwitch(false);
                  setTxType('expense');
                  setCategoryId('food');
                }}
                className={`rounded-full px-4 py-1 text-xs font-extrabold whitespace-nowrap transition ${
                  txType === 'expense'
                    ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                    : 'text-charcoal-600 dark:text-slate-400'
                }`}
              >
                支出
              </button>
              <button
                type="button"
                onClick={() => {
                  playToggleSwitch(true);
                  setTxType('income');
                  setCategoryId('salary');
                }}
                className={`rounded-full px-4 py-1 text-xs font-extrabold whitespace-nowrap transition ${
                  txType === 'income'
                    ? 'bg-sage-600 text-white dark:bg-emerald-500 dark:text-charcoal-950'
                    : 'text-charcoal-600 dark:text-slate-400'
                }`}
              >
                收入
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1 rounded-full bg-mist-200/80 p-1 dark:bg-charcoal-900">
              <button
                type="button"
                onClick={() => setScope('personal')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap transition ${
                  !isShared
                    ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                    : 'text-charcoal-600 dark:text-slate-400'
                }`}
              >
                <User className="h-3 w-3" /> 記在自己
              </button>
              <button
                type="button"
                onClick={() => setScope('shared')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap transition ${
                  isShared
                    ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                    : 'text-charcoal-600 dark:text-slate-400'
                }`}
              >
                <Home className="h-3 w-3" /> 記在我們家
              </button>
            </div>
          )}

          <div className="flex items-center gap-1">
            {(['manual', 'voice', 'receipt'] as const).map((m) => {
              const Icon = m === 'manual' ? Keyboard : m === 'receipt' ? Camera : Mic;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setInputMode(m)}
                  title={m === 'manual' ? '手動輸入' : m === 'voice' ? '麥克風語音記帳' : '拍收據'}
                  className={`rounded-lg p-1.5 transition ${
                    inputMode === m
                      ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                      : 'text-charcoal-500 hover:bg-mist-200 dark:text-slate-400 dark:hover:bg-charcoal-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
            <button
              onClick={closeQuickAdd}
              className="ml-1 rounded-full p-1 text-charcoal-500 hover:bg-mist-200 dark:hover:bg-charcoal-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3 p-4">
          {inputMode !== 'manual' ? (
            <div className="space-y-3 py-1">
              {inputMode === 'voice' ? (
                <div className="flex flex-col items-center rounded-2xl border border-mist-200 bg-mist-50 px-4 py-5 text-center dark:border-charcoal-700 dark:bg-charcoal-800">
                  <button
                    type="button"
                    onClick={toggleLiveMic}
                    className={`flex h-16 w-16 items-center justify-center rounded-full shadow-md transition active:scale-95 ${
                      isListening
                        ? 'animate-pulse bg-clay-500 text-white ring-8 ring-clay-500/20'
                        : 'bg-charcoal-900 text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900'
                    }`}
                  >
                    {isListening ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
                  </button>
                  <div className="mt-3 text-xs font-extrabold text-charcoal-900 dark:text-white">
                    {isListening ? '正在聆聽... 說完自動幫你填好' : '點麥克風直接說話（免安裝任何軟體）'}
                  </div>
                  <p className="mt-0.5 text-[11px] text-charcoal-500 dark:text-slate-400">
                    {micSupported
                      ? '內建手機 / 電腦瀏覽器中文語音辨識，直接講「吃拉麵 640 共同」即可'
                      : '此瀏覽器不支援語音 API，請改用 Chrome / Safari 或直接下方打字'}
                  </p>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-mist-300 bg-mist-50 py-5 text-xs text-charcoal-500 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800">
                  <Camera className="mb-1.5 h-6 w-6 text-charcoal-600 dark:text-slate-300" />
                  <span>點擊拍照或上傳收據</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleAiParse('全聯採買日用品 865元 共同');
                    }}
                  />
                </label>
              )}

              <textarea
                rows={2}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="語音辨識結果會顯示在這裡，也可直接輸入一句話..."
                className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              />

              <div className="flex flex-wrap gap-1.5">
                {['吃拉麵 640 共同', '好市多日用品 1580 家裡用', '買咖啡豆 480 自己'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void handleAiParse(s)}
                    className="rounded-full border border-mist-200 bg-mist-50 px-2.5 py-1 text-[11px] font-medium text-charcoal-600 hover:border-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-300"
                  >
                    試試：「{s}」
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={aiParsing}
                onClick={() => void handleAiParse()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-charcoal-900 py-2.5 text-xs font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {aiParsing ? '解析中...' : '解析並填入帳本'}
              </button>
            </div>
          ) : (
            <>
              {/* Step ②: Clear Expense / Income Pill (in couple mode) + Amount Display */}
              {!state.household.isSoloMode && (
                <div className="grid grid-cols-2 gap-1 rounded-2xl bg-mist-100 p-1 dark:bg-charcoal-800">
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('expense');
                      setCategoryId('food');
                    }}
                    className={`rounded-xl py-1.5 text-xs font-extrabold transition ${
                      txType === 'expense'
                        ? 'bg-charcoal-900 text-white shadow-sm dark:bg-white dark:text-charcoal-900'
                        : 'text-charcoal-500 dark:text-slate-400'
                    }`}
                  >
                    支出
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('income');
                      setCategoryId('salary');
                    }}
                    className={`rounded-xl py-1.5 text-xs font-extrabold transition ${
                      txType === 'income'
                        ? 'bg-sage-600 text-white shadow-sm dark:bg-emerald-500 dark:text-charcoal-950'
                        : 'text-charcoal-500 dark:text-slate-400'
                    }`}
                  >
                    收入
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between rounded-2xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 dark:border-charcoal-700 dark:bg-charcoal-800">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[11px] font-extrabold ${
                        txType === 'expense'
                          ? 'text-clay-500 dark:text-rose-300'
                          : 'text-sage-600 dark:text-emerald-300'
                      }`}
                    >
                      {txType === 'expense' ? '本次支出' : '本次收入'}
                    </span>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                      className="bg-transparent text-[11px] font-bold text-charcoal-500 outline-none dark:text-slate-300"
                    >
                      <option value="TWD">TWD</option>
                      <option value="JPY">JPY</option>
                      <option value="USD">USD</option>
                    </select>
                    {(expr.includes('+') || expr.includes('-')) && (
                      <span className="font-mono text-[11px] text-charcoal-500">{expr}</span>
                    )}
                  </div>
                  <div className="mt-0.5 text-2xl font-extrabold tracking-tight text-charcoal-900 tabular-nums dark:text-white">
                    {CURRENCY_SYMBOLS[currency]}{' '}
                    {computedAmount > 0 ? computedAmount.toLocaleString('zh-TW') : '0'}
                  </div>
                </div>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-lg border border-mist-200 bg-white px-2 py-1 text-[11px] font-semibold text-charcoal-700 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-slate-200"
                />
              </div>

              {/* Step ③: Categories */}
              <div className="grid grid-cols-4 gap-1.5">
                {filteredCats.map((cat, idx) => {
                  const active = categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        playPebblePop(idx);
                        setCategoryId(cat.id);
                      }}
                      className={`flex items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition ${
                        active
                          ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                          : 'bg-mist-100 text-charcoal-700 hover:bg-mist-200 dark:bg-charcoal-800 dark:text-slate-300'
                      }`}
                    >
                      <span>{cat.emoji}</span>
                      <span className="truncate">{cat.name.slice(0, 2)}</span>
                    </button>
                  );
                })}
              </div>

              {/* Merchant + Crystal-Clear Non-Duplicate Split Options */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    placeholder="品項 / 商家（選填）"
                    className="min-w-[120px] flex-1 rounded-xl border border-mist-200 bg-mist-50 px-3 py-1.5 text-xs text-charcoal-900 outline-none focus:border-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                  {isShared && txType === 'expense' && (
                    <>
                      <select
                        value={paidBy}
                        onChange={(e) => setPaidBy(e.target.value as PartnerId | 'joint')}
                        className="rounded-xl border border-mist-200 bg-mist-100 px-2 py-1.5 text-[11px] font-bold text-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                      >
                        <option value="me">{state.partners.me.name}先付</option>
                        <option value="partner">{state.partners.partner.name}先付</option>
                        <option value="joint">公基金直接扣</option>
                      </select>
                      {paidBy !== 'joint' && (
                        <select
                          value={splitMode}
                          onChange={(e) => setSplitMode(e.target.value as SplitMode)}
                          className="rounded-xl border border-mist-200 bg-mist-50 px-2 py-1.5 text-[11px] font-bold text-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                        >
                          <option value="equal">平分 (50/50)</option>
                          <option value="custom">自訂比例...</option>
                          <option value="paid_for_other">幫對方全額代墊</option>
                        </select>
                      )}
                    </>
                  )}
                </div>

                {/* Live Custom Ratio Slider whenever user chooses 自訂比例 */}
                {isShared && txType === 'expense' && paidBy !== 'joint' && splitMode === 'custom' && (
                  <div className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-[11px] dark:border-charcoal-700 dark:bg-charcoal-800">
                    <div className="flex items-center justify-between font-bold text-charcoal-800 dark:text-slate-200">
                      <span>
                        {state.partners.me.name} {customMePct}%
                        {computedAmount > 0 && ` ($${Math.round((computedAmount * customMePct) / 100).toLocaleString()})`}
                      </span>
                      <span>
                        {state.partners.partner.name} {100 - customMePct}%
                        {computedAmount > 0 && ` ($${Math.round((computedAmount * (100 - customMePct)) / 100).toLocaleString()})`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={90}
                      step={5}
                      value={customMePct}
                      onChange={(e) => setCustomMePct(Number(e.target.value))}
                      className="mt-1.5 w-full accent-charcoal-900 dark:accent-white"
                    />
                  </div>
                )}
              </div>

              {/* Compact Keypad */}
              <div className="grid grid-cols-4 gap-1.5">
                {['7', '8', '9', 'DEL', '4', '5', '6', '+', '1', '2', '3', '-', '00', '0', '.'].map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleKey(key)}
                      className="flex h-10 items-center justify-center rounded-xl border border-mist-200/80 bg-mist-50 text-sm font-bold text-charcoal-900 transition hover:bg-mist-200 active:scale-95 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white dark:hover:bg-charcoal-700"
                    >
                      {key === 'DEL' ? <Delete className="h-4 w-4" /> : key}
                    </button>
                  )
                )}
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex h-10 items-center justify-center rounded-xl bg-charcoal-900 text-xs font-extrabold text-white transition hover:bg-charcoal-800 active:scale-95 dark:bg-white dark:text-charcoal-900"
                >
                  ✓ 完成
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
