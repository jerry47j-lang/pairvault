import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Lock, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode } from '../types/finance';
import { SHARE_ARK_URL } from '../data/demoData';

export const OnboardingModal: React.FC = () => {
  const { state, completeOnboardingDemo, completeOnboardingCustom } = useApp();
  const [step, setStep] = useState<'welcome' | 'setup'>('welcome');
  const [householdName, setHouseholdName] = useState('我們的質感方舟');
  const [myName, setMyName] = useState('我');
  const [partnerName, setPartnerName] = useState('另一半');
  const [currency, setCurrency] = useState<CurrencyCode>('TWD');
  const [sharedBudget, setSharedBudget] = useState(32000);
  const [splitMeRatio, setSplitMeRatio] = useState(50);
  const [goalName, setGoalName] = useState('京都賞楓雙人旅');
  const [goalTarget, setGoalTarget] = useState(120000);

  if (state.hasCompletedOnboarding) return null;

  const handleStartCustom = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboardingCustom({
      householdName,
      myName,
      partnerName,
      currency,
      sharedBudget,
      goalName,
      goalTarget,
      splitMeRatio: splitMeRatio / 100,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-950/85 p-4 backdrop-blur-xl animate-fade-in">
      <div className="ark-black-card relative w-full max-w-lg overflow-hidden rounded-[28px] animate-pop">
        {/* Ambient gold top shimmer */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-gold-400 to-transparent opacity-80" />

        {step === 'welcome' ? (
          <div className="p-7 sm:p-8">
            {/* Brand Emblem */}
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="absolute -inset-2 rounded-3xl bg-gold-400/20 blur-xl" />
                <img
                  src="./icon.jpg"
                  alt="PairVault"
                  className="relative h-16 w-16 rounded-2xl object-cover ring-1 ring-gold-400/40"
                />
              </div>

              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-gold-400/25 bg-gold-400/10 px-3 py-1 text-[11px] font-bold tracking-widest text-gold-300">
                <Sparkles className="h-3 w-3" />
                質感理財 · 雙境方舟
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white">
                Pair<span className="ark-gold-text">Vault</span>
              </h1>
              <p className="mt-2 max-w-sm text-sm text-slate-400">
                守住彼此私密，看見共同未來。免綁銀行的質感理財空間。
              </p>
            </div>

            {/* Ultra-clean 3 visual chips */}
            <div className="mt-6 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-2.5 py-3">
                <Lock className="mx-auto h-4 w-4 text-indigo-400" />
                <div className="mt-1.5 text-xs font-bold text-white">雙空間隔離</div>
                <div className="mt-0.5 text-[10px] text-slate-400">私密零窺探</div>
              </div>
              <div className="rounded-2xl border border-gold-400/20 bg-gold-400/[0.05] px-2.5 py-3">
                <Users className="mx-auto h-4 w-4 text-gold-300" />
                <div className="mt-1.5 text-xs font-bold text-white">智慧比例分帳</div>
                <div className="mt-0.5 text-[10px] text-slate-400">月底一鍵清零</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-2.5 py-3">
                <ShieldCheck className="mx-auto h-4 w-4 text-emerald-400" />
                <div className="mt-1.5 text-xs font-bold text-white">自由倒數＆配息</div>
                <div className="mt-0.5 text-[10px] text-slate-400">零銀行帳密</div>
              </div>
            </div>

            {/* Clean CTAs */}
            <div className="mt-7 space-y-2.5">
              <button
                onClick={completeOnboardingDemo}
                className="ark-gold-btn group flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold transition active:scale-[0.99]"
              >
                立即體驗質感理財 Demo
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                onClick={() => setStep('setup')}
                className="flex w-full items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] py-3 text-xs font-bold text-slate-200 transition hover:bg-white/[0.08]"
              >
                建立自己的空白空間（免註冊）
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-slate-500">
              <span>100% 開源 · 0 銀行帳密</span>
              <a
                href={SHARE_ARK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-gold-300 hover:text-gold-200"
              >
                下載方舟 <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleStartCustom} className="p-7">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-white">30 秒建立你的質感理財空間</h2>
              <button
                type="button"
                onClick={() => setStep('welcome')}
                className="text-xs font-semibold text-slate-400 hover:text-white"
              >
                返回
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400">空間名稱</label>
                  <input
                    value={householdName}
                    onChange={(e) => setHouseholdName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400">主幣別</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-obsidian-850 px-3 py-2 text-sm text-white outline-none focus:border-gold-400"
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
                  <label className="block text-[11px] font-semibold text-slate-400">你的暱稱</label>
                  <input
                    value={myName}
                    onChange={(e) => setMyName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400">伴侶暱稱</label>
                  <input
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400">月生活預算</label>
                  <input
                    type="number"
                    value={sharedBudget}
                    onChange={(e) => setSharedBudget(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white tabular-nums outline-none focus:border-gold-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400">
                    預設分攤 {splitMeRatio}% / {100 - splitMeRatio}%
                  </label>
                  <input
                    type="range"
                    min={20}
                    max={80}
                    step={5}
                    value={splitMeRatio}
                    onChange={(e) => setSplitMeRatio(Number(e.target.value))}
                    className="mt-3 w-full accent-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400">第一個夢想目標</label>
                  <input
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400">目標金額</label>
                  <input
                    type="number"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white tabular-nums outline-none focus:border-gold-400"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="ark-gold-btn mt-6 w-full rounded-2xl py-3.5 text-sm font-extrabold"
            >
              啟航 · 開啟質感理財 ✨
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
