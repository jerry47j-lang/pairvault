import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { Building2, Coins, Plus, Trash2, TrendingUp, Users, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateDividendCalendar,
  calculateNetWorthMetrics,
  filterBySpace,
  toTWD,
} from '../utils/financeEngine';
import { EChartBox } from '../components/EChartBox';
import { MoneyText } from '../components/MoneyText';
import { CurrencyCode } from '../types/finance';

export const WealthView: React.FC = () => {
  const { state, addHolding, deleteHolding } = useApp();
  const [subTab, setSubTab] = useState<'dividends' | 'accounts'>('dividends');
  const [range, setRange] = useState<'6M' | '1Y'>('1Y');
  const [includeFamilyTotal, setIncludeFamilyTotal] = useState(false);
  const [showAddHolding, setShowAddHolding] = useState(false);

  const [symbol, setSymbol] = useState('00919.TW');
  const [name, setName] = useState('群益台灣精選高息');
  const [shares, setShares] = useState(5000);
  const [avgCost, setAvgCost] = useState(23.5);
  const [currentPrice, setCurrentPrice] = useState(25.2);
  const [currency, setCurrency] = useState<CurrencyCode>('TWD');
  const [yieldPct, setYieldPct] = useState(9.2);

  const { activeView, activeUserId, darkMode } = state;
  const effectiveView = includeFamilyTotal ? 'combined' : activeView;
  const visibleAccounts = filterBySpace(state.accounts, effectiveView, activeUserId);
  const visibleHoldings = filterBySpace(state.holdings, effectiveView, activeUserId);

  const nw = calculateNetWorthMetrics(
    state.accounts,
    state.holdings,
    effectiveView,
    activeUserId,
    includeFamilyTotal
  );
  const divs = calculateDividendCalendar(visibleHoldings);

  const netWorthChartOption: EChartsOption = useMemo(() => {
    const slice = range === '6M' ? state.netWorthHistory.slice(-6) : state.netWorthHistory;
    const labels = slice.map((s) => s.label);
    const values = slice.map((s) => {
      if (effectiveView === 'personal') {
        return activeUserId === 'me' ? s.mePersonal - s.liabilities : s.partnerPersonal;
      }
      if (effectiveView === 'shared') return s.shared;
      return s.mePersonal + s.partnerPersonal + s.shared - s.liabilities;
    });

    const accent = '#E7E6E0';

    return {
      grid: { left: 10, right: 14, top: 18, bottom: 24, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#22252A',
        borderColor: '#3E434B',
        textStyle: { color: '#FAF9F6', fontSize: 12 },
        valueFormatter: (v) =>
          state.privacyBlur ? '••••••' : `NT$${Number(v).toLocaleString('zh-TW')}`,
      },
      xAxis: {
        type: 'category',
        data: labels,
        boundaryGap: false,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#9CA3AF', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
        axisLabel: {
          color: '#9CA3AF',
          fontSize: 11,
          formatter: (val: number) => (state.privacyBlur ? '•••' : `${(val / 10000).toFixed(0)}萬`),
        },
      },
      series: [
        {
          name: '總淨值',
          type: 'line',
          smooth: 0.35,
          symbol: 'circle',
          symbolSize: 7,
          data: values,
          itemStyle: { color: accent },
          lineStyle: { width: 2.5, color: accent },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(231, 230, 224, 0.25)' },
                { offset: 1, color: 'rgba(231, 230, 224, 0.0)' },
              ],
            },
          },
        },
      ],
    };
  }, [state.netWorthHistory, range, effectiveView, activeUserId, state.privacyBlur]);

  const dividendBarOption: EChartsOption = useMemo(() => {
    return {
      grid: { left: 8, right: 8, top: 18, bottom: 22, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#22252A',
        borderColor: '#3E434B',
        textStyle: { color: '#FAF9F6', fontSize: 12 },
        formatter: (params: unknown) => {
          const arr = params as { dataIndex: number; name: string; value: number }[];
          const item = arr?.[0];
          if (!item) return '';
          if (state.privacyBlur) return `${item.name}：••••••`;
          const m = divs.monthly[item.dataIndex];
          const lines = m.details.map((d) => `${d.symbol}：NT$${d.amount.toLocaleString()}`);
          return `<div style="font-weight:700;margin-bottom:4px">${item.name} · NT$${item.value.toLocaleString()}</div>${
            lines.length ? lines.join('<br/>') : '無配息'
          }`;
        },
      },
      xAxis: {
        type: 'category',
        data: divs.monthly.map((m) => m.label),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: darkMode ? '#9CA3AF' : '#595F69', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: darkMode ? 'rgba(255,255,255,0.06)' : '#ECEBE6' } },
        axisLabel: {
          color: darkMode ? '#9CA3AF' : '#767C87',
          fontSize: 10,
          formatter: (val: number) => (state.privacyBlur ? '••' : `$${val.toLocaleString()}`),
        },
      },
      series: [
        {
          type: 'bar',
          barWidth: '52%',
          data: divs.monthly.map((m) => m.amount),
          itemStyle: {
            borderRadius: [8, 8, 2, 2],
            color: darkMode ? '#D6D4CC' : '#3E434B',
          },
        },
      ],
    };
  }, [divs.monthly, darkMode, state.privacyBlur]);

  const handleCreateHolding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol.trim() || shares <= 0) return;
    addHolding({
      ownerId: activeUserId,
      scope: activeView === 'personal' ? 'personal' : 'shared',
      symbol: symbol.trim().toUpperCase(),
      name: name.trim() || symbol.trim().toUpperCase(),
      market: currency === 'USD' ? 'US' : currency === 'JPY' ? 'JP' : 'TW',
      shares,
      avgCost,
      currentPrice,
      currency,
      dividendYieldPct: yieldPct,
      payoutMonths: [3, 6, 9, 12],
      sector: '自訂',
    });
    setShowAddHolding(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Deep Charcoal Net Worth Hero */}
      <div className="charcoal-card rounded-[28px] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-mist-300">
              <TrendingUp className="h-4 w-4" />
              {includeFamilyTotal ? '全家庭合計總淨值（隱藏對方私密明細）' : '目前空間總淨值'}
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                <MoneyText amountTWD={nw.netWorth} />
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-mist-100">
                +14.3% 今年
              </span>
            </div>
            <div className="mt-2 flex gap-4 text-xs text-slate-300">
              <span>
                資產 <strong className="text-white"><MoneyText amountTWD={nw.assets} /></strong>
              </span>
              <span>
                負債 <strong className="text-clay-100">-<MoneyText amountTWD={nw.liabilities} /></strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIncludeFamilyTotal((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                includeFamilyTotal
                  ? 'border-white bg-white text-charcoal-900'
                  : 'border-white/20 bg-white/5 text-mist-100 hover:bg-white/15'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              {includeFamilyTotal ? '已合併家庭總額' : '合併看家庭總額'}
            </button>

            <div className="flex rounded-xl bg-white/10 p-1">
              {(['6M', '1Y'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    range === r ? 'bg-white text-charcoal-900' : 'text-slate-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3">
          <EChartBox option={netWorthChartOption} height={210} />
        </div>
      </div>

      {/* Sub Switch */}
      <div className="flex items-center justify-between">
        <div className="flex rounded-2xl bg-mist-200/70 p-1 dark:bg-charcoal-800">
          <button
            onClick={() => setSubTab('dividends')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'dividends'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                : 'text-charcoal-600 dark:text-slate-400'
            }`}
          >
            <Coins className="h-3.5 w-3.5" /> 持股與配息日曆
          </button>
          <button
            onClick={() => setSubTab('accounts')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'accounts'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                : 'text-charcoal-600 dark:text-slate-400'
            }`}
          >
            <Wallet className="h-3.5 w-3.5" /> 多幣別帳戶 ({visibleAccounts.length})
          </button>
        </div>

        {subTab === 'dividends' && (
          <button
            onClick={() => setShowAddHolding((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-mist-300 bg-white px-3.5 py-2 text-xs font-bold text-charcoal-900 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
          >
            <Plus className="h-3.5 w-3.5" /> 新增持股
          </button>
        )}
      </div>

      {subTab === 'dividends' ? (
        <div className="space-y-4">
          {showAddHolding && (
            <form onSubmit={handleCreateHolding} className="home-card rounded-[24px] p-4 animate-fade-in">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
                <input
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  placeholder="代號"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="名稱"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <input
                  type="number"
                  value={shares}
                  onChange={(e) => setShares(Number(e.target.value))}
                  placeholder="股數"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs tabular-nums dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <input
                  type="number"
                  step="0.01"
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(Number(e.target.value))}
                  placeholder="市價"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs tabular-nums dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <input
                  type="number"
                  step="0.1"
                  value={yieldPct}
                  onChange={(e) => setYieldPct(Number(e.target.value))}
                  placeholder="殖利率%"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs tabular-nums dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-charcoal-900 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                >
                  加入組合
                </button>
              </div>
            </form>
          )}

          <div className="home-card rounded-[28px] p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold text-charcoal-500">
                  股票與 ETF 每月預計發放的現金股息
                </div>
                <h3 className="mt-0.5 text-base font-extrabold text-charcoal-900 dark:text-white">
                  1–12 月股息配息日曆
                </h3>
              </div>
              <div className="flex gap-5 text-right">
                <div>
                  <div className="text-[11px] text-charcoal-500">預估年領</div>
                  <div className="text-xl font-extrabold text-charcoal-900 dark:text-white">
                    <MoneyText amountTWD={divs.totalAnnual} />
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-charcoal-500">月均加薪</div>
                  <div className="text-xl font-extrabold text-sage-600 dark:text-emerald-400">
                    <MoneyText amountTWD={divs.monthlyAverage} />
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-2">
              <EChartBox option={dividendBarOption} height={200} />
            </div>
          </div>

          <div className="home-card overflow-hidden rounded-[28px]">
            <div className="flex items-center justify-between border-b border-mist-200/70 px-5 py-3.5 text-xs font-bold text-charcoal-500 dark:border-charcoal-700 dark:text-slate-300">
              <span>
                持股總值 <MoneyText amountTWD={divs.totalMarketValue} className="text-charcoal-900 dark:text-white" />
              </span>
              <span className="text-sage-600 dark:text-emerald-400">+{divs.totalGainPct.toFixed(1)}%</span>
            </div>
            <div className="divide-y divide-mist-200/60 dark:divide-charcoal-800">
              {visibleHoldings.map((h) => {
                const mv = toTWD(h.shares * h.currentPrice, h.currency);
                const cost = toTWD(h.shares * h.avgCost, h.currency);
                const gainPct = cost > 0 ? ((mv - cost) / cost) * 100 : 0;
                const zone =
                  gainPct < 10
                    ? { label: '價值區', cls: 'bg-sage-100 text-sage-600 dark:bg-emerald-500/15 dark:text-emerald-300' }
                    : gainPct < 20
                    ? { label: '穩健區', cls: 'bg-mist-200 text-charcoal-700 dark:bg-charcoal-700 dark:text-slate-200' }
                    : { label: '升溫區', cls: 'bg-clay-100 text-clay-500 dark:bg-rose-500/15 dark:text-rose-300' };
                return (
                  <div
                    key={h.id}
                    className="flex items-center justify-between px-5 py-3.5 transition hover:bg-mist-50/70 dark:hover:bg-charcoal-800/40"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-charcoal-900 dark:text-white">
                          {h.symbol}
                        </span>
                        <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${zone.cls}`}>
                          {zone.label}
                        </span>
                        <span className="hidden text-xs text-charcoal-500 sm:inline">{h.name}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-charcoal-500">
                        {h.shares.toLocaleString()} 股 · 殖利率 {h.dividendYieldPct}%
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                          <MoneyText amountTWD={mv} />
                        </div>
                        <div className={`text-[11px] font-bold tabular-nums ${gainPct >= 0 ? 'text-sage-600 dark:text-emerald-400' : 'text-clay-500'}`}>
                          {gainPct >= 0 ? '+' : ''}
                          {gainPct.toFixed(1)}%
                        </div>
                      </div>
                      <button
                        onClick={() => deleteHolding(h.id)}
                        className="rounded-lg p-1 text-charcoal-500 hover:text-clay-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visibleAccounts.map((acc) => {
            const twdVal = toTWD(acc.balance, acc.currency);
            const isDebt = acc.balance < 0;
            return (
              <div key={acc.id} className="home-card flex items-center justify-between rounded-[24px] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mist-100 text-charcoal-800 dark:bg-charcoal-800 dark:text-slate-200">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-charcoal-900 dark:text-white">
                      {acc.name}
                      <span className="rounded bg-mist-200 px-1.5 py-0.5 text-[10px] text-charcoal-600 dark:bg-charcoal-700 dark:text-slate-300">
                        {acc.currency}
                      </span>
                    </div>
                    <div className="text-[11px] text-charcoal-500">
                      {acc.institution}
                      {acc.watchOnlyAddress ? ` · ${acc.watchOnlyAddress}` : ''}
                    </div>
                  </div>
                </div>
                <div className={`text-sm font-extrabold ${isDebt ? 'text-clay-500' : 'text-charcoal-900 dark:text-white'}`}>
                  <MoneyText amountTWD={twdVal} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
