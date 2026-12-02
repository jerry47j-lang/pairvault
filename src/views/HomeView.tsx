import React, { useMemo } from 'react';
import type { EChartsOption } from 'echarts';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  Plus,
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
import { EChartBox } from '../components/EChartBox';
import { GuideBubble } from '../components/GuideBubble';
import { InfoTip } from '../components/InfoTip';
import { MoneyText } from '../components/MoneyText';
import { ServiceBadge } from '../components/ServiceBadge';
import { UserAvatar } from '../components/UserAvatar';

const CircularGoalRing: React.FC<{ pct: number }> = ({ pct }) => {
  const clamped = Math.min(100, Math.max(0, pct));
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-charcoal-950/55 shadow-lg backdrop-blur-md">
      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="5" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke={clamped >= 100 ? '#A7F3D0' : '#FAF9F6'}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="text-base font-extrabold leading-none tabular-nums">{clamped}%</span>
      </div>
    </div>
  );
};

const StepHeader: React.FC<{
  step: string;
  title: string;
  subtitle?: string;
  tip?: string;
  action?: React.ReactNode;
}> = ({ step, title, subtitle, tip, action }) => (
  <div className="mb-2.5 flex items-end justify-between gap-2 px-1">
    <div>
      <div className="flex items-center gap-1.5">
        <span className="rounded-md bg-mist-200/90 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-charcoal-600 dark:bg-charcoal-800 dark:text-slate-300">
          {step}
        </span>
        <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">{title}</h3>
        {tip && <InfoTip title={title} text={tip} />}
      </div>
      {subtitle && <p className="mt-0.5 text-[11px] text-charcoal-500">{subtitle}</p>}
    </div>
    {action}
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
    setRecurringModalOpen,
    deleteRecurring,
    contributeGoal,
    welcomeBannerVisible,
    dismissWelcomeBanner,
  } = useApp();

  const { activeView, activeUserId, partners, categories, darkMode } = state;
  const isPersonal = activeView === 'personal';
  const [selYear, selMonthNum] = selectedMonth.split('-').map(Number);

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
    const byCat = new Map<string, number>();

    for (const tx of visibleTxs) {
      const amt = toTWD(tx.amount, tx.currency);
      if (tx.type === 'income') income += amt;
      if (tx.type === 'expense') {
        expense += amt;
        byCat.set(tx.categoryId, (byCat.get(tx.categoryId) ?? 0) + amt);
      }
    }

    const catMap = new Map(categories.map((c) => [c.id, c]));
    const calmPalette = ['#22252A', '#5C7668', '#8A817C', '#A86D5B', '#6B7280', '#B0A89F'];
    const slices = [...byCat.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([id, val], i) => ({
        id,
        name: catMap.get(id)?.name ?? '其他',
        value: val,
        color: calmPalette[i % calmPalette.length],
      }));

    return { income, expense, balance: income - expense, slices };
  }, [visibleTxs, categories]);

  const donutOption: EChartsOption = useMemo(() => {
    const data =
      monthlyStats.slices.length > 0
        ? monthlyStats.slices.map((s) => ({
            name: s.name,
            value: s.value,
            itemStyle: { color: s.color },
          }))
        : [{ name: '尚無支出', value: 1, itemStyle: { color: darkMode ? '#30343B' : '#E7E6E0' } }];

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#22252A',
        borderColor: '#3E434B',
        textStyle: { color: '#FAF9F6', fontSize: 12 },
        valueFormatter: (v) =>
          state.privacyBlur ? '••••' : `NT$${Number(v).toLocaleString('zh-TW')}`,
      },
      series: [
        {
          type: 'pie',
          radius: ['58%', '86%'],
          avoidLabelOverlap: false,
          label: { show: false },
          itemStyle: {
            borderColor: darkMode ? '#22252A' : '#FFFFFF',
            borderWidth: 2,
            borderRadius: 4,
          },
          data,
        },
      ],
    };
  }, [monthlyStats.slices, darkMode, state.privacyBlur]);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Seamless Post-Onboarding Gentle Welcome Bubble (1-click dismiss) */}
      {welcomeBannerVisible && (
        <GuideBubble
          message={
            <>
              🎉 <strong>設定完成，歡迎來到你的專屬空間！</strong>首頁已經照 <strong>01 → 04</strong> 排好順序：先看資產、再看本月收支、隨時存點小錢進夢想。哪裡看不懂，點旁邊的 <strong>「?」</strong> 馬上告訴你！
            </>
          }
          onDismiss={dismissWelcomeBanner}
          dismissLabel="我知道了，開始使用"
        />
      )}

      {/* STEP 01: WHERE WE STAND RIGHT NOW (Total Assets + 2 Clear Actions) */}
      <section>
        <StepHeader
          step="01"
          title={isPersonal ? '目前有多少錢' : '我們共同累積了多少錢'}
          subtitle="打開先看一眼總資產，偶爾更新銀行餘額就能掌握全貌"
          tip="這裡是你所有銀行帳戶與現金的總和。點「更新目前餘額」可以直接把數字改成網銀現在的金額，不會影響到「本月收入」。"
        />
        <div className="home-card overflow-hidden rounded-[30px]">
          <div className="relative h-28 w-full overflow-hidden bg-mist-200 sm:h-36">
            <img
              src={isPersonal ? './guide-spaces.jpg' : './home-hero.jpg'}
              alt="質感理財封面"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/55 via-charcoal-950/10 to-transparent" />
            <div className="absolute left-4 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-charcoal-900 backdrop-blur">
              {isPersonal ? `${partners[activeUserId].name} 的個人空間` : state.household.name}
            </div>
          </div>

          <div className="relative flex flex-col items-center px-5 pb-6 pt-0 text-center">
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
              className="group mt-2.5 inline-flex flex-col items-center"
              title="點一下更新最新銀行餘額"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-500 group-hover:text-charcoal-900 dark:text-slate-400">
                {isPersonal ? '個人總資產' : '共同總資產'}
                <span className="rounded bg-mist-100 px-1.5 py-0.5 text-[10px] font-bold text-charcoal-600 dark:bg-charcoal-800 dark:text-slate-300">
                  點此更新
                </span>
              </span>
              <span className="mt-1 text-3xl font-extrabold tracking-tight text-charcoal-900 dark:text-white sm:text-4xl">
                <MoneyText amountTWD={nw.netWorth} />
              </span>
            </button>

            <div className="mt-4 grid w-full max-w-sm grid-cols-2 gap-2.5">
              <button
                onClick={() => setCheckInModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-mist-200 bg-mist-50 px-3 py-2.5 text-xs font-extrabold text-charcoal-900 transition hover:border-charcoal-400 hover:bg-white active:scale-[0.98] dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              >
                <Sparkles className="h-3.5 w-3.5 text-sage-600 dark:text-emerald-400" /> 更新目前餘額
              </button>
              <div className="flex items-center gap-1 rounded-2xl border border-mist-200 bg-mist-50 pr-1.5 transition hover:border-charcoal-400 hover:bg-white dark:border-charcoal-700 dark:bg-charcoal-800">
                <button
                  onClick={() => setPaydayModalOpen(true)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 py-2.5 pl-3 text-xs font-extrabold text-charcoal-900 active:scale-[0.98] dark:text-white"
                >
                  <Wallet className="h-3.5 w-3.5 text-charcoal-600 dark:text-slate-300" /> 發薪日分配
                </button>
                <InfoTip
                  align="right"
                  title="發薪日分配（每月按一次就好）"
                  text="領薪水那天按一下：先決定這筆薪水要撥多少進夢想、多少放家用，剩下的就能完全安心花，不用天天記帳。"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STEP 02: THIS MONTH'S CASH FLOW RHYTHM */}
      <section>
        <StepHeader
          step="02"
          title="這個月收支節奏"
          subtitle="只計算這個月新賺的薪水與記下的開銷，不包含原本銀行存款"
          tip="本月收入只計算你這個月新賺到的薪水、打工或獎金；更新既有銀行餘額不會灌水在這裡，數字更乾淨真實。"
          action={
            <button
              onClick={() => setActiveTab('ledger')}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
            >
              完整帳本 <ChevronRight className="h-3.5 w-3.5" />
            </button>
          }
        />

        <div className="home-card rounded-[28px] p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="inline-flex items-center gap-1 rounded-xl bg-mist-100 p-1 dark:bg-charcoal-800">
              <button
                type="button"
                onClick={() => shiftSelectedMonth(-1)}
                aria-label="上個月"
                className="rounded-lg p-1 text-charcoal-600 hover:bg-white dark:text-slate-300 dark:hover:bg-charcoal-700"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[80px] text-center text-[11px] font-extrabold tabular-nums text-charcoal-900 dark:text-white">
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
            <span className="text-[11px] font-semibold text-charcoal-500">
              共 {visibleTxs.length} 筆紀錄
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
            <div className="mx-auto w-32 sm:col-span-4 sm:mx-0">
              <EChartBox option={donutOption} height={128} />
            </div>

            <div className="space-y-2.5 sm:col-span-8">
              <div className="flex items-center justify-between border-b border-mist-200/70 pb-2 dark:border-charcoal-800">
                <span className="text-xs font-semibold text-charcoal-500">本月收入</span>
                <span className="text-base font-extrabold text-sage-600 dark:text-emerald-400">
                  <MoneyText amountTWD={monthlyStats.income} />
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-mist-200/70 pb-2 dark:border-charcoal-800">
                <span className="text-xs font-semibold text-charcoal-500">已記支出</span>
                <span className="text-base font-extrabold text-clay-500">
                  -<MoneyText amountTWD={monthlyStats.expense} />
                </span>
              </div>
              <div className="flex items-center justify-between pt-0.5">
                <span className="text-xs font-bold text-charcoal-900 dark:text-white">本月結餘</span>
                <span className="text-lg font-extrabold text-charcoal-900 dark:text-white">
                  <MoneyText amountTWD={monthlyStats.balance} showSign />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STEP 03: DREAM GOALS + INTEGRATED DAILY MICRO-SAVING (Natural Cause & Effect!) */}
      <section>
        <StepHeader
          step="03"
          title={isPersonal ? '夢想存錢罐' : '我們一起存的夢想'}
          subtitle="隨時想存多少就存多少；存滿 100% 可收入回憶牆或轉成正式資產"
          tip="幫想實現的目標建立專屬進度條！點「存錢進去」可以輸入任意金額（例如 800 元），只是幫你把錢標記保留起來不亂花。"
          action={
            <button
              onClick={() => setActiveTab('insights')}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
            >
              管理 / 新增夢想 <ChevronRight className="h-3.5 w-3.5" />
            </button>
          }
        />

        {visibleGoals.length === 0 ? (
          <div className="home-card rounded-[26px] p-7 text-center">
            <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
              還沒有進行中的夢想目標
            </div>
            <p className="mt-1 text-xs text-charcoal-500">
              建立一個你想實現的目標，每次省下小錢或發薪時就能存進去！
            </p>
            <button
              onClick={() => setActiveTab('insights')}
              className="mt-4 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
            >
              + 建立第一個夢想
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Active Goal Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleGoals.slice(0, 2).map((goal) => {
                const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                const isComplete = goal.currentAmount >= goal.targetAmount;
                const cover = goal.coverImage || './goal-kyoto.jpg';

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
                    </div>

                    <div className="flex items-center justify-between gap-3 p-4">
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
                          className="shrink-0 rounded-xl bg-sage-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-sage-500"
                        >
                          🎉 達標！下一步
                        </button>
                      ) : (
                        <button
                          onClick={() => setDepositingGoalId(goal.id)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-extrabold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                        >
                          <PiggyBank className="h-3.5 w-3.5" /> 存錢進去
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Integrated Daily Quick-Save Strip: Directly feeds the first dream above! */}
            <div className="home-card rounded-[24px] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                    今天順手省下了一筆小錢？
                  </div>
                  <p className="mt-0.5 text-[11px] text-charcoal-500">
                    點一下你今天做到的小習慣，金額直接存進「{visibleGoals[0].name}」
                  </p>
                </div>
                <button
                  onClick={() => setDepositingGoalId(visibleGoals[0].id)}
                  className="text-[11px] font-bold text-sage-600 hover:underline dark:text-emerald-400"
                >
                  存其他金額 →
                </button>
              </div>

              {/* Action on TOP, +Amount on BOTTOM for clear cause -> reward reading order */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { label: '少喝一杯飲料', amount: 65 },
                  { label: '自己煮省一餐', amount: 150 },
                  { label: '今日沒亂買東西', amount: 250 },
                ].map((win) => (
                  <button
                    key={win.label}
                    onClick={() => contributeGoal(visibleGoals[0].id, win.amount)}
                    className="flex flex-col items-center justify-center rounded-2xl border border-mist-200 bg-mist-50 px-2 py-2.5 text-center transition hover:border-charcoal-800 hover:bg-white active:scale-95 dark:border-charcoal-700 dark:bg-charcoal-800 dark:hover:border-white"
                  >
                    <span className="text-[11px] font-bold text-charcoal-800 dark:text-slate-100">
                      {win.label}
                    </span>
                    <span className="mt-1 text-xs font-extrabold text-sage-600 tabular-nums dark:text-emerald-400">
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
          <div className="home-card mt-4 rounded-[26px] p-5">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold text-charcoal-900 dark:text-white">
                <Award className="h-4 w-4 text-sage-600" /> 已實現的夢想回憶牆
              </h4>
              <button
                onClick={() => setActiveTab('settings')}
                className="text-[11px] font-semibold text-charcoal-500 hover:text-charcoal-900"
              >
                查看全部 →
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {visibleAchieved.slice(0, 2).map((ag) => (
                <div
                  key={ag.id}
                  className="flex items-center gap-3.5 rounded-2xl bg-mist-50 p-3 dark:bg-charcoal-800/60"
                >
                  <img
                    src={ag.coverImage}
                    alt={ag.name}
                    className="h-12 w-14 shrink-0 rounded-xl object-cover"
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

      {/* STEP 04: UPCOMING FIXED BILLS (Always accessible with + 新增固定帳單!) */}
      <section>
        <StepHeader
          step="04"
          title="接下來要繳的固定帳單"
          subtitle="提前提醒，不怕月底突然被扣款嚇到"
          tip="記錄房租、電信費、Netflix、Spotify 等每個月會固定扣款的項目，快到扣款日時在這裡先提醒你。"
          action={
            <button
              onClick={() => setRecurringModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-mist-200 bg-white px-2.5 py-1 text-xs font-bold text-charcoal-800 hover:border-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            >
              <Plus className="h-3.5 w-3.5" /> 新增帳單
            </button>
          }
        />
        <div className="home-card rounded-[26px] p-5">
          {upcomingRecurring.length === 0 ? (
            <div className="py-3 text-center">
              <div className="text-xs font-bold text-charcoal-800 dark:text-slate-200">
                還沒設定任何固定帳單
              </div>
              <p className="mt-0.5 text-[11px] text-charcoal-500">
                把房租、手機費、Netflix 或 Spotify 加進來，每月扣款前就能一眼看到！
              </p>
              <button
                onClick={() => setRecurringModalOpen(true)}
                className="mt-3 inline-flex items-center gap-1 rounded-xl border border-mist-300 bg-mist-50 px-3.5 py-2 text-xs font-extrabold text-charcoal-900 hover:bg-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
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
                  <div className="flex items-center gap-3">
                    <ServiceBadge name={r.name} />
                    <div>
                      <div className="text-xs font-bold text-charcoal-900 dark:text-white">
                        {r.name}
                      </div>
                      <div className="text-[11px] text-charcoal-500">
                        {r.cycle === 'yearly' ? '每年' : '每月'} {r.billingDay} 日扣款
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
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
