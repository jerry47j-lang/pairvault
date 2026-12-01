import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Compass,
  ExternalLink,
  HelpCircle,
  Plus,
  Scale,
  Sparkles,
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
    setActiveView,
    openQuickAdd,
    setSettlementModalOpen,
    setShareModalOpen,
    setTourOpen,
    contributeGoal,
  } = useApp();

  const [idealMonthlyExpense, setIdealMonthlyExpense] = useState(55000);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [hideGuideCard, setHideGuideCard] = useState(false);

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

  const freedomStats = useMemo(() => {
    const fireTarget = idealMonthlyExpense * 12 * 25;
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

  const markStep = (n: number) =>
    setCheckedSteps((prev) => (prev.includes(n) ? prev : [...prev, n]));

  const isPersonal = activeView === 'personal';

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Cozy Magazine-Style Home Welcome Strip with Illustration */}
      <div className="home-card relative overflow-hidden rounded-[28px]">
        <div className="grid grid-cols-1 items-center sm:grid-cols-12">
          <div className="p-6 sm:col-span-7 sm:p-7">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-mist-100 px-3 py-1 text-[11px] font-bold text-charcoal-700 dark:bg-charcoal-800 dark:text-slate-300">
              {isPersonal
                ? `👤 ${partners[activeUserId].name} 的私密口袋 · 僅自己可見`
                : `🏠 ${state.household.name} · 共同生活空間`}
            </div>
            <h2 className="mt-3 text-xl font-extrabold tracking-tight text-charcoal-900 dark:text-white sm:text-2xl">
              {isPersonal ? '照自己的步調，安靜累積底氣' : '把日常過得剛剛好，夢想自然靠近'}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-charcoal-500 dark:text-slate-400">
              {isPersonal
                ? '這裡的消費、投資與私房錢完全保密，別人不會看到。'
                : '共同生活費、旅遊目標與待結算都清楚透明，談錢不再尷尬。'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => openQuickAdd('manual')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                <Plus className="h-3.5 w-3.5" /> 記下一筆
              </button>
              <button
                onClick={() => setTourOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
              >
                <HelpCircle className="h-3.5 w-3.5" /> 3 步新手導覽
              </button>
            </div>
          </div>
          <div className="hidden h-full min-h-[180px] sm:col-span-5 sm:block">
            <img
              src={isPersonal ? './guide-spaces.jpg' : './home-hero.jpg'}
              alt="質感理財居家插畫"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* First-Time Friendly 3-Step Interactive Checklist (Zero Confusion!) */}
      {!hideGuideCard && (
        <div className="home-card rounded-[26px] p-5">
          <div className="flex items-center justify-between">
            <div className="text-xs font-extrabold text-charcoal-800 dark:text-white">
              🌿 新手快速上手（點一下跟著試試看 · {checkedSteps.length}/3）
            </div>
            <button
              onClick={() => setHideGuideCard(true)}
              className="text-[11px] font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
            >
              收起
            </button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              {
                id: 1,
                title: '1. 切換「自己 / 家」',
                sub: '體驗私密與共享兩個口袋',
                action: () => {
                  markStep(1);
                  setActiveView(isPersonal ? 'shared' : 'personal');
                },
              },
              {
                id: 2,
                title: '2. 試記一筆帳',
                sub: '3 秒輸入或說一句話記帳',
                action: () => {
                  markStep(2);
                  openQuickAdd('manual');
                },
              },
              {
                id: 3,
                title: '3. 看本月金錢流向',
                sub: '一眼看懂錢都流去哪裡',
                action: () => {
                  markStep(3);
                  setActiveTab('insights');
                },
              },
            ].map((s) => {
              const done = checkedSteps.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={s.action}
                  className={`flex items-start gap-2.5 rounded-2xl border p-3 text-left transition ${
                    done
                      ? 'border-sage-500/30 bg-sage-100/60 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                      : 'border-mist-200 bg-mist-50/70 hover:border-charcoal-500 dark:border-charcoal-700 dark:bg-charcoal-800/60'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-charcoal-500" />
                  )}
                  <div>
                    <div className="text-xs font-bold text-charcoal-900 dark:text-white">{s.title}</div>
                    <div className="mt-0.5 text-[11px] text-charcoal-500 dark:text-slate-400">
                      {s.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Row 2: Deep Charcoal "Safe-to-Spend" Card + Freedom Countdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="charcoal-card flex flex-col justify-between rounded-[28px] p-6 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between text-xs text-mist-300">
              <span className="font-semibold">本月還能安心花</span>
              <span className="tabular-nums">2026 / 12</span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <div className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                <MoneyText amountTWD={flex.remaining} />
              </div>
              <span className="text-xs text-slate-400">
                / 預算 <MoneyText amountTWD={flex.budget} />
              </span>
            </div>

            <div className="mt-5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    flex.pct > 92 ? 'bg-clay-500' : 'bg-mist-100'
                  }`}
                  style={{ width: `${Math.min(100, flex.pct)}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-300">
                <span>本月儲蓄率 {sankey.savingsRate}% · 節奏舒適</span>
                <span className="font-bold tabular-nums">已用 {flex.pct}%</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
            <span className="text-slate-300">
              目前總淨值 <strong className="text-white"><MoneyText amountTWD={nw.netWorth} /></strong>
            </span>
            <button
              onClick={() => setActiveTab('wealth')}
              className="inline-flex items-center gap-1 font-bold text-mist-100 hover:underline"
            >
              看資產與配息 <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Cozy Freedom Countdown */}
        <div className="home-card flex flex-col justify-between rounded-[28px] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-charcoal-700 dark:text-slate-200">
                <Compass className="h-4 w-4 text-sage-600 dark:text-emerald-400" />
                財務自由倒數
              </span>
              <span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-bold text-sage-600 tabular-nums dark:bg-emerald-500/15 dark:text-emerald-300">
                配息覆蓋 {freedomStats.passiveCoveragePct}%
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold text-charcoal-900 tabular-nums dark:text-white">
                {freedomStats.years}
              </span>
              <span className="text-sm font-bold text-charcoal-500">年</span>
              <span className="text-4xl font-extrabold text-charcoal-900 tabular-nums dark:text-white">
                {freedomStats.remMonths}
              </span>
              <span className="text-sm font-bold text-charcoal-500">
                個月 · {freedomStats.targetYear}
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] font-semibold text-charcoal-500 dark:text-slate-400">
                <span>滑動調整理想月生活費</span>
                <span className="font-bold text-charcoal-900 dark:text-white">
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
                className="mt-2 w-full cursor-pointer accent-charcoal-900 dark:accent-white"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-mist-200 pt-3 text-xs dark:border-charcoal-700">
            <span className="text-charcoal-500 dark:text-slate-400">
              自由目標 <MoneyText amountTWD={freedomStats.fireTarget} compact className="font-bold text-charcoal-900 dark:text-white" />
            </span>
            <span className="font-extrabold text-sage-600 tabular-nums dark:text-emerald-400">
              已達成 {freedomStats.progressPct}%
            </span>
          </div>
        </div>
      </div>

      {/* Compact Partner Settlement Bar (Shared Home view only) */}
      {!isPersonal && (
        <div className="home-card flex flex-col items-start justify-between gap-3 rounded-[26px] px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mist-100 text-charcoal-800 dark:bg-charcoal-800 dark:text-slate-200">
              <Scale className="h-5 w-5" />
            </div>
            {settlement.unsettledTxs.length === 0 ? (
              <div className="flex items-center gap-2 text-sm font-bold text-sage-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> 本月共同帳已結清
              </div>
            ) : (
              <div>
                <div className="text-xs font-semibold text-charcoal-500 dark:text-slate-400">
                  {partners[settlement.fromUser].avatar} {partners[settlement.fromUser].name} 應轉給{' '}
                  {partners[settlement.toUser].avatar} {partners[settlement.toUser].name}（
                  {settlement.unsettledTxs.length} 筆待結算）
                </div>
                <div className="text-xl font-extrabold text-charcoal-900 dark:text-white">
                  <MoneyText amountTWD={settlement.transferAmount} />
                </div>
              </div>
            )}
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <button
              onClick={() => setActiveTab('ledger')}
              className="flex-1 rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200 sm:flex-none"
            >
              看明細
            </button>
            <button
              onClick={() => setSettlementModalOpen(true)}
              className="flex-1 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900 sm:flex-none"
            >
              一鍵結算 →
            </button>
          </div>
        </div>
      )}

      {/* Row 3: Illustrated Dream Goals + Upcoming Bills */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="home-card overflow-hidden rounded-[28px] lg:col-span-7">
          <div className="relative h-28 w-full overflow-hidden bg-mist-100">
            <img src="./dreams-hero.jpg" alt="夢想存錢罐" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/65 via-charcoal-950/15 to-transparent" />
            <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between text-white">
              <h3 className="text-sm font-extrabold">🎯 夢想存錢罐</h3>
              <button
                onClick={() => setActiveTab('insights')}
                className="text-xs font-semibold text-mist-100 hover:underline"
              >
                管理全部 →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
            {visibleGoals.slice(0, 2).map((goal) => {
              const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              const mePct =
                goal.currentAmount > 0
                  ? Math.round((goal.meContributed / goal.currentAmount) * 100)
                  : 50;
              return (
                <div
                  key={goal.id}
                  className="flex flex-col justify-between rounded-2xl border border-mist-200 bg-mist-50/70 p-4 dark:border-charcoal-700 dark:bg-charcoal-800/60"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-charcoal-900 dark:text-white">
                        {goal.emoji} {goal.name}
                      </span>
                      <span className="text-xs font-extrabold text-charcoal-700 tabular-nums dark:text-slate-200">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-1.5 text-lg font-extrabold text-charcoal-900 dark:text-white">
                      <MoneyText amountTWD={goal.currentAmount} />
                      <span className="ml-1 text-[11px] font-medium text-charcoal-500">
                        / <MoneyText amountTWD={goal.targetAmount} compact />
                      </span>
                    </div>

                    <div className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-mist-200 dark:bg-charcoal-700">
                      <div className="bg-charcoal-900 dark:bg-white" style={{ width: `${(pct * mePct) / 100}%` }} />
                      <div className="bg-sage-500" style={{ width: `${(pct * (100 - mePct)) / 100}%` }} />
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-charcoal-500 dark:text-slate-400">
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
                    className="mt-3 w-full rounded-xl border border-mist-200 bg-white py-1.5 text-xs font-bold text-charcoal-800 transition hover:bg-charcoal-900 hover:text-white dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-slate-200 dark:hover:bg-white dark:hover:text-charcoal-900"
                  >
                    + 存入 $3,000
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="home-card rounded-[28px] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
              <CalendarClock className="h-4 w-4 text-charcoal-600 dark:text-slate-300" />
              近期固定扣款
            </h3>
            <button
              onClick={() => openQuickAdd('voice')}
              className="inline-flex items-center gap-1 text-xs font-bold text-sage-600 hover:underline dark:text-emerald-400"
            >
              <Sparkles className="h-3.5 w-3.5" /> AI 語音記帳
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {upcomingRecurring.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-mist-200/80 bg-mist-50/70 px-3.5 py-3 dark:border-charcoal-700 dark:bg-charcoal-800/60"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{item.emoji}</span>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal-900 dark:text-white">
                      {item.name}
                      {item.priceIncreased && (
                        <span className="rounded bg-clay-100 px-1.5 py-0.5 text-[10px] font-bold text-clay-500">
                          費率異動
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
        </div>
      </div>

      {/* Warm Editorial Footer Strip: 質感理財 · 下載方舟 */}
      <div className="home-card flex flex-wrap items-center justify-between gap-3 rounded-[26px] px-5 py-4">
        <div className="flex items-center gap-3">
          <img src="./icon.jpg" alt="PairVault" className="h-9 w-9 rounded-xl object-cover" />
          <div>
            <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
              質感理財 · 讓自己與在意的人，都能安心過好生活
            </div>
            <div className="text-[11px] text-charcoal-500 dark:text-slate-400">
              免綁銀行 · 開源自主 · 歡迎分享給朋友
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShareModalOpen(true)}
            className="rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
          >
            分享邀請
          </button>
          <a
            href={SHARE_ARK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
          >
            下載方舟 <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
