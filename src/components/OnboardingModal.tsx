import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Home, Sparkles, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode } from '../types/finance';
import { GuideBubble } from './GuideBubble';
import { parseNumericInput, sanitizeNumericInput } from '../utils/numberInput';

interface GoalPreset {
  id: string;
  name: string;
  target: number | null;
  sublabel: string;
  cover: string;
}

function getGoalPresets(isSolo: boolean): GoalPreset[] {
  return [
    { id: 'travel', name: '旅行探索基金', target: 100000, sublabel: '參考 100,000（可自訂）', cover: './lineart-travel.png' },
    { id: 'home', name: '理想小家基金', target: 1500000, sublabel: '參考 1,500,000（可自訂）', cover: './lineart-home.png' },
    {
      id: 'emergency',
      name: isSolo ? '個人儲蓄預備金' : '家庭安心預備金',
      target: null,
      sublabel: '不限月份・金額自訂',
      cover: './lineart-savings.png',
    },
    { id: 'milestone', name: '第一桶金里程碑', target: 1000000, sublabel: '參考 1,000,000（可自訂）', cover: './lineart-milestone.png' },
  ];
}

/**
 * V18 "邊聊邊設定，邊做邊懂" 4-Step Conversational Onboarding
 * All numeric fields use clean string-backed inputs so users can backspace to empty freely
 * without ever getting stuck at 0 or 1000.
 */
export const OnboardingModal: React.FC = () => {
  const { state, completeOnboardingDemo, completeOnboardingCustom } = useApp();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isSolo, setIsSolo] = useState(false);
  const [myName, setMyName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('TWD');
  const [startingBalanceStr, setStartingBalanceStr] = useState('');
  const [monthlySaveStr, setMonthlySaveStr] = useState('10000');
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [goalName, setGoalName] = useState('旅行探索基金');
  const [goalTargetStr, setGoalTargetStr] = useState('100000');

  const presets = useMemo(() => getGoalPresets(isSolo), [isSolo]);
  const startingBalance = parseNumericInput(startingBalanceStr);
  const goalTarget = parseNumericInput(goalTargetStr);
  const monthlySave = parseNumericInput(monthlySaveStr);

  const eta = useMemo(() => {
    const safeTarget = Math.max(100, goalTarget || 100000);
    const safeMonthly = Math.max(100, monthlySave || 5000);
    const months = Math.max(1, Math.ceil(safeTarget / safeMonthly));
    const now = new Date();
    const targetDate = new Date(now.getFullYear(), now.getMonth() + months, 1);
    return {
      months,
      year: targetDate.getFullYear(),
      month: targetDate.getMonth() + 1,
    };
  }, [goalTarget, monthlySave]);

  if (state.hasCompletedOnboarding) return null;

  const displayName = myName.trim() || '你';
  const displayPartner = partnerName.trim() || '伴侶';
  const activePreset = presets[selectedPreset] ?? presets[0];
  const displayGoal = goalName.trim() || activePreset.name;

  const handleModeChange = (nextSolo: boolean) => {
    setIsSolo(nextSolo);
    if (selectedPreset === 2 && (goalName === '個人儲蓄預備金' || goalName === '家庭安心預備金')) {
      setGoalName(nextSolo ? '個人儲蓄預備金' : '家庭安心預備金');
    }
  };

  const handleFinish = () => {
    completeOnboardingCustom({
      householdName: isSolo
        ? `${myName.trim() || '我'} 的質感理財`
        : `${myName.trim() || '我'} & ${displayPartner} 的小窩`,
      myName: myName.trim() || '我',
      partnerName: displayPartner,
      currency,
      startingBalance,
      monthlySaveTarget: Math.max(100, monthlySave || 5000),
      goalName: displayGoal,
      goalTarget: Math.max(100, goalTarget || 100000),
      goalCover: activePreset.cover,
      isSolo,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[32px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop">
        {/* Top Progress Header */}
        <div className="border-b border-mist-200/80 px-6 pb-4 pt-5 dark:border-charcoal-800">
          <div className="flex items-center justify-between text-[11px] font-bold text-charcoal-500">
            <span>質感理財 · 邊聊邊設定</span>
            <span className="tabular-nums">第 {step} / 4 步</span>
          </div>
          <div className="mt-2.5 grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s <= step
                    ? 'bg-charcoal-900 dark:bg-white'
                    : 'bg-mist-200 dark:bg-charcoal-700'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* STEP 1: Wallet Mode + Names (Teaches 自己 vs 我們家 live!) */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div className="overflow-hidden rounded-2xl bg-[#F6F5F1] px-4 py-3 dark:bg-charcoal-800/60">
                <img
                  src="./lineart-duo.png"
                  alt="日系極簡線條人物"
                  className="mx-auto h-32 w-full object-contain dark:invert"
                />
              </div>

              <GuideBubble
                message={
                  isSolo ? (
                    <>
                      嗨！選<strong>「一個人用」</strong>時，畫面會自動藏起伴侶和分帳按鈕，給你最純粹安靜的個人理財空間！
                    </>
                  ) : (
                    <>
                      嗨！選<strong>「一起用」</strong>會幫你分好兩個錢包：<strong>「自己」完全保密</strong>，<strong>「我們家」一起存夢想</strong>，不用算 AA 帳！
                    </>
                  )
                }
                subtext="隨時都可以在設定裡自由切換，資料只存在你自己的裝置上。"
              />

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleModeChange(true)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    isSolo
                      ? 'border-charcoal-900 bg-mist-100 ring-1 ring-charcoal-900 dark:border-white dark:bg-charcoal-800'
                      : 'border-mist-200 bg-mist-50/70 hover:bg-mist-100/60 dark:border-charcoal-700 dark:bg-charcoal-800/40'
                  }`}
                >
                  <User className="h-5 w-5 text-charcoal-800 dark:text-white" />
                  <div className="mt-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                    一個人用
                  </div>
                  <div className="mt-0.5 text-[11px] text-charcoal-500">純粹專注個人存款</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleModeChange(false)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    !isSolo
                      ? 'border-charcoal-900 bg-mist-100 ring-1 ring-charcoal-900 dark:border-white dark:bg-charcoal-800'
                      : 'border-mist-200 bg-mist-50/70 hover:bg-mist-100/60 dark:border-charcoal-700 dark:bg-charcoal-800/40'
                  }`}
                >
                  <Home className="h-5 w-5 text-charcoal-800 dark:text-white" />
                  <div className="mt-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                    伴侶 / 家人一起
                  </div>
                  <div className="mt-0.5 text-[11px] text-charcoal-500">個人保密＋共同成長</div>
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-700 dark:text-slate-300">
                    怎麼稱呼你？（之後隨時可改）
                  </label>
                  <input
                    value={myName}
                    onChange={(e) => setMyName(e.target.value)}
                    placeholder="例如：Jerry、小安、Ken"
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm font-bold text-charcoal-900 outline-none focus:border-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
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
                      className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm font-bold text-charcoal-900 outline-none focus:border-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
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
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                下一步：設定目前存款 <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-between pt-1 text-[11px] text-charcoal-500">
                <span>免註冊 · 本機自動存檔</span>
                <button
                  type="button"
                  onClick={completeOnboardingDemo}
                  className="font-bold text-charcoal-800 underline hover:text-sage-600 dark:text-slate-200"
                >
                  或先逛逛範例空間
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Starting Bank Balance (Teaches 起跑點存款 ≠ 本月收入!) */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <GuideBubble
                message={
                  startingBalance > 0 ? (
                    <>
                      太好了！我們會把 <strong>{currency} {startingBalance.toLocaleString()}</strong> 當成你的起跑點總資產，<strong>不會誤算成這個月的薪水</strong>喔！
                    </>
                  ) : (
                    <>
                      瞄一眼網銀現在大概有多少存款填進來吧（先填 <strong>0</strong> 開始也完全沒問題）！
                    </>
                  )
                }
                subtext="以後月底只要打開網銀把數字直接覆蓋更新，完全不用為了差 50 元翻發票。"
              />

              <div>
                <label className="block text-xs font-bold text-charcoal-700 dark:text-slate-300">
                  目前手邊銀行＋現金大約總額（預設 0）
                </label>
                <div className="relative mt-1.5">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-charcoal-500">
                    {currency}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={startingBalanceStr}
                    onChange={(e) => setStartingBalanceStr(sanitizeNumericInput(e.target.value))}
                    placeholder="0（可直接輸入，例如 350000）"
                    className="w-full rounded-2xl border border-mist-300 bg-mist-50 py-3 pl-12 pr-14 text-xl font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-800 dark:text-white"
                  />
                  {startingBalanceStr !== '' && (
                    <button
                      type="button"
                      onClick={() => setStartingBalanceStr('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-mist-200 px-2 py-0.5 text-[10px] font-bold text-charcoal-600 hover:bg-mist-300 dark:bg-charcoal-700 dark:text-slate-300"
                    >
                      清空
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: '從 0 開始', val: 0, reset: true },
                  { label: '+1 萬', val: 10000, reset: false },
                  { label: '+5 萬', val: 50000, reset: false },
                  { label: '+10 萬', val: 100000, reset: false },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() =>
                      setStartingBalanceStr((prev) =>
                        chip.reset ? '' : String(parseNumericInput(prev) + chip.val)
                      )
                    }
                    className="rounded-xl border border-mist-200 bg-mist-50 py-2 text-[11px] font-bold text-charcoal-700 hover:border-charcoal-900 hover:bg-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center justify-center gap-1 rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 text-xs font-bold text-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> 上一步
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3 text-sm font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
                >
                  下一步：挑第一個夢想 <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Pick Dream Goal + Live ETA Feedback */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <GuideBubble
                message={
                  goalTarget > 0 && monthlySave > 0 ? (
                    <>
                      有畫面存錢才不會無聊！照你每月存 <strong>{monthlySave.toLocaleString()}</strong> 的節奏，預計{' '}
                      <strong className="text-sage-600 dark:text-emerald-400">
                        {eta.year} 年 {eta.month} 月（約 {eta.months} 個月）
                      </strong>
                      就能實現「{displayGoal}」囉！
                    </>
                  ) : (
                    <>
                      填入你心裡最踏實的<strong>目標總金額</strong>與<strong>每月想存的數字</strong>，我會立刻幫你算出達標月份！
                    </>
                  )
                }
                subtext="金額都可以自由刪空重打，以後隨時都能再調整。"
              />

              <div className="grid grid-cols-2 gap-2.5">
                {presets.map((preset, i) => {
                  const active = selectedPreset === i;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(i);
                        setGoalName(preset.name);
                        setGoalTargetStr(preset.target !== null ? String(preset.target) : '');
                      }}
                      className={`group overflow-hidden rounded-2xl border text-left transition ${
                        active
                          ? 'border-charcoal-900 ring-2 ring-charcoal-900/20 dark:border-white'
                          : 'border-mist-200 dark:border-charcoal-700'
                      }`}
                    >
                      <div className="h-20 w-full overflow-hidden bg-[#F3F1EC] p-1">
                        <img
                          src={preset.cover}
                          alt={preset.name}
                          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-2.5">
                        <div className="truncate text-xs font-extrabold text-charcoal-900 dark:text-white">
                          {preset.name}
                        </div>
                        <div className="text-[10px] font-semibold text-sage-600 dark:text-emerald-400">
                          {preset.sublabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <label className="text-[11px] font-bold text-charcoal-500">夢想名稱（可自訂）</label>
                  <input
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    placeholder="輸入你想存的目標名稱"
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-charcoal-500">目標總金額（可自由清空）</label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={goalTargetStr}
                      onChange={(e) => setGoalTargetStr(sanitizeNumericInput(e.target.value))}
                      placeholder="例如 150000"
                      className="w-full rounded-xl border border-mist-200 bg-mist-50 py-2 pl-3 pr-11 text-xs font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                    />
                    {goalTargetStr !== '' && (
                      <button
                        type="button"
                        onClick={() => setGoalTargetStr('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-mist-200 px-1.5 py-0.5 text-[9px] font-bold text-charcoal-600 hover:bg-mist-300 dark:bg-charcoal-700 dark:text-slate-300"
                      >
                        清空
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-charcoal-500">預計每月存多少</label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={monthlySaveStr}
                      onChange={(e) => setMonthlySaveStr(sanitizeNumericInput(e.target.value))}
                      placeholder="例如 5000"
                      className="w-full rounded-xl border border-mist-200 bg-mist-50 py-2 pl-3 pr-11 text-xs font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                    />
                    {monthlySaveStr !== '' && (
                      <button
                        type="button"
                        onClick={() => setMonthlySaveStr('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-mist-200 px-1.5 py-0.5 text-[9px] font-bold text-charcoal-600 hover:bg-mist-300 dark:bg-charcoal-700 dark:text-slate-300"
                      >
                        清空
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center justify-center gap-1 rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 text-xs font-bold text-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> 上一步
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3 text-sm font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
                >
                  看我的專屬藍圖 <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Final Blueprint Summary + Enter Ready-to-Use Home! */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in">
              <GuideBubble
                message={
                  <>
                    太棒了，<strong>{displayName}</strong>！你的專屬空間已經準備完成。進去後完全不用天天記帳，有大筆開銷點「+」、月底更新餘額就好，哪裡不懂點旁邊的 <strong>「?」</strong> 我隨時都在！
                  </>
                }
              />

              <div className="overflow-hidden rounded-[24px] border border-mist-200 bg-white dark:border-charcoal-700 dark:bg-charcoal-800/70">
                <div className="grid grid-cols-12 items-center bg-[#F6F5F1] px-5 py-4 dark:bg-charcoal-800">
                  <div className="col-span-7 pr-2">
                    <div className="inline-flex items-center gap-1 text-[10px] font-extrabold text-sage-600 dark:text-emerald-400">
                      <Sparkles className="h-3 w-3" /> 你的第一個夢想
                    </div>
                    <div className="mt-1 text-base font-extrabold text-charcoal-900 dark:text-white">
                      {displayGoal}
                    </div>
                  </div>
                  <div className="col-span-5 flex items-center justify-center">
                    <img
                      src={activePreset.cover}
                      alt={displayGoal}
                      className="h-20 w-full object-contain dark:invert"
                    />
                  </div>
                </div>

                <div className="divide-y divide-mist-200/80 px-4 py-1 text-xs dark:divide-charcoal-700">
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-charcoal-500">使用模式</span>
                    <span className="font-extrabold text-charcoal-900 dark:text-white">
                      {isSolo ? `${displayName}（個人純粹模式）` : `${displayName} & ${displayPartner}（個人＋家）`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-charcoal-500">起跑點總資產</span>
                    <span className="font-extrabold tabular-nums text-charcoal-900 dark:text-white">
                      {currency} {startingBalance.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-charcoal-500">預計達標時間</span>
                    <span className="font-extrabold text-sage-600 dark:text-emerald-400">
                      {eta.year} 年 {eta.month} 月（約 {eta.months} 個月）
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center justify-center gap-1 rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 text-xs font-bold text-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> 修改
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-charcoal-800 active:scale-[0.98] dark:bg-white dark:text-charcoal-900"
                >
                  <CheckCircle2 className="h-4 w-4" /> 進入我的質感理財空間
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
