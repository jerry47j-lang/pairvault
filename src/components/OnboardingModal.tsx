import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Home, Sparkles, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode } from '../types/finance';

const GOAL_PRESETS = [
  { name: '出國放鬆旅行', target: 100000, cover: './goal-kyoto.jpg' },
  { name: '我們的理想小家', target: 1500000, cover: './goal-home.jpg' },
  { name: '6 個月安心預備金', target: 250000, cover: './goal-calm.jpg' },
  { name: '第一桶金里程碑', target: 1000000, cover: './goal-million.jpg' },
];

export const OnboardingModal: React.FC = () => {
  const { state, completeOnboardingDemo, completeOnboardingCustom } = useApp();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [isSolo, setIsSolo] = useState(false);
  const [myName, setMyName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('TWD');
  const [startingBalance, setStartingBalance] = useState(0);
  const [monthlySave, setMonthlySave] = useState(12000);
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [goalName, setGoalName] = useState(GOAL_PRESETS[0].name);
  const [goalTarget, setGoalTarget] = useState(GOAL_PRESETS[0].target);

  const etaText = useMemo(() => {
    const months = Math.max(1, Math.ceil(goalTarget / Math.max(1000, monthlySave)));
    const targetDate = new Date(2026, 11 + months, 1);
    return {
      months,
      year: targetDate.getFullYear(),
      month: targetDate.getMonth() + 1,
    };
  }, [goalTarget, monthlySave]);

  if (state.hasCompletedOnboarding) return null;

  const handleFinish = () => {
    completeOnboardingCustom({
      householdName: isSolo ? `${myName || '我'} 的質感理財` : `${myName || '我'} & ${partnerName || '伴侶'} 的小窩`,
      myName: myName || '我',
      partnerName: partnerName || '伴侶',
      currency,
      startingBalance,
      monthlySaveTarget: monthlySave,
      goalName: goalName.trim() || GOAL_PRESETS[selectedPreset].name,
      goalTarget,
      goalCover: GOAL_PRESETS[selectedPreset].cover,
      isSolo,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[32px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop">
        {/* STEP 0: Value Proposition Hook ("不用天天記帳的質感理財") */}
        {step === 0 && (
          <>
            <div className="relative h-44 w-full overflow-hidden bg-mist-100">
              <img src="./home-hero.jpg" alt="質感理財" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent dark:from-charcoal-900" />
              <span className="absolute left-5 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-extrabold text-charcoal-900 backdrop-blur">
                質感理財 · 從零輕鬆開始
              </span>
            </div>

            <div className="px-6 pb-6 pt-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-charcoal-900 dark:text-white">
                不用天天記帳的質感理財
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
                專為不想被記帳強迫症綁架的人設計——把每月零散的錢，穩穩變成看得到的資產與夢想。
              </p>

              {/* 3 Crystal-Clear Everyday Explanations (5th-grader friendly!) */}
              <div className="mt-4 space-y-2">
                {[
                  ['領薪水先存，剩下隨便花', '先把要存的錢放進夢想，剩下的錢買咖啡、吃飯都不用記帳'],
                  ['月底瞄一眼網銀更新餘額', '直接把銀行現在的餘額填上去覆蓋，再也不用為了差 50 元翻發票'],
                  ['「自己」保密 ×「我們家」一起存', '個人私房錢完全隱藏，家用和夢想兩個人一起存、不用算 AA 帳'],
                ].map(([title, sub]) => (
                  <div
                    key={title}
                    className="flex items-start gap-2.5 rounded-2xl bg-mist-50 px-3.5 py-2.5 dark:bg-charcoal-800/80"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-600 dark:text-emerald-400" />
                    <div>
                      <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                        {title}
                      </div>
                      <div className="text-[11px] text-charcoal-500 dark:text-slate-400">{sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setStep(1)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                15 秒建立我的專屬藍圖（從 0 開始）
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="mt-3 flex items-center justify-between text-[11px] text-charcoal-500">
                <span>資料獨立存在你的裝置，免註冊</span>
                <button
                  onClick={completeOnboardingDemo}
                  className="font-bold text-charcoal-800 underline hover:text-sage-600 dark:text-slate-200"
                >
                  先看範例空間
                </button>
              </div>
            </div>
          </>
        )}

        {/* STEP 1: Solo vs Couple + Real Names (Zero 小明小美!) */}
        {step === 1 && (
          <div className="p-6">
            <div className="flex items-center justify-between text-xs text-charcoal-500">
              <button onClick={() => setStep(0)} className="inline-flex items-center gap-1 font-bold">
                <ArrowLeft className="h-3.5 w-3.5" /> 返回
              </button>
              <span className="font-bold">1 / 3</span>
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-charcoal-900 dark:text-white">
              你想怎麼使用質感理財？
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsSolo(true)}
                className={`rounded-2xl border p-4 text-left transition ${
                  isSolo
                    ? 'border-charcoal-900 bg-mist-100 dark:border-white dark:bg-charcoal-800'
                    : 'border-mist-200 bg-mist-50/70 dark:border-charcoal-700 dark:bg-charcoal-800/40'
                }`}
              >
                <User className="h-5 w-5 text-charcoal-800 dark:text-white" />
                <div className="mt-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                  一個人質感生活
                </div>
                <div className="mt-0.5 text-[11px] text-charcoal-500">專注個人資產與夢想</div>
              </button>

              <button
                type="button"
                onClick={() => setIsSolo(false)}
                className={`rounded-2xl border p-4 text-left transition ${
                  !isSolo
                    ? 'border-charcoal-900 bg-mist-100 dark:border-white dark:bg-charcoal-800'
                    : 'border-mist-200 bg-mist-50/70 dark:border-charcoal-700 dark:bg-charcoal-800/40'
                }`}
              >
                <Home className="h-5 w-5 text-charcoal-800 dark:text-white" />
                <div className="mt-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                  伴侶 / 家人一起
                </div>
                <div className="mt-0.5 text-[11px] text-charcoal-500">個人私密＋共同成長</div>
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <div>
                <label className="block text-xs font-bold text-charcoal-700 dark:text-slate-300">
                  你的稱呼（隨時可在設定修改）
                </label>
                <input
                  value={myName}
                  onChange={(e) => setMyName(e.target.value)}
                  placeholder="例如：Jerry、小安、Ken"
                  className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm text-charcoal-900 outline-none focus:border-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
              </div>

              {!isSolo && (
                <div>
                  <label className="block text-xs font-bold text-charcoal-700 dark:text-slate-300">
                    伴侶或家人的稱呼
                  </label>
                  <input
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="例如：另一半、Tina、家人"
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm text-charcoal-900 outline-none focus:border-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-charcoal-700 dark:text-slate-300">
                  常用幣別
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                >
                  <option value="TWD">NT$ 新台幣 (TWD)</option>
                  <option value="JPY">¥ 日圓 (JPY)</option>
                  <option value="USD">US$ 美元 (USD)</option>
                  <option value="EUR">€ 歐元 (EUR)</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
            >
              下一步：選第一個夢想 <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Pick Visual Dream Card + Starting Point (Default 0!) */}
        {step === 2 && (
          <div className="p-6">
            <div className="flex items-center justify-between text-xs text-charcoal-500">
              <button onClick={() => setStep(1)} className="inline-flex items-center gap-1 font-bold">
                <ArrowLeft className="h-3.5 w-3.5" /> 上一步
              </button>
              <span className="font-bold">2 / 3</span>
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-charcoal-900 dark:text-white">
              下一個最想實現的畫面是？
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {GOAL_PRESETS.map((preset, i) => {
                const active = selectedPreset === i;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setSelectedPreset(i);
                      setGoalName(preset.name);
                      setGoalTarget(preset.target);
                    }}
                    className={`group overflow-hidden rounded-2xl border text-left transition ${
                      active
                        ? 'border-charcoal-900 ring-2 ring-charcoal-900/20 dark:border-white'
                        : 'border-mist-200 dark:border-charcoal-700'
                    }`}
                  >
                    <div className="relative h-20 w-full overflow-hidden">
                      <img src={preset.cover} alt={preset.name} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-charcoal-950/25" />
                      <span className="absolute bottom-2 left-2.5 text-xs font-extrabold text-white">
                        {preset.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-charcoal-500">夢想名稱</label>
                  <input
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-charcoal-500">目標金額</label>
                  <input
                    type="number"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-charcoal-500">
                    目前起點存款（預設 0）
                  </label>
                  <input
                    type="number"
                    value={startingBalance}
                    onChange={(e) => setStartingBalance(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-charcoal-500">
                    每月打算先存下
                  </label>
                  <input
                    type="number"
                    value={monthlySave}
                    onChange={(e) => setMonthlySave(Math.max(1000, Number(e.target.value) || 0))}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep(3)}
              className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
            >
              算出我的夢想藍圖 ✨
            </button>
          </div>
        )}

        {/* STEP 3: INSTANT WOW BLUEPRINT */}
        {step === 3 && (
          <div className="overflow-hidden">
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src={GOAL_PRESETS[selectedPreset].cover}
                alt={goalName}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-charcoal-950/25 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur">
                  <Sparkles className="h-3 w-3" /> 你的專屬質感藍圖
                </div>
                <h2 className="mt-1.5 text-2xl font-extrabold">{goalName}</h2>
              </div>
            </div>

            <div className="p-6">
              <div className="rounded-2xl bg-mist-50 p-4 text-center dark:bg-charcoal-800">
                <div className="text-xs font-semibold text-charcoal-500">
                  只要每月發薪先存 NT${monthlySave.toLocaleString()}
                </div>
                <div className="mt-1 text-2xl font-extrabold text-charcoal-900 dark:text-white">
                  {etaText.year} 年 {etaText.month} 月就能實現
                </div>
                <div className="mt-1 text-xs font-semibold text-sage-600 dark:text-emerald-400">
                  剩下的錢安心花、不用天天記帳 ✨
                </div>
              </div>

              <button
                onClick={handleFinish}
                className="mt-5 w-full rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                進入我的空間，開始變有錢 →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
