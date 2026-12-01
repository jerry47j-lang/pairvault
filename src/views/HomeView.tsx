import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  ExternalLink,
  Plus,
  Scale,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildSankeyData,
  calculateDividendCalendar,
  calculateFlexBudget,
  calculateNetWorthMetrics,
  calculateSettlement,
  filterBySpace,
  getGoalEtaLabel,
  getUpcomingRecurring,
  toTWD,
} from '../utils/financeEngine';
import { MoneyText } from '../components/MoneyText';
import { SHARE_ARK_URL } from '../data/demoData';

export const HomeView: React.FC = () => {
  const {
    state,
    setActiveTab,
    openQuickAdd,
    setSettlementModalOpen,
    setShareModalOpen,
    contributeGoal,
  } = useApp();

  const [idealMonthlyExpense, setIdealMonthlyExpense] = useState(55000);

  const { activeView, activeUserId, partners } = state;
  const flex = calculateFlexBudget(state);
  const settlement = calculateSettlement(state.transactions);
  const nw = calculateNetWorthMetrics(
    state.accounts,
    state.holdings,
    activeView,
    activeUserId,
    true
  );
  const sankey = buildSankeyData(state);
  const divs = calculateDividendCalendar(filterBySpace(state.holdings, activeView, activeUserId));
  const visibleGoals = filterBySpace(state.goals, activeView, activeUserId);
  const upcomingRecurring = getUpcomingRecurring(
    filterBySpace(state.recurring, activeView, activeUserId),
    3
  );

  // Addictive "離職 / 財務自由倒數" Calculator (Inspired by ARK 方舟運算)
  const freedomStats = useMemo(() => {
    const fireTarget = idealMonthlyExpense * 12 * 25; // 4% rule
    const progressPct = Math.min(100, Math.round((nw.netWorth / Math.max(1, fireTarget)) * 100));
    const monthlySave = Math.max(18000, sankey.savings);
    let cur = Math.max(0, nw.netWorth);
    let months = 0;
    while (cur < fireTarget && months < 480) {
      cur = cur * (1 + 0.065 / 12) + monthlySave;
      months++;
    }
    const years = Math.floor(months / 12);
    const remMonths = months % 12;
    const targetYear = 2026 + Math.ceil((12 + months) / 12) - 1;
    const passiveCoveragePct = Math.min(
      100,
      Math.round((divs.monthlyAverage / Math.max(1, idealMonthlyExpense)) * 100)
    );
    return { fireTarget, progressPct, years, remMonths, targetYear, passiveCoveragePct };
  }, [idealMonthlyExpense, nw.netWorth, sankey.savings, divs.monthlyAverage]);

  const spaceMeta =
    activeView === 'personal'
      ? { label: `🔒 ${partners[activeUserId].name} · 私密金庫`, accent: 'from-indigo-500 to-blue-400', tagColor: 'text-indigo-300 border-indigo-400/30 bg-indigo-500/15' }
      : activeView === 'shared'
      ? { label: `💑 ${state.household.name}`, accent: 'from-gold-300 via-gold-400 to-amber-500', tagColor: 'text-gold-300 border-gold-400/30 bg-gold-400/10' }
      : { label: `🌐 家庭全景 · 質感理財`, accent: 'from-emerald-400 to-teal-400', tagColor: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/15' };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Row 1: Black-Gold Luxury Hero Card + Freedom Countdown (Addictive Ark Feature!) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Main Black Card */}
        <div className="ark-black-card relative overflow-hidden rounded-[28px] p-6 text-white lg:col-span-7">
          {/* Subtle luxury ambient glow */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-gold-400/15 blur-3xl" />

          <div className="relative flex items-center justify-between gap-2">
            <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold ${spaceMeta.tagColor}`}>
              {spaceMeta.label}
            </span>
            <span className="text-[11px] font-semibold tracking-wider text-slate-400">
              2026 / 12
            </span>
          </div>

          <div className="relative mt-6">
            <div className="text-xs font-semibold text-slate-400">本月可安心花費</div>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <div className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                <MoneyText amountTWD={flex.remaining} />
              </div>
              <span className="text-xs font-semibold text-slate-400">
                / <MoneyText amountTWD={flex.budget} />
              </span>
            </div>
          </div>

          {/* Sleek metallic progress bar */}
          <div className="relative mt-5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${
                  flex.pct > 92 ? 'from-rose-500 to-rose-400' : spaceMeta.accent
                }`}
                style={{ width: `${Math.min(100, flex.pct)}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-400">
                {flex.pct <= 80 ? '● 節奏穩健 · 儲蓄率 ' + sankey.savingsRate + '%' : '● 接近本月上限'}
              </span>
              <span className="font-bold text-slate-400 tabular-nums">{flex.pct}%</span>
            </div>
          </div>

          {/* Crisp 2-button CTA Row */}
          <div className="relative mt-6 flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => openQuickAdd('manual')}
              className="ark-gold-btn inline-flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-xs font-extrabold transition active:scale-95"
            >
              <Plus className="h-4 w-4" /> 2 秒記帳
            </button>
            <button
              onClick={() => openQuickAdd('voice')}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/[0.12]"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold-300" /> AI 語音 / 收據
            </button>
            <button
              onClick={() => setActiveTab('wealth')}
              className="ml-auto hidden items-center gap-1 text-xs font-bold text-gold-300 hover:text-gold-200 sm:inline-flex"
            >
              總淨值 <MoneyText amountTWD={nw.netWorth} compact />
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right Hero: Interactive "離職 / 自由倒數" Black-Gold Ark Module */}
        <div className="ark-glass flex flex-col justify-between rounded-[28px] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-gold-300">
                <Compass className="h-4 w-4" /> 質感理財 · 自由倒數
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-500 tabular-nums">
                股息覆蓋 {freedomStats.passiveCoveragePct}%
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="ark-gold-text text-4xl font-extrabold tabular-nums">
                {freedomStats.years}
              </span>
              <span className="text-sm font-bold text-slate-500 dark:text-slate-300">年</span>
              <span className="ark-gold-text text-4xl font-extrabold tabular-nums">
                {freedomStats.remMonths}
              </span>
              <span className="text-sm font-bold text-slate-500 dark:text-slate-300">
                個月 · {freedomStats.targetYear} 達陣
              </span>
            </div>

            {/* Interactive slider — super satisfying & addictive! */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span>理想月生活費</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  <MoneyText amountTWD={idealMonthlyExpense} /> / 月
                </span>
              </div>
              <input
                type="range"
                min={30000}
                max={120000}
                step={5000}
                value={idealMonthlyExpense}
                onChange={(e) => setIdealMonthlyExpense(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer accent-amber-400"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200/60 pt-3.5 text-xs dark:border-white/10">
            <span className="text-slate-500 dark:text-slate-400">
              自由目標 <MoneyText amountTWD={freedomStats.fireTarget} compact className="font-bold text-slate-800 dark:text-white" />
            </span>
            <span className="font-extrabold text-amber-600 dark:text-gold-300 tabular-nums">
              已累積 {freedomStats.progressPct}%
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Compact Partner Settlement Bar (Only in Shared view) */}
      {activeView === 'shared' && (
        <div className="ark-glass flex flex-col items-start justify-between gap-3 rounded-3xl px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold-400/15 text-amber-600 dark:text-gold-300">
              <Scale className="h-5 w-5" />
            </div>
            {settlement.unsettledTxs.length === 0 ? (
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-500">
                <CheckCircle2 className="h-4 w-4" /> 本月共同帳已清零 ✨
              </div>
            ) : (
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {partners[settlement.fromUser].avatar} {partners[settlement.fromUser].name} 應轉給{' '}
                  {partners[settlement.toUser].avatar} {partners[settlement.toUser].name}（
                  {settlement.unsettledTxs.length} 筆待結算）
                </div>
                <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                  <MoneyText amountTWD={settlement.transferAmount} />
                </div>
              </div>
            )}
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <button
              onClick={() => setActiveTab('ledger')}
              className="flex-1 rounded-xl border border-slate-200/80 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10 sm:flex-none"
            >
              看明細
            </button>
            <button
              onClick={() => setSettlementModalOpen(true)}
              className="ark-gold-btn flex-1 rounded-xl px-4 py-2 text-xs font-extrabold sm:flex-none"
            >
              一鍵結算 →
            </button>
          </div>
        </div>
      )}

      {/* Row 3: Dream Goals + Upcoming Bills */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Dream Goals */}
        <div className="ark-glass rounded-[28px] p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">🎯 夢想存錢罐</h3>
            <button
              onClick={() => setActiveTab('insights')}
              className="text-xs font-semibold text-slate-400 hover:text-gold-400"
            >
              全部 →
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleGoals.slice(0, 2).map((goal) => {
              const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              const mePct =
                goal.currentAmount > 0
                  ? Math.round((goal.meContributed / goal.currentAmount) * 100)
                  : 50;
              return (
                <div
                  key={goal.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/60 bg-slate-50/70 p-4 dark:border-white/[0.07] dark:bg-white/[0.03]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {goal.emoji} {goal.name}
                      </span>
                      <span className="text-xs font-extrabold text-amber-600 dark:text-gold-300 tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                      <MoneyText amountTWD={goal.currentAmount} />
                      <span className="ml-1 text-[11px] font-medium text-slate-400">
                        / <MoneyText amountTWD={goal.targetAmount} compact />
                      </span>
                    </div>

                    <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div className="bg-indigo-400" style={{ width: `${(pct * mePct) / 100}%` }} />
                      <div className="bg-gold-400" style={{ width: `${(pct * (100 - mePct)) / 100}%` }} />
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{getGoalEtaLabel(goal)}</span>
                      {goal.scope === 'shared' && (
                        <span>
                          {partners.me.name} {mePct}% · {partners.partner.name} {100 - mePct}%
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => contributeGoal(goal.id, 3000)}
                    className="mt-3.5 w-full rounded-xl border border-slate-200 bg-white py-1.5 text-xs font-bold text-slate-700 transition hover:border-amber-400 hover:text-amber-600 dark:border-amber-400/25 dark:bg-[#161F33] dark:text-amber-300 dark:hover:bg-[#1E2942]"
                  >
                    + 存入 $3,000
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Bills */}
        <div className="ark-glass rounded-[28px] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
              <CalendarClock className="h-4 w-4 text-gold-400" />
              近期扣款
            </h3>
            <button
              onClick={() => setActiveTab('wealth')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-emerald-400"
            >
              <TrendingUp className="h-3.5 w-3.5" /> 資產總覽
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {upcomingRecurring.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200/50 bg-slate-50/70 px-3.5 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.03]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{item.emoji}</span>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-white">
                      {item.name}
                      {item.priceIncreased && (
                        <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-400">
                          漲價
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">每月 {item.billingDay} 號</div>
                  </div>
                </div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  <MoneyText amountTWD={toTWD(item.amount, item.currency)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Minimal Luxury Footer Strip: 質感理財 · 下載方舟 */}
      <div className="ark-black-card flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-4">
        <div className="flex items-center gap-3">
          <img src="./icon.jpg" alt="PairVault" className="h-9 w-9 rounded-xl object-cover ring-1 ring-gold-400/40" />
          <div>
            <div className="text-sm font-extrabold text-white">
              質感理財 · <span className="ark-gold-text">讓每一分錢優雅長大</span>
            </div>
            <div className="text-[11px] text-slate-400">零銀行帳密 · 開源自主</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShareModalOpen(true)}
            className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/10"
          >
            分享邀請
          </button>
          <a
            href={SHARE_ARK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ark-gold-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
          >
            下載方舟 <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
