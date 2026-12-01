import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Plus,
  Scale,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildSankeyData,
  calculateFlexBudget,
  calculateNetWorthMetrics,
  calculateSettlement,
  filterBySpace,
  getGoalEtaLabel,
  getUpcomingRecurring,
  toTWD,
} from '../utils/financeEngine';
import { MoneyText } from '../components/MoneyText';
import { ServiceBadge } from '../components/ServiceBadge';
import { UserAvatar } from '../components/UserAvatar';

export const HomeView: React.FC = () => {
  const {
    state,
    setActiveTab,
    openQuickAdd,
    setSettlementModalOpen,
    contributeGoal,
  } = useApp();

  const [idealMonthlyExpense, setIdealMonthlyExpense] = useState(50000);

  const { activeView, activeUserId, partners } = state;
  const isPersonal = activeView === 'personal';

  const flex = calculateFlexBudget(state);
  const settlement = calculateSettlement(state.transactions);
  const nw = calculateNetWorthMetrics(
    state.accounts,
    state.holdings,
    activeView,
    activeUserId,
    false
  );
  const flow = buildSankeyData(state);
  const visibleGoals = filterBySpace(state.goals, activeView, activeUserId);
  const upcomingRecurring = getUpcomingRecurring(
    filterBySpace(state.recurring, activeView, activeUserId),
    4
  );

  // Plain-language Freedom Countdown (shown cleanly in Personal view, no confusing jargon!)
  const freedomStats = useMemo(() => {
    const fireTarget = idealMonthlyExpense * 12 * 25;
    const progressPct = Math.min(100, Math.round((nw.netWorth / Math.max(1, fireTarget)) * 100));
    const monthlySave = Math.max(18000, flow.savings);
    let cur = Math.max(0, nw.netWorth);
    let months = 0;
    while (cur < fireTarget && months < 480) {
      cur = cur * (1 + 0.06 / 12) + monthlySave;
      months++;
    }
    return {
      fireTarget,
      progressPct,
      years: Math.floor(months / 12),
      remMonths: months % 12,
      targetYear: 2026 + Math.ceil((12 + months) / 12) - 1,
    };
  }, [idealMonthlyExpense, nw.netWorth, flow.savings]);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* 1. UNIFIED HERO STORY CARD — One calm editorial focal point instead of fragmented blocks */}
      <section className="home-card overflow-hidden rounded-[30px]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mist-100 px-3 py-1 text-[11px] font-bold text-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200">
                  {isPersonal
                    ? `${partners[activeUserId].name}的個人空間 · 僅自己可見`
                    : `${state.household.name} · 共同生活空間`}
                </span>
                <span className="text-xs font-semibold text-charcoal-500 tabular-nums">
                  2026 年 12 月
                </span>
              </div>

              <div className="mt-6">
                <div className="text-xs font-semibold text-charcoal-500 dark:text-slate-400">
                  這個月還可以安心花
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-3">
                  <div className="text-4xl font-extrabold tracking-tight text-charcoal-900 dark:text-white sm:text-5xl">
                    <MoneyText amountTWD={flex.remaining} />
                  </div>
                  <span className="text-xs font-medium text-charcoal-500">
                    / 每月預算 <MoneyText amountTWD={flex.budget} />
                  </span>
                </div>
              </div>

              {/* Gentle Progress Bar */}
              <div className="mt-5">
                <div className="h-2 w-full overflow-hidden rounded-full bg-mist-200 dark:bg-charcoal-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      flex.pct > 92 ? 'bg-clay-500' : 'bg-charcoal-900 dark:bg-mist-100'
                    }`}
                    style={{ width: `${Math.min(100, flex.pct)}%` }}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-600 dark:text-slate-300">
                  <span>
                    照這個步調，本月預計可以存下{' '}
                    <strong className="font-bold text-sage-600 dark:text-emerald-400">
                      <MoneyText amountTWD={flow.savings} />
                    </strong>
                  </span>
                  <span className="font-bold text-charcoal-500 tabular-nums">已花 {flex.pct}%</span>
                </div>
              </div>
            </div>

            {/* Primary Daily Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-mist-200/80 pt-5 dark:border-charcoal-800">
              <button
                onClick={() => openQuickAdd('manual')}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-charcoal-900 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-charcoal-800 active:scale-95 dark:bg-white dark:text-charcoal-900"
              >
                <Plus className="h-4 w-4" /> 記下一筆
              </button>
              <button
                onClick={() => openQuickAdd('voice')}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-mist-200 bg-mist-50 px-4 py-2.5 text-xs font-bold text-charcoal-800 transition hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
              >
                <Sparkles className="h-3.5 w-3.5 text-sage-600 dark:text-emerald-400" /> 用說的 / 拍收據記帳
              </button>
              <button
                onClick={() => setActiveTab('wealth')}
                className="ml-auto hidden items-center gap-1 text-xs font-bold text-charcoal-600 hover:text-charcoal-900 dark:text-slate-300 dark:hover:text-white sm:inline-flex"
              >
                總資產 <MoneyText amountTWD={nw.netWorth} compact />
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Seamless Cozy Editorial Illustration Panel */}
          <div className="relative hidden min-h-[260px] bg-mist-100 lg:col-span-5 lg:block">
            <img
              src={isPersonal ? './guide-spaces.jpg' : './home-hero.jpg'}
              alt="質感理財生活空間"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/25 via-transparent to-transparent dark:from-charcoal-900/40" />
          </div>
        </div>
      </section>

      {/* 2. CONTEXTUAL FOCUS SECTION — Only ONE clear focus card depending on the pocket! */}
      {!isPersonal ? (
        /* SHARED HOME: Crystal-clear explanation of who paid first & how month-end settlement works */
        <section className="home-card rounded-[28px] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-charcoal-500">
                <Scale className="h-4 w-4 text-charcoal-700 dark:text-slate-300" />
                本月共同代墊與月底結算
              </div>
              <p className="mt-1 text-xs text-charcoal-500 dark:text-slate-400">
                平常誰方便就先刷卡，月底再一次轉帳扯平，不用每餐算零錢。
              </p>
            </div>

            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => setActiveTab('ledger')}
                className="rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
              >
                看這 {settlement.unsettledTxs.length} 筆明細
              </button>
              <button
                onClick={() => setSettlementModalOpen(true)}
                className="rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                月底結算 →
              </button>
            </div>
          </div>

          {settlement.unsettledTxs.length === 0 ? (
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-sage-100/70 px-4 py-3 text-xs font-bold text-sage-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> 這個月的共同代墊都已經結清扯平囉！
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-mist-50 px-4 py-3 dark:bg-charcoal-800/70">
                <div className="flex items-center gap-2 text-xs text-charcoal-500 dark:text-slate-400">
                  <UserAvatar id="me" name={partners.me.name} size="xs" />
                  <span>{partners.me.name}本月先代墊</span>
                </div>
                <div className="mt-1 text-lg font-extrabold text-charcoal-900 dark:text-white">
                  <MoneyText amountTWD={settlement.mePaidTotal} />
                </div>
              </div>

              <div className="rounded-2xl bg-mist-50 px-4 py-3 dark:bg-charcoal-800/70">
                <div className="flex items-center gap-2 text-xs text-charcoal-500 dark:text-slate-400">
                  <UserAvatar id="partner" name={partners.partner.name} size="xs" />
                  <span>{partners.partner.name}本月先代墊</span>
                </div>
                <div className="mt-1 text-lg font-extrabold text-charcoal-900 dark:text-white">
                  <MoneyText amountTWD={settlement.partnerPaidTotal} />
                </div>
              </div>

              <div className="charcoal-card rounded-2xl px-4 py-3">
                <div className="flex items-center gap-1.5 text-xs text-mist-300">
                  <UserAvatar id={settlement.fromUser} name={partners[settlement.fromUser].name} size="xs" />
                  <span>{partners[settlement.fromUser].name}</span>
                  <span>月底轉給</span>
                  <span>{partners[settlement.toUser].name}</span>
                </div>
                <div className="mt-1 text-lg font-extrabold text-white">
                  <MoneyText amountTWD={settlement.transferAmount} />
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        /* PERSONAL POCKET: Calm, Jargon-Free Freedom Countdown */
        <section className="home-card rounded-[28px] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-charcoal-500">
                <Compass className="h-4 w-4 text-sage-600 dark:text-emerald-400" />
                個人財務自由倒數
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-charcoal-900 tabular-nums dark:text-white">
                  {freedomStats.years} 年 {freedomStats.remMonths} 個月
                </span>
                <span className="text-xs font-semibold text-charcoal-500">
                  · 預計 {freedomStats.targetYear} 年達成
                </span>
              </div>
            </div>

            <div className="w-full sm:w-64">
              <div className="flex items-center justify-between text-xs font-semibold text-charcoal-600 dark:text-slate-300">
                <span>未來理想月生活費</span>
                <span className="font-bold text-charcoal-900 dark:text-white">
                  <MoneyText amountTWD={idealMonthlyExpense} />
                </span>
              </div>
              <input
                type="range"
                min={30000}
                max={120000}
                step={5000}
                value={idealMonthlyExpense}
                onChange={(e) => setIdealMonthlyExpense(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer accent-charcoal-900 dark:accent-white"
              />
              <div className="mt-1 flex justify-between text-[11px] text-charcoal-500">
                <span>累積進度 {freedomStats.progressPct}%</span>
                <span>目標 <MoneyText amountTWD={freedomStats.fireTarget} compact /></span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. IMMERSIVE ILLUSTRATED DREAM GOALS — Each goal has its own full-bleed Japanese editorial cover! */}
      <section>
        <div className="mb-3.5 flex items-center justify-between px-1">
          <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
            {isPersonal ? '我的儲蓄目標' : '正在一起存的夢想'}
          </h3>
          <button
            onClick={() => setActiveTab('insights')}
            className="text-xs font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
          >
            管理全部 →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {visibleGoals.slice(0, 2).map((goal) => {
            const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
            const mePct =
              goal.currentAmount > 0
                ? Math.round((goal.meContributed / goal.currentAmount) * 100)
                : 50;
            const cover = goal.coverImage || './goal-kyoto.jpg';

            return (
              <div
                key={goal.id}
                className="home-card group overflow-hidden rounded-[28px] transition duration-300 hover:shadow-home-float"
              >
                {/* Full-bleed immersive editorial cover */}
                <div className="relative h-40 w-full overflow-hidden bg-mist-200">
                  <img
                    src={cover}
                    alt={goal.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/75 via-charcoal-950/20 to-transparent" />
                  <div className="absolute bottom-3.5 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <div className="text-[11px] font-medium text-mist-200">
                        {getGoalEtaLabel(goal)}
                      </div>
                      <h4 className="text-base font-extrabold tracking-tight">{goal.name}</h4>
                    </div>
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-extrabold backdrop-blur-md tabular-nums">
                      {pct}%
                    </span>
                  </div>
                </div>

                {/* Clean progress & one-tap deposit */}
                <div className="p-5">
                  <div className="flex items-baseline justify-between">
                    <div className="text-xl font-extrabold text-charcoal-900 dark:text-white">
                      <MoneyText amountTWD={goal.currentAmount} />
                    </div>
                    <div className="text-xs font-medium text-charcoal-500">
                      目標 <MoneyText amountTWD={goal.targetAmount} compact />
                    </div>
                  </div>

                  <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-mist-200 dark:bg-charcoal-700">
                    <div
                      className="bg-charcoal-900 transition-all duration-500 dark:bg-white"
                      style={{ width: `${(pct * mePct) / 100}%` }}
                    />
                    <div
                      className="bg-sage-500 transition-all duration-500"
                      style={{ width: `${(pct * (100 - mePct)) / 100}%` }}
                    />
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-charcoal-500 dark:text-slate-400">
                      {goal.scope === 'shared'
                        ? `${partners.me.name} ${mePct}% · ${partners.partner.name} ${100 - mePct}%`
                        : '個人專屬儲蓄目標'}
                    </span>
                    <button
                      onClick={() => contributeGoal(goal.id, 3000)}
                      className="rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-1.5 text-xs font-bold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white dark:hover:bg-white dark:hover:text-charcoal-900"
                    >
                      + 存入 $3,000
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. UPCOMING FIXED BILLS WITH REAL BRAND LOGOS (Netflix, Spotify, iCloud+, Telecom, Rent) */}
      <section className="home-card rounded-[28px] p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
              接下來要繳的固定帳單與訂閱
            </h3>
            <p className="mt-0.5 text-xs text-charcoal-500 dark:text-slate-400">
              提前掌握每月自動扣款，不漏繳也不多花
            </p>
          </div>
          <button
            onClick={() => setActiveTab('ledger')}
            className="text-xs font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
          >
            查看全部 →
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {upcomingRecurring.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-2xl border border-mist-200/80 bg-mist-50/60 px-4 py-3 dark:border-charcoal-700 dark:bg-charcoal-800/50"
            >
              <div className="flex items-center gap-3">
                <ServiceBadge name={item.name} />
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal-900 dark:text-white">
                    <span>{item.name}</span>
                    {item.priceIncreased && (
                      <span className="rounded-md bg-clay-100 px-1.5 py-0.5 text-[10px] font-bold text-clay-500">
                        近期漲價
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-charcoal-500">
                    每月 {item.billingDay} 號扣款
                  </div>
                </div>
              </div>
              <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                <MoneyText amountTWD={toTWD(item.amount, item.currency)} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
