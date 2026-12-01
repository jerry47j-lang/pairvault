import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Home, Scale, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode } from '../types/finance';
import { SHARE_ARK_URL } from '../data/demoData';

type LifeStyleMode = 'solo' | 'pool' | 'split';

export const OnboardingModal: React.FC = () => {
  const { state, completeOnboardingDemo, completeOnboardingCustom } = useApp();
  const [step, setStep] = useState<'welcome' | 'setup'>('welcome');
  const [lifeMode, setLifeMode] = useState<LifeStyleMode>('split');
  const [householdName, setHouseholdName] = useState('我們的小窩');
  const [myName, setMyName] = useState('我');
  const [partnerName, setPartnerName] = useState('家人 / 伴侶');
  const [currency, setCurrency] = useState<CurrencyCode>('TWD');
  const [sharedBudget, setSharedBudget] = useState(32000);
  const [splitMeRatio, setSplitMeRatio] = useState(50);
  const [goalName, setGoalName] = useState('京都秋季旅行');
  const [goalTarget, setGoalTarget] = useState(120000);

  if (state.hasCompletedOnboarding) return null;

  const handleStartCustom = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboardingCustom({
      householdName: lifeMode === 'solo' ? `${myName} 的質感生活` : householdName,
      myName,
      partnerName: lifeMode === 'solo' ? '家人' : partnerName,
      currency,
      sharedBudget,
      goalName,
      goalTarget,
      splitMeRatio: splitMeRatio / 100,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/50 p-4 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg overflow-hidden rounded-[32px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop">
        {step === 'welcome' ? (
          <>
            {/* Editorial Cozy Home Illustration Header */}
            <div className="relative h-44 w-full overflow-hidden bg-mist-100 sm:h-48">
              <img
                src="./home-hero.jpg"
                alt="質感理財"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/15 to-transparent dark:from-charcoal-900" />
              <div className="absolute left-5 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-charcoal-800 backdrop-blur">
                PairVault · 質感理財
              </div>
            </div>

            <div className="px-7 pb-7 pt-2 sm:px-8">
              <h1 className="text-2xl font-extrabold tracking-tight text-charcoal-900 dark:text-white">
                給自己與在意的人，剛剛好的理財空間
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600 dark:text-slate-300">
                「自己」守住隱私與步調，「家」與伴侶或家人一起規劃生活。免綁銀行，打開就能安心使用。
              </p>

              {/* OsidOri-inspired 3 Clear Lifestyle Cards */}
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                {[
                  { id: 'solo' as const, icon: User, title: '一個人過生活', sub: '專注個人與自由' },
                  { id: 'pool' as const, icon: Home, title: '共同公基金', sub: '各自出固定額' },
                  { id: 'split' as const, icon: Scale, title: '分擔與結算', sub: '月底一鍵算清' },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = lifeMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setLifeMode(m.id)}
                      className={`rounded-2xl border p-3 transition ${
                        active
                          ? 'border-charcoal-900 bg-mist-100 dark:border-white dark:bg-charcoal-800'
                          : 'border-mist-200 bg-mist-50/70 hover:border-charcoal-500 dark:border-charcoal-700 dark:bg-charcoal-800/40'
                      }`}
                    >
                      <Icon className="mx-auto h-4 w-4 text-charcoal-800 dark:text-slate-200" />
                      <div className="mt-1.5 text-xs font-bold text-charcoal-900 dark:text-white">
                        {m.title}
                      </div>
                      <div className="mt-0.5 text-[10px] text-charcoal-500 dark:text-slate-400">
                        {m.sub}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  onClick={completeOnboardingDemo}
                  className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-charcoal-800 active:scale-[0.99] dark:bg-white dark:text-charcoal-900"
                >
                  先看 3 步新手導覽並體驗範例
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>

                <button
                  onClick={() => setStep('setup')}
                  className="flex w-full items-center justify-center rounded-2xl border border-mist-200 bg-mist-50 py-3 text-xs font-bold text-charcoal-700 transition hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                >
                  直接建立我的空白空間（免註冊）
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-mist-200 pt-3.5 text-[11px] text-charcoal-500 dark:border-charcoal-800 dark:text-slate-400">
                <span>免綁銀行 · 資料留在自己裝置</span>
                <a
                  href={SHARE_ARK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-charcoal-800 hover:underline dark:text-white"
                >
                  下載方舟 <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </>
        ) : (
          <form onSubmit={handleStartCustom} className="p-7">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-charcoal-900 dark:text-white">
                建立你的質感理財空間
              </h2>
              <button
                type="button"
                onClick={() => setStep('welcome')}
                className="text-xs font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
              >
                返回
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal-500">空間名稱</label>
                  <input
                    value={householdName}
                    onChange={(e) => setHouseholdName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-charcoal-900 outline-none focus:border-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal-500">主幣別</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  >
                    <option value="TWD">NT$ 台幣</option>
                    <option value="JPY">¥ 日圓</option>
                    <option value="USD">US$ 美元</option>
                    <option value="EUR">€ 歐元</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal-500">你的稱呼</label>
                  <input
                    value={myName}
                    onChange={(e) => setMyName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal-500">
                    共享對象（伴侶／家人）
                  </label>
                  <input
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal-500">每月生活預算</label>
                  <input
                    type="number"
                    value={sharedBudget}
                    onChange={(e) => setSharedBudget(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal-500">
                    預設分攤 {splitMeRatio}% / {100 - splitMeRatio}%
                  </label>
                  <input
                    type="range"
                    min={20}
                    max={80}
                    step={5}
                    value={splitMeRatio}
                    onChange={(e) => setSplitMeRatio(Number(e.target.value))}
                    className="mt-3 w-full accent-charcoal-900 dark:accent-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal-500">第一個夢想存錢目標</label>
                  <input
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal-500">目標金額</label>
                  <input
                    type="number"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
            >
              開始我的質感理財
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
