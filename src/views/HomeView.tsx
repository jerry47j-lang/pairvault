import React, { useMemo } from 'react';
import type { EChartsOption } from 'echarts';
import {
  ChevronRight,
  Plus,
  Scale,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateFlexBudget,
  calculateNetWorthMetrics,
  calculateSettlement,
  filterBySpace,
  getGoalEtaLabel,
  getUpcomingRecurring,
  toTWD,
} from '../utils/financeEngine';
import { EChartBox } from '../components/EChartBox';
import { MoneyText } from '../components/MoneyText';
import { ServiceBadge } from '../components/ServiceBadge';
import { UserAvatar } from '../components/UserAvatar';

/** Centered SVG Circular Progress Gauge overlaid on each immersive Dream Goal card (OsidOri signature!) */
const CircularGoalRing: React.FC<{ pct: number }> = ({ pct }) => {
  const clamped = Math.min(100, Math.max(0, pct));
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-charcoal-950/55 shadow-lg backdrop-blur-md">
      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 72 72">
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="5"
        />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="#FAF9F6"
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
    setSettlementModalOpen,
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
  const flex = calculateFlexBudget(state);
  const settlement = calculateSettlement(state.transactions);
  const visibleTxs = filterBySpace(state.transactions, activeView, activeUserId);
  const visibleGoals = filterBySpace(state.goals, activeView, activeUserId);
  const upcomingRecurring = getUpcomingRecurring(
    filterBySpace(state.recurring, activeView, activeUserId),
    4
  );

  // Monthly Income / Expense / Balance & Category Donut (OsidOri Screen 1 signature!)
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
        : [{ name: '尚無支出', value: 1, itemStyle: { color: '#E7E6E0' } }];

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
      {/* 1. OSIDORI SIGNATURE HEADER: Cozy Cover Banner + Overlapping Circular Avatars + Total Assets */}
      <section className="home-card overflow-hidden rounded-[30px]">
        <div className="relative h-36 w-full overflow-hidden bg-mist-200 sm:h-44">
          <img
            src={isPersonal ? './guide-spaces.jpg' : './home-hero.jpg'}
            alt="質感理財主頁封面"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/55 via-charcoal-950/15 to-transparent" />
          <div className="absolute left-5 top-4 rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-charcoal-900 backdrop-blur">
            {isPersonal ? `${partners[activeUserId].name} 的個人主頁` : `${state.household.name}`}
          </div>
          <div className="absolute right-5 top-4 flex gap-2">
            <button
              onClick={() => openQuickAdd('manual')}
              className="inline-flex items-center gap-1 rounded-full bg-charcoal-900/90 px-3.5 py-1.5 text-xs font-extrabold text-white backdrop-blur transition hover:bg-charcoal-900"
            >
              <Plus className="h-3.5 w-3.5" /> 記一筆
            </button>
          </div>
        </div>

        {/* Overlapping Circular Avatars centered cleanly on the cover edge */}
        <div className="relative flex flex-col items-center px-6 pb-6 pt-0 text-center">
          <div className="-mt-7 flex items-center justify-center">
            {isPersonal ? (
              <div className="rounded-full bg-white p-1 shadow-home-card dark:bg-charcoal-900">
                <UserAvatar id={activeUserId} name={partners[activeUserId].name} size="md" />
              </div>
            ) : (
              <div className="flex items-center -space-x-2.5">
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
            onClick={() => setActiveTab('wealth')}
            className="group mt-3 inline-flex flex-col items-center"
          >
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-charcoal-500 group-hover:text-charcoal-900 dark:text-slate-400">
              {isPersonal ? '個人總資產' : '共同總資產'}
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
            <span className="mt-1 text-3xl font-extrabold tracking-tight text-charcoal-900 dark:text-white sm:text-4xl">
              <MoneyText amountTWD={nw.netWorth} />
            </span>
          </button>

          {/* Subtle Safe-to-Spend & AI Quick Pill */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="rounded-full bg-mist-100 px-3 py-1 font-semibold text-charcoal-700 dark:bg-charcoal-800 dark:text-slate-300">
              本月生活費還剩 <strong className="text-charcoal-900 dark:text-white"><MoneyText amountTWD={flex.remaining} /></strong>
            </span>
            <button
              onClick={() => openQuickAdd('voice')}
              className="inline-flex items-center gap-1 rounded-full border border-mist-200 bg-white px-3 py-1 font-bold text-charcoal-700 hover:bg-mist-50 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
            >
              <Sparkles className="h-3 w-3 text-sage-600 dark:text-emerald-400" /> 語音 / 拍收據
            </button>
          </div>
        </div>
      </section>

      {/* 2. OSIDORI SIGNATURE MONTHLY SUMMARY: Donut Ring + 收入 / 支出 / 結餘 + Category Legend */}
      <section className="home-card rounded-[28px] p-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActiveTab('ledger')}
            className="inline-flex items-center gap-1 text-sm font-extrabold text-charcoal-900 hover:opacity-75 dark:text-white"
          >
            本月收支
            <span className="ml-1 text-xs font-medium text-charcoal-500">12/01 – 12/31</span>
            <ChevronRight className="h-4 w-4 text-charcoal-500" />
          </button>

          {!isPersonal && settlement.unsettledTxs.length > 0 && (
            <button
              onClick={() => setSettlementModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-900 px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
            >
              <Scale className="h-3.5 w-3.5" />
              結算 <MoneyText amountTWD={settlement.transferAmount} />
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
          {/* Left: Clean Donut Ring */}
          <div className="mx-auto w-36 sm:col-span-4 sm:mx-0">
            <EChartBox option={donutOption} height={138} />
          </div>

          {/* Right: OsidOri 3-Line Income / Expense / Balance */}
          <div className="space-y-2.5 sm:col-span-8">
            <div className="flex items-center justify-between border-b border-mist-200/70 pb-2 dark:border-charcoal-800">
              <span className="text-xs font-semibold text-charcoal-500">收入</span>
              <span className="text-base font-extrabold text-sage-600 dark:text-emerald-400">
                <MoneyText amountTWD={monthlyStats.income} />
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-mist-200/70 pb-2 dark:border-charcoal-800">
              <span className="text-xs font-semibold text-charcoal-500">支出</span>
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

        {/* Compact Category Legend Pills */}
        {monthlyStats.slices.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-mist-200/70 pt-4 dark:border-charcoal-800">
            {monthlyStats.slices.map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-mist-50 px-2.5 py-1 text-[11px] font-semibold text-charcoal-700 dark:bg-charcoal-800 dark:text-slate-300"
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                <span>{s.name}</span>
                <MoneyText amountTWD={s.value} compact className="text-charcoal-500" />
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 3. OSIDORI SIGNATURE GOAL CARDS: Full-bleed Editorial Cover + Centered Circular Progress Ring */}
      <section>
        <div className="mb-3 flex items-center justify-between px-1">
          <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
            目標儲蓄
          </h3>
          <button
            onClick={() => setActiveTab('insights')}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
          >
            新增 / 管理 <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {visibleGoals.slice(0, 2).map((goal) => {
            const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
            const cover = goal.coverImage || './goal-kyoto.jpg';

            return (
              <div
                key={goal.id}
                className="home-card group overflow-hidden rounded-[26px] transition duration-300 hover:shadow-home-float"
              >
                {/* Full-bleed illustration with centered circular gauge overlay */}
                <div className="relative h-44 w-full overflow-hidden bg-mist-200">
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

                {/* Clean footer */}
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
                  <button
                    onClick={() => contributeGoal(goal.id, 3000)}
                    className="shrink-0 rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold text-charcoal-900 transition hover:bg-charcoal-900 hover:text-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                  >
                    + $3,000
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. UPCOMING FIXED BILLS WITH REAL BRAND LOGOS */}
      <section className="home-card rounded-[26px] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
            近期固定帳單與訂閱
          </h3>
          <button
            onClick={() => setActiveTab('ledger')}
            className="text-xs font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
          >
            查看全部 →
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {upcomingRecurring.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-2xl border border-mist-200/80 bg-mist-50/60 px-3.5 py-2.5 dark:border-charcoal-700 dark:bg-charcoal-800/50"
            >
              <div className="flex items-center gap-3">
                <ServiceBadge name={item.name} />
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal-900 dark:text-white">
                    <span>{item.name}</span>
                    {item.priceIncreased && (
                      <span className="rounded bg-clay-100 px-1.5 py-0.5 text-[10px] font-bold text-clay-500">
                        漲價
                      </span>
                    )}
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
    </div>
  );
};
