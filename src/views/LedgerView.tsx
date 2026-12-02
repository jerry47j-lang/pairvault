import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import {
  ArrowUpRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  MessageCircle,
  Pencil,
  PieChart,
  Plus,
  Scale,
  Search,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateSettlement, filterBySpace, toTWD } from '../utils/financeEngine';
import { EChartBox } from '../components/EChartBox';
import { InfoTip } from '../components/InfoTip';
import { MoneyText } from '../components/MoneyText';
import { UserAvatar } from '../components/UserAvatar';

export const LedgerView: React.FC = () => {
  const {
    state,
    selectedMonth,
    shiftSelectedMonth,
    updateTransaction,
    deleteTransaction,
    promoteToShared,
    toggleReaction,
    addComment,
    setSettlementModalOpen,
    setCheckInModalOpen,
    openQuickAdd,
  } = useApp();

  // OsidOri Screen 3 signature 3-tab monthly ledger: 收支明細 | 支出分擔 | 收支日曆
  const [ledgerTab, setLedgerTab] = useState<'list' | 'split' | 'calendar'>('list');
  const [splitFilter, setSplitFilter] = useState<'all' | 'joint' | 'me' | 'partner'>('all');
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unsettled' | 'expense' | 'income'>('all');
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [editMerchant, setEditMerchant] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('food');

  const { activeView, activeUserId, categories, partners, darkMode } = state;
  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const [selYear, selMonthNum] = selectedMonth.split('-').map(Number);

  const scopedTxs = useMemo(
    () =>
      filterBySpace(state.transactions, activeView, activeUserId).filter((tx) =>
        tx.date.startsWith(selectedMonth)
      ),
    [state.transactions, activeView, activeUserId, selectedMonth]
  );

  const visibleTxs = useMemo(() => {
    return scopedTxs.filter((tx) => {
      if (filterType === 'unsettled' && (tx.scope !== 'shared' || tx.isSettled || tx.type !== 'expense')) {
        return false;
      }
      if (filterType === 'expense' && tx.type !== 'expense') return false;
      if (filterType === 'income' && tx.type !== 'income') return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const catName = catMap.get(tx.categoryId)?.name ?? '';
        return (
          tx.merchant.toLowerCase().includes(q) ||
          tx.note.toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [scopedTxs, filterType, search, catMap]);

  // OsidOri "分担の可視化" Contribution Breakdown
  const splitBreakdown = useMemo(() => {
    const sharedExpenses = state.transactions.filter(
      (t) => t.scope === 'shared' && t.type === 'expense'
    );
    let jointTotal = 0;
    let meTotal = 0;
    let partnerTotal = 0;
    let jointCount = 0;
    let meCount = 0;
    let partnerCount = 0;

    for (const tx of sharedExpenses) {
      const amt = toTWD(tx.amount, tx.currency);
      if (tx.paidBy === 'joint') {
        jointTotal += amt;
        jointCount++;
      } else if (tx.paidBy === 'me') {
        meTotal += amt;
        meCount++;
      } else {
        partnerTotal += amt;
        partnerCount++;
      }
    }

    const total = Math.max(1, jointTotal + meTotal + partnerTotal);
    const filteredList =
      splitFilter === 'all'
        ? sharedExpenses
        : sharedExpenses.filter((t) => t.paidBy === splitFilter);

    return {
      total: jointTotal + meTotal + partnerTotal,
      jointTotal,
      meTotal,
      partnerTotal,
      jointPct: Math.round((jointTotal / total) * 100),
      mePct: Math.round((meTotal / total) * 100),
      partnerPct: Math.round((partnerTotal / total) * 100),
      jointCount,
      meCount,
      partnerCount,
      diff: Math.abs(meTotal - partnerTotal),
      filteredList,
    };
  }, [state.transactions, splitFilter]);

  const splitDonutOption: EChartsOption = useMemo(
    () => ({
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
          label: { show: false },
          itemStyle: {
            borderColor: darkMode ? '#22252A' : '#FFFFFF',
            borderWidth: 2,
          },
          data: [
            { name: '共同公基金', value: splitBreakdown.jointTotal, itemStyle: { color: '#5C7668' } },
            { name: `${partners.me.name}先付`, value: splitBreakdown.meTotal, itemStyle: { color: '#22252A' } },
            { name: `${partners.partner.name}先付`, value: splitBreakdown.partnerTotal, itemStyle: { color: '#A86D5B' } },
          ].filter((d) => d.value > 0),
        },
      ],
    }),
    [splitBreakdown, partners, darkMode, state.privacyBlur]
  );

  const settlement = calculateSettlement(state.transactions);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof visibleTxs>();
    for (const tx of visibleTxs) {
      const list = map.get(tx.date) ?? [];
      list.push(tx);
      map.set(tx.date, list);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [visibleTxs]);

  const calendarDays = useMemo(() => {
    const dailyTotals = new Map<number, { expense: number; income: number }>();
    for (const tx of visibleTxs) {
      if (!tx.date.startsWith('2026-12') && !tx.date.startsWith('2026-11')) continue;
      const day = parseInt(tx.date.slice(8, 10), 10);
      const cur = dailyTotals.get(day) ?? { expense: 0, income: 0 };
      const amt = toTWD(tx.amount, tx.currency);
      if (tx.type === 'expense') cur.expense += amt;
      if (tx.type === 'income') cur.income += amt;
      dailyTotals.set(day, cur);
    }
    return Array.from({ length: 31 }, (_, i) => {
      const day = i + 1;
      const stat = dailyTotals.get(day) ?? { expense: 0, income: 0 };
      return { day, ...stat };
    });
  }, [visibleTxs]);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Row 1: Crisp Month Switcher + Primary Add CTA (Zero horizontal crowding on mobile!) */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-2xl border border-mist-200 bg-white px-2.5 py-1.5 shadow-sm dark:border-charcoal-700 dark:bg-charcoal-900">
          <button
            type="button"
            onClick={() => shiftSelectedMonth(-1)}
            aria-label="上個月"
            className="rounded-lg p-1 text-charcoal-600 hover:bg-mist-100 dark:text-slate-300 dark:hover:bg-charcoal-800"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[88px] whitespace-nowrap text-center text-xs font-extrabold tabular-nums text-charcoal-900 dark:text-white">
            {selYear} 年 {selMonthNum} 月
          </span>
          <button
            type="button"
            onClick={() => shiftSelectedMonth(1)}
            aria-label="下個月"
            className="rounded-lg p-1 text-charcoal-600 hover:bg-mist-100 dark:text-slate-300 dark:hover:bg-charcoal-800"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => openQuickAdd('manual')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-2xl bg-charcoal-900 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-charcoal-800 active:scale-[0.98] dark:bg-white dark:text-charcoal-900"
          >
            <Plus className="h-3.5 w-3.5" /> 記一筆收支
          </button>
          <InfoTip
            title="生活帳本怎麼看？"
            text="這裡只記錄你主動記下的收支（薪水、打工、大筆開銷）。小零錢不用記，月底點首頁「更新目前餘額」就好！"
          />
        </div>
      </div>

      {/* Row 2: Full-Width Horizontal Tabs (Guaranteed whitespace-nowrap — NEVER vertical text!) */}
      <div className="home-card flex flex-col gap-2 rounded-[24px] p-2 sm:flex-row sm:items-center sm:justify-between">
        <div
          className={`grid w-full gap-1 rounded-2xl bg-mist-100 p-1 dark:bg-charcoal-800 sm:flex sm:w-auto ${
            state.household.isSoloMode ? 'grid-cols-2' : 'grid-cols-3'
          }`}
        >
          {(
            state.household.isSoloMode
              ? ([
                  ['list', '收支明細', List],
                  ['calendar', '收支日曆', Calendar],
                ] as const)
              : ([
                  ['list', '收支明細', List],
                  ['split', '支出分擔', PieChart],
                  ['calendar', '收支日曆', Calendar],
                ] as const)
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setLedgerTab(id)}
              className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition ${
                ledgerTab === id
                  ? 'bg-charcoal-900 text-white shadow-sm dark:bg-white dark:text-charcoal-900'
                  : 'text-charcoal-600 dark:text-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 px-1 sm:justify-end">
          <button
            onClick={() => setCheckInModalOpen(true)}
            className="whitespace-nowrap text-[11px] font-bold text-sage-600 hover:underline dark:text-emerald-300"
          >
            直接更新銀行餘額 →
          </button>

          {!state.household.isSoloMode && (
            <button
              onClick={() => setSettlementModalOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-mist-200 bg-mist-50 px-3 py-1.5 text-xs font-extrabold text-charcoal-900 hover:bg-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            >
              <Scale className="h-3.5 w-3.5" />
              月底結算
              {settlement.transferAmount > 0 && (
                <span className="rounded-md bg-sage-100 px-1.5 py-0.5 text-[10px] text-sage-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                  <MoneyText amountTWD={settlement.transferAmount} />
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* TAB 2: OSIDORI "支出分擔" VISUALIZATION (分担の可視化) */}
      {ledgerTab === 'split' ? (
        <div className="space-y-4">
          <div className="home-card rounded-[28px] p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-charcoal-900 dark:text-white">
                  本月共同支出分擔比例
                </h3>
                <p className="mt-0.5 text-xs text-charcoal-500">
                  清楚看見「共同公基金」與「雙方各自代墊」的真實付出
                </p>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-charcoal-500">共同總支出</div>
                <div className="text-lg font-extrabold text-charcoal-900 dark:text-white">
                  <MoneyText amountTWD={splitBreakdown.total} />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="mx-auto w-40 sm:col-span-4 sm:mx-0">
                <EChartBox option={splitDonutOption} height={150} />
              </div>

              <div className="space-y-3 sm:col-span-8">
                {[
                  {
                    label: '共同公基金支付',
                    dot: 'bg-sage-600',
                    amount: splitBreakdown.jointTotal,
                    pct: splitBreakdown.jointPct,
                    count: splitBreakdown.jointCount,
                  },
                  {
                    label: `${partners.me.name}先代墊`,
                    dot: 'bg-charcoal-900 dark:bg-white',
                    amount: splitBreakdown.meTotal,
                    pct: splitBreakdown.mePct,
                    count: splitBreakdown.meCount,
                  },
                  {
                    label: `${partners.partner.name}先代墊`,
                    dot: 'bg-clay-500',
                    amount: splitBreakdown.partnerTotal,
                    pct: splitBreakdown.partnerPct,
                    count: splitBreakdown.partnerCount,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-2xl bg-mist-50 px-4 py-2.5 dark:bg-charcoal-800/70"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${row.dot}`} />
                      <div>
                        <div className="text-xs font-bold text-charcoal-900 dark:text-white">
                          {row.label}
                        </div>
                        <div className="text-[10px] text-charcoal-500">{row.count} 筆</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                        <MoneyText amountTWD={row.amount} />
                      </div>
                      <div className="text-[11px] font-bold text-charcoal-500 tabular-nums">
                        {row.pct}%
                      </div>
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-between border-t border-mist-200 pt-3 text-xs dark:border-charcoal-700">
                  <span className="font-semibold text-charcoal-600 dark:text-slate-300">
                    雙方代墊差額（可點右上角「月底結算」調整比例並清零）
                  </span>
                  <strong className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                    <MoneyText amountTWD={splitBreakdown.diff} />
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Pills + Itemized Breakdown */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', '全部共同支出'],
                ['joint', '共同公基金'],
                ['me', `${partners.me.name}代墊`],
                ['partner', `${partners.partner.name}代墊`],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setSplitFilter(k)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  splitFilter === k
                    ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                    : 'border border-mist-200 bg-white text-charcoal-600 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="home-card divide-y divide-mist-200/70 overflow-hidden rounded-[24px] dark:divide-charcoal-800">
            {splitBreakdown.filteredList.map((tx) => {
              const cat = catMap.get(tx.categoryId);
              return (
                <div key={tx.id} className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    {tx.paidBy === 'joint' ? (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage-100 text-[10px] font-bold text-sage-600">
                        共
                      </span>
                    ) : (
                      <UserAvatar id={tx.paidBy} name={partners[tx.paidBy].name} size="sm" />
                    )}
                    <div>
                      <div className="text-sm font-bold text-charcoal-900 dark:text-white">
                        {tx.merchant}
                      </div>
                      <div className="text-[11px] text-charcoal-500">
                        {tx.date} · {cat?.name} ·{' '}
                        {tx.isSettled ? '已結清' : '待結算'}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                    <MoneyText amountTWD={toTWD(tx.amount, tx.currency)} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : ledgerTab === 'calendar' ? (
        /* TAB 3: CLICKABLE CALENDAR VIEW */
        <div className="home-card rounded-[28px] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                {selYear} 年 {selMonthNum} 月
              </h3>
              <p className="text-[11px] text-charcoal-500">點任一日期可直接補記那一天的收支</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage-600 dark:text-emerald-400">
              <Star className="h-3 w-3 fill-sage-500 text-sage-500" /> 無消費日
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-charcoal-500">
            {['日', '一', '二', '三', '四', '五', '六'].map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {Array.from({ length: new Date(selYear, selMonthNum - 1, 1).getDay() }).map((_, i) => (
              <div key={`pad_${i}`} />
            ))}
            {calendarDays
              .slice(0, new Date(selYear, selMonthNum, 0).getDate())
              .map((d) => {
                const dateStr = `${selectedMonth}-${String(d.day).padStart(2, '0')}`;
                const noSpend = d.expense === 0 && d.day <= new Date().getDate();
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => openQuickAdd('manual', dateStr)}
                    title={`點此新增 ${dateStr} 的紀錄`}
                    className="flex min-h-[66px] flex-col justify-between rounded-2xl border border-mist-200/80 bg-mist-50/50 p-2 text-left transition hover:border-charcoal-800 hover:bg-white dark:border-charcoal-700 dark:bg-charcoal-800/40 dark:hover:border-white"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-xs font-bold text-charcoal-800 dark:text-slate-200">{d.day}</span>
                      {noSpend && <Star className="h-3 w-3 fill-sage-500 text-sage-500" />}
                    </div>
                    <div className="w-full space-y-0.5 text-[10px] font-bold">
                      {d.income > 0 && (
                        <div className="truncate text-sage-600 dark:text-emerald-400">
                          +<MoneyText amountTWD={d.income} compact />
                        </div>
                      )}
                      {d.expense > 0 && (
                        <div className="truncate text-clay-500">
                          -<MoneyText amountTWD={d.expense} compact />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
          </div>
        </div>
      ) : (
        /* TAB 1: ITEMIZED LIST WITH SEARCH & ONE-CLICK PROMOTE */
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜尋商家、分類..."
                className="w-full rounded-2xl border border-mist-200 bg-white py-2 pl-10 pr-4 text-xs text-charcoal-900 outline-none focus:border-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                state.household.isSoloMode
                  ? ([
                      ['all', '全部'],
                      ['expense', '支出'],
                      ['income', '收入'],
                    ] as const)
                  : ([
                      ['all', '全部'],
                      ['unsettled', '待結算'],
                      ['expense', '支出'],
                      ['income', '收入'],
                    ] as const)
              ).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setFilterType(val)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    filterType === val
                      ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                      : 'border border-mist-200 bg-white text-charcoal-600 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {grouped.length === 0 ? (
            <div className="home-card overflow-hidden rounded-[28px]">
              <div className="flex flex-col items-center bg-[#F6F5F1] px-6 pb-5 pt-6 text-center dark:bg-charcoal-800/50">
                <img
                  src="./lineart-notebook.jpg"
                  alt="全新的一頁帳本"
                  className="h-32 w-60 object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl"
                />
                <div className="mt-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                  這個月還是全新的一頁
                </div>
                <p className="mt-1 text-xs leading-relaxed text-charcoal-500">
                  小零錢不用記。領薪水或有大筆開銷時，點下方按鈕隨手記一筆就好。
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 p-4">
                <button
                  onClick={() => openQuickAdd('manual', undefined, 'expense')}
                  className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-2xl bg-charcoal-900 py-2.5 text-xs font-extrabold text-white transition hover:bg-charcoal-800 active:scale-95 dark:bg-white dark:text-charcoal-900"
                >
                  <Plus className="h-3.5 w-3.5" /> 記一筆支出
                </button>
                <button
                  onClick={() => openQuickAdd('manual', undefined, 'income')}
                  className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-2xl border border-sage-200 bg-sage-100/80 py-2.5 text-xs font-extrabold text-sage-600 transition hover:bg-sage-100 active:scale-95 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                >
                  <Plus className="h-3.5 w-3.5" /> 記一筆收入
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {grouped.map(([dateStr, txs]) => {
                const dayExpense = txs
                  .filter((t) => t.type === 'expense')
                  .reduce((s, t) => s + toTWD(t.amount, t.currency), 0);

                return (
                  <div key={dateStr} className="home-card overflow-hidden rounded-[24px]">
                    <div className="flex items-center justify-between border-b border-mist-200/70 bg-mist-50/70 px-5 py-2.5 text-[11px] font-bold text-charcoal-500 dark:border-charcoal-700 dark:bg-charcoal-800/60 dark:text-slate-400">
                      <span>{dateStr}</span>
                      {dayExpense > 0 && <MoneyText amountTWD={-dayExpense} />}
                    </div>

                    <div className="divide-y divide-mist-200/60 dark:divide-charcoal-800">
                      {txs.map((tx) => {
                        const cat = catMap.get(tx.categoryId);
                        const amtTWD = toTWD(tx.amount, tx.currency);
                        const isExpanded = expandedTxId === tx.id;
                        const payerLabel =
                          tx.paidBy === 'joint' ? '公基金' : `${partners[tx.paidBy].name}付`;

                        return (
                          <div key={tx.id} className="px-5 py-3.5 transition hover:bg-mist-50/70 dark:hover:bg-charcoal-800/40">
                            <div className="flex items-center justify-between gap-3">
                              <div
                                className="flex flex-1 cursor-pointer items-center gap-3.5"
                                onClick={() => setExpandedTxId(isExpanded ? null : tx.id)}
                              >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mist-100 text-lg dark:bg-charcoal-800">
                                  {cat?.emoji ?? '💸'}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="truncate text-sm font-bold text-charcoal-900 dark:text-white">
                                      {tx.merchant}
                                    </span>
                                    {tx.scope === 'shared' && tx.type === 'expense' && !tx.isSettled && (
                                      <span className="rounded bg-mist-200 px-1.5 py-0.5 text-[10px] font-bold text-charcoal-700 dark:bg-charcoal-700 dark:text-slate-200">
                                        待結算
                                      </span>
                                    )}
                                  </div>

                                  {(tx.merchant !== cat?.name ||
                                    (tx.scope === 'shared' && tx.type === 'expense') ||
                                    tx.reactions.length > 0 ||
                                    tx.comments.length > 0) && (
                                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-charcoal-500 dark:text-slate-400">
                                      {tx.merchant !== cat?.name && <span>{cat?.name}</span>}
                                      {tx.scope === 'shared' && tx.type === 'expense' && (
                                        <span>{tx.merchant !== cat?.name ? '· ' : ''}{payerLabel}</span>
                                      )}
                                      {tx.reactions.length > 0 && (
                                        <span>{tx.reactions.map((r) => r.emoji).join(' ')}</span>
                                      )}
                                      {tx.comments.length > 0 && (
                                        <span className="inline-flex items-center gap-0.5">
                                          <MessageCircle className="h-3 w-3" /> {tx.comments.length}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                {!state.household.isSoloMode && tx.scope === 'personal' && tx.type === 'expense' && (
                                  <button
                                    onClick={() => promoteToShared(tx.id)}
                                    className="inline-flex items-center gap-0.5 rounded-lg border border-mist-300 bg-mist-100 px-2 py-1 text-[10px] font-bold text-charcoal-800 hover:bg-charcoal-900 hover:text-white dark:border-charcoal-600 dark:bg-charcoal-800 dark:text-slate-200"
                                  >
                                    <ArrowUpRight className="h-3 w-3" /> 轉到家
                                  </button>
                                )}
                                <div
                                  className={`text-sm font-extrabold ${
                                    tx.type === 'income'
                                      ? 'text-sage-600 dark:text-emerald-400'
                                      : 'text-charcoal-900 dark:text-white'
                                  }`}
                                >
                                  <MoneyText
                                    amountTWD={tx.type === 'income' ? amtTWD : -amtTWD}
                                    showSign={tx.type === 'income'}
                                  />
                                </div>
                                <button
                                  onClick={() => {
                                    if (editingTxId === tx.id) {
                                      setEditingTxId(null);
                                    } else {
                                      setEditingTxId(tx.id);
                                      setEditMerchant(tx.merchant);
                                      setEditAmount(String(tx.amount));
                                      setEditDate(tx.date);
                                      setEditCategoryId(tx.categoryId);
                                    }
                                  }}
                                  title="編輯這筆紀錄"
                                  className="rounded-lg p-1 text-charcoal-500 hover:bg-mist-100 hover:text-charcoal-900 dark:hover:bg-charcoal-800"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => deleteTransaction(tx.id)}
                                  title="刪除這筆紀錄"
                                  className="rounded-lg p-1 text-charcoal-500 hover:text-clay-500"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            {editingTxId === tx.id && (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const num = Number(editAmount) || 0;
                                  if (num <= 0 || !editMerchant.trim()) return;
                                  updateTransaction(tx.id, {
                                    merchant: editMerchant.trim(),
                                    amount: num,
                                    date: editDate,
                                    categoryId: editCategoryId,
                                  });
                                  setEditingTxId(null);
                                }}
                                className="mt-3 grid grid-cols-2 gap-2 rounded-2xl border border-mist-200 bg-mist-50 p-3 dark:border-charcoal-700 dark:bg-charcoal-800 sm:grid-cols-12"
                              >
                                <input
                                  value={editMerchant}
                                  onChange={(e) => setEditMerchant(e.target.value)}
                                  placeholder="項目名稱"
                                  className="col-span-2 rounded-xl border border-mist-200 bg-white px-2.5 py-1.5 text-xs font-bold text-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white sm:col-span-4"
                                />
                                <input
                                  type="number"
                                  value={editAmount}
                                  onChange={(e) => setEditAmount(e.target.value)}
                                  placeholder="金額"
                                  className="rounded-xl border border-mist-200 bg-white px-2.5 py-1.5 text-xs font-extrabold tabular-nums text-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white sm:col-span-2"
                                />
                                <input
                                  type="date"
                                  value={editDate}
                                  onChange={(e) => setEditDate(e.target.value)}
                                  className="rounded-xl border border-mist-200 bg-white px-2 py-1.5 text-xs text-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white sm:col-span-3"
                                />
                                <div className="col-span-2 flex gap-1.5 sm:col-span-3">
                                  <button
                                    type="submit"
                                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-charcoal-900 px-3 py-1.5 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                                  >
                                    <Check className="h-3.5 w-3.5" /> 儲存
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingTxId(null)}
                                    className="rounded-xl border border-mist-300 bg-white px-2.5 py-1.5 text-xs font-bold text-charcoal-600 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-slate-300"
                                  >
                                    取消
                                  </button>
                                </div>
                              </form>
                            )}

                            {isExpanded && (
                              <div className="mt-3 rounded-2xl border border-mist-200 bg-mist-50 p-3 dark:border-charcoal-700 dark:bg-charcoal-800 animate-fade-in">
                                {tx.note && (
                                  <div className="mb-2 text-xs text-charcoal-600 dark:text-slate-300">
                                    備註：{tx.note}
                                  </div>
                                )}
                                <div className="flex items-center gap-1.5">
                                  {['❤️', '👍', '😋', '🎉'].map((em) => (
                                    <button
                                      key={em}
                                      onClick={() => toggleReaction(tx.id, em)}
                                      className="rounded-full border border-mist-200 bg-white px-2.5 py-0.5 text-sm transition hover:scale-110 dark:border-charcoal-600 dark:bg-charcoal-900"
                                    >
                                      {em}
                                    </button>
                                  ))}
                                </div>

                                {tx.comments.length > 0 && (
                                  <div className="mt-2 space-y-1">
                                    {tx.comments.map((c) => (
                                      <div key={c.id} className="text-xs text-charcoal-600 dark:text-slate-300">
                                        <strong className="text-charcoal-900 dark:text-white">
                                          {partners[c.userId].name}：
                                        </strong>
                                        {c.text}
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <div className="mt-2.5 flex gap-2">
                                  <input
                                    value={commentDraft}
                                    onChange={(e) => setCommentDraft(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' && commentDraft.trim()) {
                                        addComment(tx.id, commentDraft);
                                        setCommentDraft('');
                                      }
                                    }}
                                    placeholder="留句話給家人或伴侶..."
                                    className="flex-1 rounded-xl border border-mist-200 bg-white px-3 py-1.5 text-xs outline-none dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                                  />
                                  <button
                                    onClick={() => {
                                      if (!commentDraft.trim()) return;
                                      addComment(tx.id, commentDraft);
                                      setCommentDraft('');
                                    }}
                                    className="inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-3 py-1.5 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                                  >
                                    <Send className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
