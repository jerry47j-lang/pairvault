import React, { useMemo } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  Wallet,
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
import { InfoTip } from '../components/InfoTip';
import { MoneyText } from '../components/MoneyText';
import { ServiceBadge } from '../components/ServiceBadge';
import { UserAvatar } from '../components/UserAvatar';

const CircularGoalRing: React.FC<{ pct: number }> = ({ pct }) => {
  const clamped = Math.min(100, Math.max(0, pct));
  const r = 26;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative flex h-18 w-18 items-center justify-center rounded-full bg-charcoal-950/55 shadow-lg backdrop-blur-md">
      <svg className="h-18 w-18 -rotate-90" viewBox="0 0 68 68">
        <circle cx="34" cy="34" r={r} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="4.5" />
        <circle
          cx="34"
          cy="34"
          r={r}
          fill="none"
          stroke={clamped >= 100 ? '#A7F3D0' : '#FAF9F6'}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="text-sm font-extrabold leading-none tabular-nums">{clamped}%</span>
      </div>
    </div>
  );
};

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
    setDepositingGoalId,
    setSharingGoalId,
    setRecurringModalOpen,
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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Seamless Post-Onboarding Gentle Welcome Bubble (1-click dismiss) */}
      {welcomeBannerVisible && (
        <GuideBubble
          message={
            <>
              🎉 <strong>設定完成！</strong>首頁照 <strong>01 → 04</strong> 排好了，哪裡不懂點旁邊的 <strong>「?」</strong> 馬上告訴你！
            </>
          }
          onDismiss={dismissWelcomeBanner}
          dismissLabel="我知道了"
        />
      )}

      {/* STEP 01: TOTAL ASSETS (Modern Tokyo Cover + Clean Avatar + 2 Balanced Buttons) */}
      <section>
        <StepHeader
          step="01"
          title={isPersonal ? '目前有多少錢' : '我們共同累積了多少錢'}
          tip="你所有銀行帳戶與現金的總和。點「更新目前餘額」可直接改成網銀現在的數字，不會影響本月收入。"
        />
        <div className="home-card overflow-hidden rounded-[28px]">
          <div className="relative h-28 w-full overflow-hidden bg-mist-200 sm:h-36">
            <img
              src="./home-hero.jpg"
              alt="現代東京質感居家"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/35 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 flex flex-col items-center px-5 pb-5 pt-0 text-center">
            <div className="-mt-6 flex items-center justify-center">
              {isPersonal ? (
                <div className="rounded-full bg-white p-1 shadow-home-card dark:bg-charcoal-900">
                  <UserAvatar id={activeUserId} name={partners[activeUserId].name} size="md" />
                </div>
              ) : (
                <div className="flex items-center -space-x-2">
                  <div className="rounded-full bg-white p-1 shadow-home-card dark:bg-charcoal-900">
                    <UserAvatar id="me" name={partners.me.name} size="md" />
                  </div>
                  <div className="rounded-full bg-white p-1 shadow-home-card dark:bg-charcoal-900">
                    <UserAvatar id="partner" name={partners.partner.name} size="md" />
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setCheckInModalOpen(true)}
              className="group mt-2 inline-flex flex-col items-center"
              title="點一下更新最新銀行餘額"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-500 group-hover:text-charcoal-900 dark:text-slate-400">
                {isPersonal ? '個人總資產' : '共同總資產'}
                <span className="rounded bg-mist-100 px-1.5 py-0.5 text-[10px] font-bold text-charcoal-600 dark:bg-charcoal-800 dark:text-slate-300">
                  點此更新
                </span>
              </span>
              <span className="mt-0.5 text-3xl font-extrabold tracking-tight text-charcoal-900 dark:text-white sm:text-4xl">
                <MoneyText amountTWD={nw.netWorth} />
              </span>
            </button>

            <div className="mt-4 grid w-full max-w-sm grid-cols-2 gap-2">
              <button
                onClick={() => setCheckInModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-mist-200 bg-mist-50 px-3 py-2.5 text-xs font-extrabold text-charcoal-900 transition hover:border-charcoal-400 hover:bg-white active:scale-[0.98] dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-sage-600 dark:text-emerald-400" /> 更新目前餘額
              </button>
              <div className="flex items-center gap-1 rounded-2xl border border-mist-200 bg-mist-50 pr-1.5 transition hover:border-charcoal-400 hover:bg-white dark:border-charcoal-700 dark:bg-charcoal-800">
                <button
                  onClick={() => setPaydayModalOpen(true)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap py-2.5 pl-2.5 text-xs font-extrabold text-charcoal-900 active:scale-[0.98] dark:text-white"
                >
                  <Wallet className="h-3.5 w-3.5 shrink-0 text-charcoal-600 dark:text-slate-300" /> 發薪日分配
                </button>
                <InfoTip
                  title="發薪日分配（每月按一次就好）"
                  text="領薪水那天按一下：先決定這筆薪水要撥多少進夢想，剩下的生活費完全安心花、不用天天記帳。"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STEP 02: SLEEK 3-COLUMN MONTHLY SUMMARY (Bulky empty donut removed!) */}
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

      {/* STEP 03: DREAM GOALS + GENTLE STREAK + SHARE PROGRESS CARD + CRISP 4-CHAR QUICK SAVES */}
      <section>
        <StepHeader
          step="03"
          title={isPersonal ? '夢想存錢罐' : '共同夢想'}
          tip="幫想達成的目標設一個進度條！點「存錢進去」可輸入任何金額（如 800 元），點「分享進度卡」還能輸出隱藏金額的雜誌風美圖。"
          badge={
            monthlySaveCount > 0 ? (
              <span className="shrink-0 whitespace-nowrap rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-extrabold text-sage-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                🌱 本月存 {monthlySaveCount} 次
              </span>
            ) : undefined
          }
          action={
            <button
              onClick={() => setActiveTab('insights')}
              className="inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-bold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
            >
              管理 <ChevronRight className="h-3.5 w-3.5" />
            </button>
          }
        />

        {visibleGoals.length === 0 ? (
          <div className="home-card rounded-[26px] p-6 text-center">
            <img
              src="./lineart-duo.jpg"
              alt="建立第一個夢想"
              className="mx-auto mb-2.5 h-24 w-32 rounded-2xl object-contain"
            />
            <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
              還沒有進行中的夢想
            </div>
            <button
              onClick={() => setActiveTab('insights')}
              className="mt-3 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
            >
              + 建立第一個夢想
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleGoals.slice(0, 2).map((goal) => {
                const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                const isComplete = goal.currentAmount >= goal.targetAmount;
                const cover = goal.coverImage || './goal-tokyo.jpg';

                return (
                  <div
                    key={goal.id}
                    className="home-card group overflow-hidden rounded-[26px] transition duration-300 hover:shadow-home-float"
                  >
                    <div className="relative h-36 w-full overflow-hidden bg-mist-200">
                      <img
                        src={cover}
                        alt={goal.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-charcoal-950/20" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <CircularGoalRing pct={pct} />
                      </div>
                      <button
                        type="button"
                        onClick={() => setSharingGoalId(goal.id)}
                        className="absolute right-3 top-3 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-charcoal-900 shadow-sm backdrop-blur transition hover:bg-white"
                      >
                        <Share2 className="h-3 w-3" /> 分享進度卡
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2.5 p-4">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-charcoal-900 dark:text-white">
                          {goal.name}
                        </div>
                        <div className="mt-0.5 text-xs font-bold text-sage-600 dark:text-emerald-400">
                          <MoneyText amountTWD={goal.currentAmount} />
                          <span className="ml-1 font-medium text-charcoal-500">
                            / <MoneyText amountTWD={goal.targetAmount} compact />
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-charcoal-500">
                          {getGoalEtaLabel(goal)}
                        </div>
                      </div>

                      {isComplete ? (
                        <button
                          onClick={() => setCompletingGoalId(goal.id)}
                          className="shrink-0 whitespace-nowrap rounded-xl bg-sage-600 px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-sage-500"
                        >
                          🎉 達標！
                        </button>
                      ) : (
                        <button
                          onClick={() => setDepositingGoalId(goal.id)}
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-extrabold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                        >
                          <PiggyBank className="h-3.5 w-3.5" /> 存錢進去
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Integrated 10s Daily Quick-Save Strip — Crisp short labels that NEVER wrap! */}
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
                    src={ag.coverImage}
                    alt={ag.name}
                    className="h-11 w-14 shrink-0 rounded-xl object-cover"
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

      {/* STEP 04: UPCOMING FIXED BILLS (With Line-Art Empty State) */}
      <section>
        <StepHeader
          step="04"
          title="固定帳單"
          tip="記錄房租、電信費、Netflix、Spotify 等每月固定扣款，扣款前先提醒你不忘記。"
          action={
            <button
              onClick={() => setRecurringModalOpen(true)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-mist-200 bg-white px-2.5 py-1 text-xs font-bold text-charcoal-800 hover:border-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            >
              <Plus className="h-3.5 w-3.5" /> 新增帳單
            </button>
          }
        />
        <div className="home-card rounded-[26px] p-5">
          {upcomingRecurring.length === 0 ? (
            <div className="flex flex-col items-center py-2 text-center">
              <img
                src="./lineart-duo.jpg"
                alt="新增固定帳單"
                className="mb-2 h-20 w-28 rounded-xl object-contain"
              />
              <div className="text-xs font-bold text-charcoal-800 dark:text-slate-200">
                還沒設定固定帳單
              </div>
              <button
                onClick={() => setRecurringModalOpen(true)}
                className="mt-2.5 inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-mist-300 bg-mist-50 px-3.5 py-2 text-xs font-extrabold text-charcoal-900 hover:bg-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              >
                <Plus className="h-3.5 w-3.5" /> 新增第一筆固定帳單
              </button>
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
    </div>
  );
};
