import React, { useMemo } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateNetWorthMetrics,
  filterBySpace,
  getGoalEtaLabel,
  getUpcomingRecurring,
  toTWD,
} from '../utils/financeEngine';
import { GuideBubble } from '../components/GuideBubble';
import { resolveGoalCover } from '../components/GoalCreateModal';
import { InfoTip } from '../components/InfoTip';
import { MoneyText } from '../components/MoneyText';
import { ServiceBadge } from '../components/ServiceBadge';
import { UserAvatar } from '../components/UserAvatar';

/* Bespoke 1.8px Architectural Vector Icons (Zero Emojis!) */
const BalanceSlidersIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7h11" />
    <circle cx="18" cy="7" r="2.5" />
    <path d="M20 17H9" />
    <circle cx="6" cy="17" r="2.5" />
  </svg>
);

const SplitTrayIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M3 10h18" />
    <path d="M12 10v10" />
  </svg>
);

const LockBadgeIcon: React.FC<{ className?: string }> = ({ className = 'h-3 w-3' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const RoofBadgeIcon: React.FC<{ className?: string }> = ({ className = 'h-3 w-3' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5 9.5V20h14V9.5" />
  </svg>
);

const CoinSlotIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="7" r="3" />
    <path d="M6 14h12a2 2 0 0 1 2 2v2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-2a2 2 0 0 1 2-2Z" />
    <path d="M10 14h4" />
  </svg>
);

const QUICK_BILL_PRESETS = [
  { name: 'Netflix', amount: 390, billingDay: 12, categoryId: 'sub', isSubscription: true, sublabel: '$390 / 月' },
  { name: 'Spotify', amount: 149, billingDay: 18, categoryId: 'sub', isSubscription: true, sublabel: '$149 / 月' },
  { name: '房租', amount: 18000, billingDay: 5, categoryId: 'housing', isSubscription: false, sublabel: '每月 5 號' },
  { name: '電信網路', amount: 799, billingDay: 15, categoryId: 'utilities', isSubscription: false, sublabel: '$799 / 月' },
];

const StepHeader: React.FC<{
  step: string;
  title: string;
  tip?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
}> = ({ step, title, tip, badge, action }) => (
  <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
    <div className="flex min-w-0 items-center gap-1.5">
      <span className="shrink-0 rounded-md bg-mist-200/90 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-charcoal-600 dark:bg-charcoal-800 dark:text-slate-300">
        {step}
      </span>
      <h3 className="truncate text-sm font-extrabold text-charcoal-900 dark:text-white">{title}</h3>
      {tip && <InfoTip title={title} text={tip} />}
      {badge}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const HomeView: React.FC = () => {
  const {
    state,
    selectedMonth,
    shiftSelectedMonth,
    setActiveTab,
    setPaydayModalOpen,
    setCheckInModalOpen,
    setCompletingGoalId,
    setCreateGoalModalOpen,
    setDepositingGoalId,
    setSharingGoalId,
    setRecurringModalOpen,
    setWalletLeakModalOpen,
    addRecurring,
    deleteRecurring,
    contributeGoal,
    welcomeBannerVisible,
    dismissWelcomeBanner,
  } = useApp();

  const { activeView, activeUserId, partners } = state;
  const isPersonal = activeView === 'personal';
  const [selYear, selMonthNum] = selectedMonth.split('-').map(Number);
  const currentYM = new Date().toISOString().slice(0, 7);
  const monthlySaveCount = state.monthlySaveMonth === currentYM ? state.monthlySaveCount ?? 0 : 0;

  const nw = calculateNetWorthMetrics(
    state.accounts,
    state.holdings,
    activeView,
    activeUserId,
    false
  );
  const visibleTxs = filterBySpace(state.transactions, activeView, activeUserId).filter((tx) =>
    tx.date.startsWith(selectedMonth)
  );
  const visibleGoals = filterBySpace(state.goals, activeView, activeUserId);
  const visibleAchieved = state.achievedGoals.filter((g) =>
    isPersonal ? g.scope === 'personal' : g.scope === 'shared'
  );
  const upcomingRecurring = getUpcomingRecurring(
    filterBySpace(state.recurring, activeView, activeUserId),
    4
  );

  const monthlyStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of visibleTxs) {
      const amt = toTWD(tx.amount, tx.currency);
      if (tx.type === 'income') income += amt;
      if (tx.type === 'expense') expense += amt;
    }
    const balance = income - expense;
    const savedPct = income > 0 ? Math.max(0, Math.min(100, Math.round((balance / income) * 100))) : 0;
    const spentPct = income > 0 ? Math.max(0, Math.min(100, Math.round((expense / income) * 100))) : 0;
    return { income, expense, balance, savedPct, spentPct };
  }, [visibleTxs]);

  const handleQuickAddBill = (preset: (typeof QUICK_BILL_PRESETS)[number]) => {
    addRecurring({
      ownerId: activeUserId,
      scope: state.household.isSoloMode || isPersonal ? 'personal' : 'shared',
      name: preset.name,
      emoji: '',
      amount: preset.amount,
      currency: state.household.primaryCurrency,
      billingDay: preset.billingDay,
      cycle: 'monthly',
      categoryId: preset.categoryId,
      isSubscription: preset.isSubscription,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Seamless Post-Onboarding Gentle Welcome Bubble */}
      {welcomeBannerVisible && (
        <GuideBubble
          message={
            <>
              <strong>設定完成！</strong>首頁照 <strong>01 → 04</strong> 排好了，哪裡不懂點旁邊的 <strong>「?」</strong> 馬上告訴你。
            </>
          }
          onDismiss={dismissWelcomeBanner}
          dismissLabel="我知道了"
        />
      )}

      {/* STEP 01: BESPOKE ARCHITECTURAL PASSBOOK CARD (Distinct Solo Dark vs Shared Warm Stone!) */}
      <section>
        <StepHeader
          step="01"
          title={isPersonal ? '目前有多少錢' : '我們共同累積了多少錢'}
          tip="你所有銀行帳戶與現金的總和。點「更新目前餘額」可直接改成網銀現在的數字，不會影響本月收入。"
        />

        {isPersonal ? (
          /* Personal Card: Deep Matte Charcoal Architectural Passbook + Warm Ivory High-Contrast Badge */
          <div
            className="relative overflow-hidden rounded-[26px] p-5 text-white shadow-home-float sm:p-6"
            style={{
              backgroundColor: '#1F2227',
              backgroundImage:
                'radial-gradient(circle at 90% 15%, rgba(255,255,255,0.06), transparent 45%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 22px 22px, 22px 22px',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <UserAvatar id={activeUserId} name={partners[activeUserId].name} size="sm" />
                <div className="truncate text-sm font-extrabold text-white">
                  {partners[activeUserId].name} 的個人資金
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#F3F1EC] px-2.5 py-1 text-[11px] font-extrabold text-[#22252A] shadow-sm">
                <LockBadgeIcon />
                僅自己可見
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCheckInModalOpen(true)}
              className="group mt-5 block text-left"
              title="點一下更新最新銀行餘額"
            >
              <div className="flex items-center gap-1.5 text-xs text-white/60 group-hover:text-white/85">
                <span>個人目前總資產</span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-white/80">
                  點此更新
                </span>
              </div>
              <div className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums text-white sm:text-4xl">
                <MoneyText amountTWD={nw.netWorth} />
              </div>
            </button>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                onClick={() => setCheckInModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-white/20 active:scale-[0.98]"
              >
                <BalanceSlidersIcon className="h-3.5 w-3.5 shrink-0" />
                更新目前餘額
              </button>
              <div className="flex items-center gap-1 rounded-2xl border border-white/15 bg-white/10 pr-1.5 transition hover:bg-white/20">
                <button
                  onClick={() => setPaydayModalOpen(true)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap py-2.5 pl-2.5 text-xs font-extrabold text-white active:scale-[0.98]"
                >
                  <SplitTrayIcon className="h-3.5 w-3.5 shrink-0" />
                  發薪日分配
                </button>
                <InfoTip
                  title="發薪日分配（每月按一次就好）"
                  text="領薪水那天按一下：先決定這筆薪水要撥多少進夢想，剩下的生活費完全安心花，不用天天記帳。"
                />
              </div>
            </div>
          </div>
        ) : (
          /* Shared Card: Warm Architectural Stone Passbook + Deep Charcoal High-Contrast Badge */
          <div
            className="relative overflow-hidden rounded-[26px] border border-mist-300/80 p-5 text-charcoal-900 shadow-home-card dark:border-charcoal-700 sm:p-6"
            style={{
              backgroundColor: '#EAEAE4',
              backgroundImage:
                'radial-gradient(circle at 88% 16%, rgba(92,118,104,0.14), transparent 48%), linear-gradient(rgba(34,37,42,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(34,37,42,0.035) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 22px 22px, 22px 22px',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex shrink-0 -space-x-2">
                  <UserAvatar id="me" name={partners.me.name} size="sm" />
                  <UserAvatar id="partner" name={partners.partner.name} size="sm" />
                </div>
                <div className="truncate text-sm font-extrabold text-[#22252A]">
                  {state.household.name}
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#22252A] px-2.5 py-1 text-[11px] font-extrabold text-[#FAF9F6] shadow-sm">
                <RoofBadgeIcon />
                共同空間
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCheckInModalOpen(true)}
              className="group mt-5 block text-left"
              title="點一下更新最新銀行餘額"
            >
              <div className="flex items-center gap-1.5 text-xs text-[#595F69] group-hover:text-[#22252A]">
                <span>共同累積總資產</span>
                <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-bold text-[#22252A]">
                  點此更新
                </span>
              </div>
              <div className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums text-[#22252A] sm:text-4xl">
                <MoneyText amountTWD={nw.netWorth} />
              </div>
            </button>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                onClick={() => setCheckInModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#D8D7D0] bg-white/90 px-3 py-2.5 text-xs font-extrabold text-[#22252A] transition hover:bg-white active:scale-[0.98]"
              >
                <BalanceSlidersIcon className="h-3.5 w-3.5 shrink-0 text-sage-600" />
                更新目前餘額
              </button>
              <div className="flex items-center gap-1 rounded-2xl border border-[#D8D7D0] bg-white/90 pr-1.5 transition hover:bg-white">
                <button
                  onClick={() => setPaydayModalOpen(true)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap py-2.5 pl-2.5 text-xs font-extrabold text-[#22252A] active:scale-[0.98]"
                >
                  <SplitTrayIcon className="h-3.5 w-3.5 shrink-0 text-[#50555E]" />
                  發薪日分配
                </button>
                <InfoTip
                  title="發薪日分配（每月按一次就好）"
                  text="領薪水那天按一下：先決定這筆薪水要撥多少進夢想和共用資金，剩下的生活費完全安心花，不用天天記帳。"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* STEP 02: SLEEK 3-COLUMN MONTHLY SUMMARY */}
      <section>
        <StepHeader
          step="02"
          title="本月收支"
          tip="只計算這個月新賺到的薪水、打工與記下的支出，不包含你原本銀行裡就有的存款。"
          action={
            <button
              onClick={() => setActiveTab('ledger')}
              className="inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-bold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
            >
              完整帳本 <ChevronRight className="h-3.5 w-3.5" />
            </button>
          }
        />

        <div className="home-card space-y-3.5 rounded-[26px] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1 rounded-xl bg-mist-100 p-1 dark:bg-charcoal-800">
              <button
                type="button"
                onClick={() => shiftSelectedMonth(-1)}
                aria-label="上個月"
                className="rounded-lg p-1 text-charcoal-600 hover:bg-white dark:text-slate-300 dark:hover:bg-charcoal-700"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[80px] whitespace-nowrap text-center text-[11px] font-extrabold tabular-nums text-charcoal-900 dark:text-white">
                {selYear} 年 {selMonthNum} 月
              </span>
              <button
                type="button"
                onClick={() => shiftSelectedMonth(1)}
                aria-label="下個月"
                className="rounded-lg p-1 text-charcoal-600 hover:bg-white dark:text-slate-300 dark:hover:bg-charcoal-700"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <span className="whitespace-nowrap text-[11px] font-semibold text-charcoal-500">
              共 {visibleTxs.length} 筆
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-mist-50 p-3 text-center dark:bg-charcoal-800/70">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-charcoal-500">收入</div>
              <div className="mt-0.5 truncate text-sm font-extrabold text-sage-600 dark:text-emerald-400 sm:text-base">
                <MoneyText amountTWD={monthlyStats.income} compact />
              </div>
            </div>
            <div className="min-w-0 border-x border-mist-200/80 px-1 dark:border-charcoal-700">
              <div className="text-[11px] font-semibold text-charcoal-500">支出</div>
              <div className="mt-0.5 truncate text-sm font-extrabold text-clay-500 sm:text-base">
                {monthlyStats.expense > 0 ? '-' : ''}
                <MoneyText amountTWD={monthlyStats.expense} compact />
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-charcoal-500">結餘</div>
              <div className="mt-0.5 truncate text-sm font-extrabold text-charcoal-900 dark:text-white sm:text-base">
                <MoneyText amountTWD={monthlyStats.balance} showSign compact />
              </div>
            </div>
          </div>

          {monthlyStats.income > 0 && (
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="text-charcoal-500">已花用 {monthlyStats.spentPct}%</span>
                <span className="font-extrabold text-sage-600 dark:text-emerald-400">
                  已存下 {monthlyStats.savedPct}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-mist-200 dark:bg-charcoal-700">
                <div
                  className="h-full rounded-full bg-sage-600 transition-all duration-500"
                  style={{ width: `${monthlyStats.savedPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* STEP 03: DREAM GOALS — ASYMMETRIC MAGAZINE SPLIT CARDS + DIRECT "+ 新增夢想" */}
      <section>
        <StepHeader
          step="03"
          title={isPersonal ? '夢想存錢罐' : '共同夢想'}
          tip="幫想達成的目標設一個進度條。點「新增夢想」可直接建立，點「存錢進去」可輸入任何金額（如 800 元）。"
          badge={
            monthlySaveCount > 0 ? (
              <span className="shrink-0 whitespace-nowrap rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-extrabold text-sage-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                本月存 {monthlySaveCount} 次
              </span>
            ) : undefined
          }
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCreateGoalModalOpen(true)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-charcoal-900 px-2.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-charcoal-800 active:scale-95 dark:bg-white dark:text-charcoal-900"
              >
                <Plus className="h-3.5 w-3.5" /> 新增夢想
              </button>
            </div>
          }
        />

        {visibleGoals.length === 0 ? (
          <div className="home-card overflow-hidden rounded-[26px]">
            <div className="flex flex-col items-center bg-[#F6F5F1] px-6 py-6 text-center dark:bg-charcoal-800/50">
              <img
                src="./lineart-savings.png"
                alt="建立第一個夢想"
                className="h-28 w-40 object-contain dark:invert"
              />
              <div className="mt-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                還沒有進行中的夢想
              </div>
              <button
                onClick={() => setCreateGoalModalOpen(true)}
                className="mt-3 inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
              >
                <Plus className="h-3.5 w-3.5" /> 建立第一個夢想
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleGoals.slice(0, 2).map((goal) => {
                const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                const isComplete = goal.currentAmount >= goal.targetAmount;
                const cover = resolveGoalCover(goal.coverImage);

                return (
                  <div
                    key={goal.id}
                    className="home-card group overflow-hidden rounded-[26px] transition duration-300 hover:shadow-home-float"
                  >
                    {/* Asymmetric Editorial Split: Left 7 cols typography + Right 5 cols seamless blended art */}
                    <div className="grid grid-cols-12 items-center bg-[#F6F5F1] px-4 py-4 dark:bg-charcoal-800/70">
                      <div className="col-span-7 min-w-0 space-y-1 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl font-extrabold leading-none tabular-nums text-[#22252A] dark:text-white">
                            {pct}%
                          </span>
                          <span className="rounded-full border border-mist-200 bg-white px-2 py-0.5 text-[10px] font-bold text-sage-600 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-emerald-400">
                            {isComplete ? '已達標' : '累積中'}
                          </span>
                        </div>
                        <div className="truncate pt-1 text-sm font-extrabold text-[#22252A] dark:text-white">
                          {goal.name}
                        </div>
                        <div className="text-xs font-bold text-sage-600 tabular-nums dark:text-emerald-400">
                          <MoneyText amountTWD={goal.currentAmount} />
                          <span className="ml-1 font-medium text-charcoal-500">
                            / <MoneyText amountTWD={goal.targetAmount} compact />
                          </span>
                        </div>
                        <div className="text-[11px] text-charcoal-500">
                          {getGoalEtaLabel(goal)}
                        </div>
                      </div>

                      <div className="col-span-5 flex items-center justify-center">
                        <img
                          src={cover}
                          alt={goal.name}
                          className="h-24 w-full object-contain transition duration-500 group-hover:scale-105 dark:invert"
                        />
                      </div>
                    </div>

                    {/* Clean progress hairline */}
                    <div className="h-1.5 w-full bg-mist-200/80 dark:bg-charcoal-700">
                      <div
                        className="h-full bg-sage-600 transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {/* Crisp Action Footer */}
                    <div className="flex items-center justify-between gap-2 px-4 py-3">
                      {isComplete ? (
                        <button
                          onClick={() => setCompletingGoalId(goal.id)}
                          className="shrink-0 whitespace-nowrap rounded-xl bg-sage-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-sage-500"
                        >
                          達標！下一步
                        </button>
                      ) : (
                        <button
                          onClick={() => setDepositingGoalId(goal.id)}
                          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-extrabold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                        >
                          <CoinSlotIcon className="h-3.5 w-3.5" /> 存錢進去
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSharingGoalId(goal.id)}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold text-charcoal-500 transition hover:bg-mist-100 hover:text-charcoal-900 dark:text-slate-300 dark:hover:bg-charcoal-800"
                      >
                        <Share2 className="h-3.5 w-3.5" /> 分享進度卡
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {visibleGoals.length > 2 && (
              <button
                onClick={() => setActiveTab('insights')}
                className="w-full rounded-2xl border border-mist-200 bg-white py-2.5 text-xs font-bold text-charcoal-600 hover:text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-slate-300"
              >
                查看全部 {visibleGoals.length} 個夢想 →
              </button>
            )}

            {/* Integrated 10s Daily Quick-Save Strip (Triggers Ka-Ching Cash-Register Sound!) */}
            <div className="home-card rounded-[24px] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-extrabold text-charcoal-900 dark:text-white">
                  今天省下小錢？直接存進「{visibleGoals[0].name}」
                </span>
                <button
                  onClick={() => setDepositingGoalId(visibleGoals[0].id)}
                  className="shrink-0 whitespace-nowrap text-[11px] font-bold text-sage-600 hover:underline dark:text-emerald-400"
                >
                  自訂金額 →
                </button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { label: '少喝飲料', amount: 65 },
                  { label: '自己煮飯', amount: 150 },
                  { label: '沒亂買東西', amount: 250 },
                ].map((win) => (
                  <button
                    key={win.label}
                    onClick={() => contributeGoal(visibleGoals[0].id, win.amount)}
                    className="flex flex-col items-center justify-center rounded-2xl border border-mist-200 bg-mist-50 px-1.5 py-2.5 text-center transition hover:border-charcoal-800 hover:bg-white active:scale-95 dark:border-charcoal-700 dark:bg-charcoal-800 dark:hover:border-white"
                  >
                    <span className="whitespace-nowrap text-[11px] font-bold text-charcoal-800 dark:text-slate-100">
                      {win.label}
                    </span>
                    <span className="mt-0.5 text-xs font-extrabold text-sage-600 tabular-nums dark:text-emerald-400">
                      +${win.amount}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Achieved Dreams Preview */}
        {visibleAchieved.length > 0 && (
          <div className="home-card mt-3.5 rounded-[24px] p-4">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold text-charcoal-900 dark:text-white">
                <Award className="h-4 w-4 text-sage-600" /> 已實現的夢想回憶牆
              </h4>
              <button
                onClick={() => setActiveTab('settings')}
                className="whitespace-nowrap text-[11px] font-semibold text-charcoal-500 hover:text-charcoal-900"
              >
                全部 →
              </button>
            </div>
            <div className="mt-2.5 space-y-2">
              {visibleAchieved.slice(0, 2).map((ag) => (
                <div
                  key={ag.id}
                  className="flex items-center gap-3 rounded-2xl bg-mist-50 p-2.5 dark:bg-charcoal-800/60"
                >
                  <img
                    src={resolveGoalCover(ag.coverImage)}
                    alt={ag.name}
                    className="h-11 w-14 shrink-0 rounded-xl bg-[#F3F1EC] object-contain p-1 dark:bg-charcoal-800 dark:invert"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-extrabold text-charcoal-900 dark:text-white">
                        {ag.name}
                      </span>
                      <span className="shrink-0 text-xs font-bold text-sage-600 dark:text-emerald-400">
                        <MoneyText amountTWD={ag.amount} />
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-charcoal-500">{ag.memoryNote}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* STEP 04: IMMERSIVE FIXED BILLS (1-Tap Brand Presets when empty — Zero unrelated couple photo!) */}
      <section>
        <StepHeader
          step="04"
          title="固定帳單提醒"
          tip="記錄房租、電信費、Netflix、Spotify 等每月固定扣款，扣款前先提醒你不忘記。"
          action={
            <button
              onClick={() => setRecurringModalOpen(true)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-mist-200 bg-white px-2.5 py-1 text-xs font-bold text-charcoal-800 hover:border-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            >
              <Plus className="h-3.5 w-3.5" /> 自訂帳單
            </button>
          }
        />
        <div className="home-card rounded-[26px] p-4 sm:p-5">
          {upcomingRecurring.length === 0 ? (
            <div className="space-y-3">
              <div>
                <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                  點一下直接加入每月固定扣款
                </div>
                <p className="mt-0.5 text-[11px] text-charcoal-500">
                  扣款前自動提醒，不再忘記取消冷門訂閱
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_BILL_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleQuickAddBill(preset)}
                    className="flex items-center justify-between rounded-2xl border border-mist-200 bg-mist-50 px-3 py-2.5 text-left transition hover:border-charcoal-900 hover:bg-white active:scale-95 dark:border-charcoal-700 dark:bg-charcoal-800 dark:hover:border-white"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <ServiceBadge name={preset.name} className="h-8 w-8 rounded-xl" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold text-charcoal-900 dark:text-white">
                          {preset.name}
                        </div>
                        <div className="text-[10px] text-charcoal-500 tabular-nums">
                          {preset.sublabel}
                        </div>
                      </div>
                    </div>
                    <Plus className="h-3.5 w-3.5 shrink-0 text-sage-600 dark:text-emerald-400" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingRecurring.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-2xl bg-mist-50 px-3.5 py-2.5 dark:bg-charcoal-800/70"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <ServiceBadge name={r.name} />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-charcoal-900 dark:text-white">
                        {r.name}
                      </div>
                      <div className="text-[11px] text-charcoal-500">
                        {r.cycle === 'yearly' ? '每年' : '每月'} {r.billingDay} 日扣款
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <MoneyText
                      amountTWD={toTWD(r.amount, r.currency)}
                      className="text-xs font-extrabold text-charcoal-900 dark:text-white"
                    />
                    <button
                      onClick={() => deleteRecurring(r.id)}
                      title="移除固定帳單"
                      className="rounded-lg p-1 text-charcoal-400 hover:text-clay-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================ */}
      {/* 05 · 錢包抓漏器 (10-Sec Reverse Leak Detector + Viral Unlock)    */}
      {/* ================================================================ */}
      <section>
        <button
          type="button"
          onClick={() => setWalletLeakModalOpen(true)}
          className="group flex w-full items-center justify-between gap-3 rounded-[26px] border border-mist-200 bg-white p-4 text-left shadow-home-card transition hover:border-charcoal-900 active:scale-[0.99] dark:border-charcoal-700 dark:bg-charcoal-900 dark:hover:border-white sm:p-5"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1E2126] text-white dark:bg-white dark:text-charcoal-900">
              <Search className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                  錢包抓漏器
                </span>
                <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-extrabold text-sage-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                  10 秒免費測
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-charcoal-500 dark:text-slate-400">
                免上傳帳單，3 個數字抓出每月無感流失的錢
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-mist-100 px-3 py-2 text-xs font-extrabold text-charcoal-900 transition group-hover:bg-charcoal-900 group-hover:text-white dark:bg-charcoal-800 dark:text-white dark:group-hover:bg-white dark:group-hover:text-charcoal-900">
            抓漏去 <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </section>
    </div>
  );
};
