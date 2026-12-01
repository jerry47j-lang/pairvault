import React, { useMemo } from 'react';
import type { EChartsOption } from 'echarts';
import {
  Award,
  ChevronRight,
  Sparkles,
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

export const HomeView: React.FC = () => {
  const {
    state,
    setActiveTab,
    openQuickAdd,
    setPaydayModalOpen,
    setCheckInModalOpen,
    setCompletingGoalId,
    contributeGoal,
  } = useApp();

  const { activeView, activeUserId, partners, categories, darkMode } = state;
  const isPersonal = activeView === 'personal';

  const nw = calculateNetWorthMetrics(
    state.accounts,
    state.holdings,
    activeView,
    activeUserId,
    false
  );
  const visibleTxs = filterBySpace(state.transactions, activeView, activeUserId);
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
    <div className="space-y-6 animate-fade-in">
      {/* 1. HERO WEALTH GROWTH CARD — Zero AA clutter, front-and-center Anti-OCD rituals! */}
      <section className="home-card overflow-hidden rounded-[30px]">
        <div className="relative h-32 w-full overflow-hidden bg-mist-200 sm:h-40">
          <img
            src={isPersonal ? './guide-spaces.jpg' : './home-hero.jpg'}
            alt="質感理財封面"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/55 via-charcoal-950/10 to-transparent" />
          <div className="absolute left-4 top-3.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-charcoal-900 backdrop-blur">
            {isPersonal ? `${partners[activeUserId].name} 的個人空間` : state.household.name}
          </div>
        </div>

        <div className="relative flex flex-col items-center px-5 pb-6 pt-0 text-center">
          {/* Overlapping Monogram Avatars */}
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

          {/* Clickable Total Assets -> Instantly opens 30-Sec Balance Update! */}
          <button
            onClick={() => setCheckInModalOpen(true)}
            className="group mt-2.5 inline-flex flex-col items-center"
            title="點一下就能 30 秒更新餘額"
          >
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-500 group-hover:text-charcoal-900 dark:text-slate-400">
              {isPersonal ? '個人目前總資產' : '我們共同累積資產'}
              <span className="rounded bg-mist-100 px-1.5 py-0.5 text-[10px] font-bold text-charcoal-600 dark:bg-charcoal-800 dark:text-slate-300">
                點此調整
              </span>
            </span>
            <span className="mt-1 text-3xl font-extrabold tracking-tight text-charcoal-900 dark:text-white sm:text-4xl">
              <MoneyText amountTWD={nw.netWorth} />
            </span>
          </button>

          {/* Two Signature Anti-OCD Action Buttons — Feel the difference immediately! */}
          <div className="mt-4 grid w-full max-w-sm grid-cols-2 gap-2">
            <button
              onClick={() => setPaydayModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-charcoal-800 active:scale-[0.98] dark:bg-white dark:text-charcoal-900"
            >
              <Wallet className="h-3.5 w-3.5" /> 發薪先存分配
            </button>
            <button
              onClick={() => setCheckInModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-mist-200 bg-mist-50 px-3 py-2.5 text-xs font-extrabold text-charcoal-800 transition hover:bg-mist-100 active:scale-[0.98] dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            >
              <Sparkles className="h-3.5 w-3.5 text-sage-600 dark:text-emerald-400" /> 30 秒對齊餘額
            </button>
          </div>
        </div>
      </section>

      {/* 1.5 DAILY 10-SECOND MICRO-RITUAL — Why users happily open the app every day! */}
      {visibleGoals.length > 0 && (
        <section className="home-card rounded-[26px] p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                🌿 今日 10 秒小確幸存錢（點一下馬上撥進夢想）
              </div>
              <p className="mt-0.5 text-[11px] text-charcoal-500">
                今天少買一杯飲料或自己煮飯？點一下立刻把省下的錢送進「{visibleGoals[0].name}」！
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: '少喝一杯飲料', amount: 65 },
              { label: '自己煮省一餐', amount: 150 },
              { label: '今日零衝動消費', amount: 250 },
            ].map((win) => (
              <button
                key={win.label}
                onClick={() => contributeGoal(visibleGoals[0].id, win.amount)}
                className="flex flex-col items-center justify-center rounded-2xl border border-mist-200 bg-mist-50 px-2 py-2.5 text-center transition hover:border-charcoal-800 hover:bg-white active:scale-95 dark:border-charcoal-700 dark:bg-charcoal-800 dark:hover:border-white"
              >
                <span className="text-xs font-extrabold text-sage-600 tabular-nums dark:text-emerald-400">
                  +${win.amount}
                </span>
                <span className="mt-0.5 text-[11px] font-bold text-charcoal-700 dark:text-slate-200">
                  {win.label}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 2. ACTIVE DREAM GOALS — With 100% Completion Celebration -> Memory Wall OR Convert to Asset! */}
      <section>
        <div className="mb-3 flex items-center justify-between px-1">
          <div>
            <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
              {isPersonal ? '我正在存的夢想' : '我們正在一起存的夢想'}
            </h3>
            <p className="text-[11px] text-charcoal-500">
              達標 100% 後可收入「夢想回憶牆」或直接轉成長期資產
            </p>
          </div>
          <button
            onClick={() => setActiveTab('insights')}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
          >
            新增 / 管理 <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {visibleGoals.length === 0 ? (
          <div className="home-card rounded-[26px] p-7 text-center">
            <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
              還沒有進行中的夢想目標
            </div>
            <p className="mt-1 text-xs text-charcoal-500">
              建立一個你想實現的畫面，發薪先存讓它自然長大！
            </p>
            <button
              onClick={() => setActiveTab('insights')}
              className="mt-4 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
            >
              + 建立第一個夢想
            </button>
          </div>
        ) : (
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
                  <div className="relative h-40 w-full overflow-hidden bg-mist-200">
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
                        onClick={() => contributeGoal(goal.id, 3000)}
                        className="shrink-0 rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                      >
                        + $3,000
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. MONTHLY GROWTH SUMMARY (Calm Donut + Income / Expense / Saved) */}
      <section className="home-card rounded-[28px] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActiveTab('ledger')}
            className="inline-flex items-center gap-1 text-sm font-extrabold text-charcoal-900 dark:text-white"
          >
            本月收支與淨儲蓄
            <ChevronRight className="h-4 w-4 text-charcoal-500" />
          </button>
          <span className="text-[11px] font-semibold text-charcoal-500">小錢免記 · 輕鬆掌握</span>
        </div>

        <div className="mt-4 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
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
              <span className="text-xs font-semibold text-charcoal-500">已記大筆支出</span>
              <span className="text-base font-extrabold text-clay-500">
                -<MoneyText amountTWD={monthlyStats.expense} />
              </span>
            </div>
            <div className="flex items-center justify-between pt-0.5">
              <span className="text-xs font-bold text-charcoal-900 dark:text-white">本月多存下</span>
              <span className="text-lg font-extrabold text-charcoal-900 dark:text-white">
                <MoneyText amountTWD={monthlyStats.balance} showSign />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ACHIEVED DREAMS PREVIEW (Only shows when user has achieved at least 1 dream!) */}
      {visibleAchieved.length > 0 && (
        <section className="home-card rounded-[26px] p-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
              <Award className="h-4 w-4 text-sage-600" /> 我們實現過的夢想回憶牆
            </h3>
            <button
              onClick={() => setActiveTab('settings')}
              className="text-xs font-semibold text-charcoal-500 hover:text-charcoal-900"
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
                  className="h-14 w-16 shrink-0 rounded-xl object-cover"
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
                  <div className="mt-0.5 text-[10px] text-charcoal-500">
                    {ag.achievedDate} · {ag.outcome === 'realized' ? '已圓夢實現' : '已轉為長期資產'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. UPCOMING FIXED BILLS (Only if any exist) */}
      {upcomingRecurring.length > 0 && (
        <section className="home-card rounded-[26px] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
              近期固定帳單與訂閱
            </h3>
            <button
              onClick={() => setActiveTab('ledger')}
              className="text-xs font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
            >
              查看帳本 →
            </button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {upcomingRecurring.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-mist-200/80 bg-mist-50/60 px-3.5 py-2.5 dark:border-charcoal-700 dark:bg-charcoal-800/50"
              >
                <div className="flex items-center gap-3">
                  <ServiceBadge name={item.name} />
                  <div>
                    <div className="text-xs font-bold text-charcoal-900 dark:text-white">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-charcoal-500">每月 {item.billingDay} 號</div>
                  </div>
                </div>
                <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                  <MoneyText amountTWD={toTWD(item.amount, item.currency)} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
