import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { Building2, Coins, Plus, Trash2, TrendingUp, Wallet } from 'lucide-react';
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
  const [showAddHolding, setShowAddHolding] = useState(false);

  const [symbol, setSymbol] = useState('00919.TW');
  const [name, setName] = useState('群益台灣精選高息');
  const [shares, setShares] = useState(5000);
  const [avgCost, setAvgCost] = useState(23.5);
  const [currentPrice, setCurrentPrice] = useState(25.2);
  const [currency, setCurrency] = useState<CurrencyCode>('TWD');
  const [yieldPct, setYieldPct] = useState(9.2);

  const { activeView, activeUserId, darkMode } = state;
  const visibleAccounts = filterBySpace(state.accounts, activeView, activeUserId);
  const visibleHoldings = filterBySpace(state.holdings, activeView, activeUserId);

  const nw = calculateNetWorthMetrics(
    state.accounts,
    state.holdings,
    activeView,
    activeUserId,
    true
  );
  const divs = calculateDividendCalendar(visibleHoldings);

  const netWorthChartOption: EChartsOption = useMemo(() => {
    const slice = range === '6M' ? state.netWorthHistory.slice(-6) : state.netWorthHistory;
    const labels = slice.map((s) => s.label);
    const values = slice.map((s) => {
      if (activeView === 'personal') {
        return activeUserId === 'me' ? s.mePersonal - s.liabilities : s.partnerPersonal;
      }
      if (activeView === 'shared') return s.shared;
      return s.mePersonal + s.partnerPersonal + s.shared - s.liabilities;
    });

    const accent =
      activeView === 'personal' ? '#818CF8' : activeView === 'shared' ? '#EBB949' : '#10B981';

    return {
      grid: { left: 10, right: 14, top: 18, bottom: 24, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0B101D',
        borderColor: 'rgba(235, 185, 73, 0.35)',
        textStyle: { color: '#f8fafc', fontSize: 12 },
        valueFormatter: (v) =>
          state.privacyBlur ? '••••••' : `NT$${Number(v).toLocaleString('zh-TW')}`,
      },
      xAxis: {
        type: 'category',
        data: labels,
        boundaryGap: false,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#94a3b8', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: darkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9' } },
        axisLabel: {
          color: '#94a3b8',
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
          lineStyle: { width: 3, color: accent },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: `${accent}42` },
                { offset: 1, color: `${accent}00` },
              ],
            },
          },
        },
      ],
    };
  }, [state.netWorthHistory, range, activeView, activeUserId, darkMode, state.privacyBlur]);

  const dividendBarOption: EChartsOption = useMemo(() => {
    return {
      grid: { left: 8, right: 8, top: 18, bottom: 22, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0B101D',
        borderColor: 'rgba(235, 185, 73, 0.35)',
        textStyle: { color: '#f8fafc', fontSize: 12 },
        formatter: (params: unknown) => {
          const arr = params as { dataIndex: number; name: string; value: number }[];
          const item = arr?.[0];
          if (!item) return '';
          if (state.privacyBlur) return `${item.name}：••••••`;
          const m = divs.monthly[item.dataIndex];
          const lines = m.details.map((d) => `${d.symbol}：NT$${d.amount.toLocaleString()}`);
          return `<div style="font-weight:700;color:#F7D275;margin-bottom:4px">${item.name} · NT$${item.value.toLocaleString()}</div>${
            lines.length ? lines.join('<br/>') : '無配息'
          }`;
        },
      },
      xAxis: {
        type: 'category',
        data: divs.monthly.map((m) => m.label),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#94a3b8', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: darkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9' } },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 10,
          formatter: (val: number) => (state.privacyBlur ? '••' : `$${val.toLocaleString()}`),
        },
      },
      series: [
        {
          type: 'bar',
          barWidth: '54%',
          data: divs.monthly.map((m) => m.amount),
          itemStyle: {
            borderRadius: [8, 8, 2, 2],
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#F7D275' },
                { offset: 1, color: '#C99226' },
              ],
            },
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
      {/* Black-Gold Net Worth Hero */}
      <div className="ark-black-card rounded-[28px] p-6 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-gold-300">
              <TrendingUp className="h-4 w-4" /> 總淨值曲線
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                <MoneyText amountTWD={nw.netWorth} />
              </span>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                +14.3% YTD
              </span>
            </div>
            <div className="mt-2 flex gap-4 text-xs text-slate-400">
              <span>
                資產 <strong className="text-white"><MoneyText amountTWD={nw.assets} /></strong>
              </span>
              <span>
                負債 <strong className="text-rose-400">-<MoneyText amountTWD={nw.liabilities} /></strong>
              </span>
            </div>
          </div>

          <div className="flex rounded-xl bg-white/10 p-1">
            {(['6M', '1Y'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  range === r ? 'bg-gold-400 text-obsidian-950' : 'text-slate-300'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <EChartBox option={netWorthChartOption} height={210} />
        </div>
      </div>

      {/* Sub Switch */}
      <div className="flex items-center justify-between">
        <div className="flex rounded-2xl bg-slate-100 p-1 dark:bg-white/[0.06]">
          <button
            onClick={() => setSubTab('dividends')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'dividends'
                ? 'ark-gold-btn'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Coins className="h-3.5 w-3.5" /> 持股與配息日曆
          </button>
          <button
            onClick={() => setSubTab('accounts')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'accounts'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-obsidian-950'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Wallet className="h-3.5 w-3.5" /> 多幣別帳戶 ({visibleAccounts.length})
          </button>
        </div>

        {subTab === 'dividends' && (
          <button
            onClick={() => setShowAddHolding((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-gold-400/30 bg-gold-400/10 px-3.5 py-2 text-xs font-bold text-amber-700 hover:bg-gold-400/20 dark:text-gold-300"
          >
            <Plus className="h-3.5 w-3.5" /> 新增持股
          </button>
        )}
      </div>

      {subTab === 'dividends' ? (
        <div className="space-y-4">
          {showAddHolding && (
            <form
              onSubmit={handleCreateHolding}
              className="ark-glass rounded-3xl p-4 animate-fade-in"
            >
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
                <input
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  placeholder="代號"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="名稱"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
                <input
                  type="number"
                  value={shares}
                  onChange={(e) => setShares(Number(e.target.value))}
                  placeholder="股數"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
                <input
                  type="number"
                  step="0.01"
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(Number(e.target.value))}
                  placeholder="市價"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
                <input
                  type="number"
                  step="0.1"
                  value={yieldPct}
                  onChange={(e) => setYieldPct(Number(e.target.value))}
                  placeholder="殖利率%"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
                <button type="submit" className="ark-gold-btn rounded-xl py-2 text-xs font-extrabold">
                  加入組合
                </button>
              </div>
            </form>
          )}

          {/* Gold Dividend Calendar */}
          <div className="ark-glass rounded-[28px] p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold text-amber-600 dark:text-gold-300">
                  免綁券商 · 被動現金流
                </div>
                <h3 className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
                  1–12 月配息日曆
                </h3>
              </div>
              <div className="flex gap-5 text-right">
                <div>
                  <div className="text-[11px] text-slate-400">預估年領</div>
                  <div className="ark-gold-text text-xl font-extrabold">
                    <MoneyText amountTWD={divs.totalAnnual} />
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">月均加薪</div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                    <MoneyText amountTWD={divs.monthlyAverage} />
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-2">
              <EChartBox option={dividendBarOption} height={200} />
            </div>
          </div>

          {/* Holdings List with Ark Position Zone Badge */}
          <div className="ark-glass overflow-hidden rounded-[28px]">
            <div className="flex items-center justify-between border-b border-slate-200/50 px-5 py-3.5 text-xs font-bold text-slate-500 dark:border-white/[0.06] dark:text-slate-300">
              <span>
                持股總值 <MoneyText amountTWD={divs.totalMarketValue} className="text-slate-900 dark:text-white" />
              </span>
              <span className="text-emerald-400">+{divs.totalGainPct.toFixed(1)}%</span>
            </div>
            <div className="divide-y divide-slate-200/40 dark:divide-white/[0.06]">
              {visibleHoldings.map((h) => {
                const mv = toTWD(h.shares * h.currentPrice, h.currency);
                const cost = toTWD(h.shares * h.avgCost, h.currency);
                const gainPct = cost > 0 ? ((mv - cost) / cost) * 100 : 0;
                const zone =
                  gainPct < 10
                    ? { label: '價值區', cls: 'bg-emerald-500/15 text-emerald-400' }
                    : gainPct < 20
                    ? { label: '穩健區', cls: 'bg-gold-400/15 text-gold-300' }
                    : { label: '升溫區', cls: 'bg-orange-500/15 text-orange-400' };
                return (
                  <div
                    key={h.id}
                    className="flex items-center justify-between px-5 py-3.5 transition hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                          {h.symbol}
                        </span>
                        <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${zone.cls}`}>
                          {zone.label}
                        </span>
                        <span className="hidden text-xs text-slate-400 sm:inline">{h.name}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {h.shares.toLocaleString()} 股 · 殖利率 {h.dividendYieldPct}%
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          <MoneyText amountTWD={mv} />
                        </div>
                        <div className={`text-[11px] font-bold tabular-nums ${gainPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {gainPct >= 0 ? '+' : ''}
                          {gainPct.toFixed(1)}%
                        </div>
                      </div>
                      <button
                        onClick={() => deleteHolding(h.id)}
                        className="rounded-lg p-1 text-slate-400 hover:text-rose-400"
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
              <div key={acc.id} className="ark-glass flex items-center justify-between rounded-[24px] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold-400/10 text-amber-600 dark:text-gold-300">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      {acc.name}
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {acc.currency}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {acc.institution}
                      {acc.watchOnlyAddress ? ` · ${acc.watchOnlyAddress}` : ''}
                    </div>
                  </div>
                </div>
                <div className={`text-sm font-extrabold ${isDebt ? 'text-rose-400' : 'text-slate-900 dark:text-white'}`}>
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
