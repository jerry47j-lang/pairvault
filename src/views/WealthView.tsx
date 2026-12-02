import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import {
  Building2,
  Check,
  Coins,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateDividendCalendar,
  calculateNetWorthMetrics,
  filterBySpace,
  toTWD,
} from '../utils/financeEngine';
import { parseNumericInput, sanitizeNumericInput } from '../utils/numberInput';
import { EChartBox } from '../components/EChartBox';
import { InfoTip } from '../components/InfoTip';
import { MoneyText } from '../components/MoneyText';
import { AccountType, CurrencyCode } from '../types/finance';

export const WealthView: React.FC = () => {
  const {
    state,
    addAccount,
    updateAccountBalance,
    deleteAccount,
    addHolding,
    deleteHolding,
    setCheckInModalOpen,
  } = useApp();

  // Default to Accounts ("我的金庫") — ETF/Stocks are now optional second tab!
  const [subTab, setSubTab] = useState<'accounts' | 'dividends'>('accounts');
  const [includeFamilyTotal, setIncludeFamilyTotal] = useState(false);

  // Inline Edit Account Balance state
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [editingBalanceStr, setEditingBalanceStr] = useState<string>('');

  // Add Account form
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [accName, setAccName] = useState('');
  const [accInstitution, setAccInstitution] = useState('');
  const [accType, setAccType] = useState<AccountType>('bank');
  const [accBalanceStr, setAccBalanceStr] = useState('');
  const [accCurrency, setAccCurrency] = useState<CurrencyCode>('TWD');

  // Optional Add Holding form
  const [showAddHolding, setShowAddHolding] = useState(false);
  const [symbol, setSymbol] = useState('0050.TW');
  const [holdingName, setHoldingName] = useState('元大台灣50');
  const [sharesStr, setSharesStr] = useState('1000');
  const [currentPriceStr, setCurrentPriceStr] = useState('196');
  const [yieldPct, setYieldPct] = useState(3.0);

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
    const labels = state.netWorthHistory.map((s) => s.label);
    const values = state.netWorthHistory.map((s) => {
      if (effectiveView === 'personal') {
        return activeUserId === 'me' ? s.mePersonal - s.liabilities : s.partnerPersonal;
      }
      if (effectiveView === 'shared') return s.shared;
      return s.mePersonal + s.partnerPersonal + s.shared - s.liabilities;
    });

    return {
      grid: { left: 10, right: 14, top: 16, bottom: 22, containLabel: true },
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
          formatter: (val: number) =>
            state.privacyBlur
              ? '•••'
              : Math.abs(val) >= 10000
              ? `${(val / 10000).toFixed(1).replace(/\.0$/, '')}萬`
              : `$${val.toLocaleString()}`,
        },
      },
      series: [
        {
          type: 'line',
          smooth: 0.35,
          symbol: 'circle',
          symbolSize: 7,
          data: values,
          itemStyle: { color: '#E7E6E0' },
          lineStyle: { width: 2.5, color: '#E7E6E0' },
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
  }, [state.netWorthHistory, effectiveView, activeUserId, state.privacyBlur]);

  const dividendBarOption: EChartsOption = useMemo(
    () => ({
      grid: { left: 8, right: 8, top: 16, bottom: 22, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#22252A',
        borderColor: '#3E434B',
        textStyle: { color: '#FAF9F6', fontSize: 12 },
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
    }),
    [divs.monthly, darkMode, state.privacyBlur]
  );

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim()) return;
    const rawBal = parseNumericInput(accBalanceStr);
    const signedBalance = accType === 'loan' ? -Math.abs(rawBal) : rawBal;
    addAccount({
      ownerId: activeUserId,
      scope: activeView === 'personal' ? 'personal' : 'shared',
      type: accType,
      name: accName.trim(),
      institution: accInstitution.trim() || '自訂帳戶',
      currency: accCurrency,
      balance: signedBalance,
    });
    setAccName('');
    setAccInstitution('');
    setAccBalanceStr('');
    setShowAddAccount(false);
  };

  const handleCreateHolding = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedShares = parseNumericInput(sharesStr);
    const parsedPrice = parseNumericInput(currentPriceStr);
    if (!symbol.trim() || parsedShares <= 0) return;
    addHolding({
      ownerId: activeUserId,
      scope: activeView === 'personal' ? 'personal' : 'shared',
      symbol: symbol.trim().toUpperCase(),
      name: holdingName.trim() || symbol.trim().toUpperCase(),
      market: 'TW',
      shares: parsedShares,
      avgCost: parsedPrice,
      currentPrice: parsedPrice,
      currency: 'TWD',
      dividendYieldPct: yieldPct,
      payoutMonths: [3, 6, 9, 12],
      sector: '自訂',
    });
    setShowAddHolding(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Charcoal Net Worth Header */}
      <div className="charcoal-card rounded-[28px] p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-mist-300">
              <TrendingUp className="h-4 w-4" />
              {includeFamilyTotal ? '全家庭合計淨資產' : '目前銀行與現金總資產'}
              <InfoTip
                title="銀行與資產總覽"
                text="管理你所有的銀行活存、現金與投資帳戶。隨時可以點「更新目前餘額」改成網銀最新數字，這裡只記錄你現在擁有多少錢，不會影響本月收入。"
              />
            </div>
            <div className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              <MoneyText amountTWD={nw.netWorth} />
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

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCheckInModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-charcoal-900 hover:bg-mist-100"
            >
              <Sparkles className="h-3.5 w-3.5" /> 更新目前餘額
            </button>
            <button
              onClick={() => setIncludeFamilyTotal((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                includeFamilyTotal
                  ? 'border-white bg-white/20 text-white'
                  : 'border-white/20 bg-white/5 text-mist-100 hover:bg-white/15'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              {includeFamilyTotal ? '已合併家庭' : '合併家庭總額'}
            </button>
          </div>
        </div>

        <div className="mt-3">
          <EChartBox option={netWorthChartOption} height={190} />
        </div>
      </div>

      {/* Sub-Tabs: Accounts First, Optional Investments Second */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-2xl bg-mist-200/70 p-1 dark:bg-charcoal-800">
          <button
            onClick={() => setSubTab('accounts')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'accounts'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                : 'text-charcoal-600 dark:text-slate-400'
            }`}
          >
            <Wallet className="h-3.5 w-3.5" /> 帳戶與餘額 ({visibleAccounts.length})
          </button>
          <button
            onClick={() => setSubTab('dividends')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'dividends'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                : 'text-charcoal-600 dark:text-slate-400'
            }`}
          >
            <Coins className="h-3.5 w-3.5" /> 投資持股（選配）
          </button>
        </div>

        {subTab === 'accounts' ? (
          <button
            onClick={() => setShowAddAccount((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-3.5 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
          >
            <Plus className="h-3.5 w-3.5" /> 新增帳戶
          </button>
        ) : (
          <button
            onClick={() => setShowAddHolding((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-mist-300 bg-white px-3.5 py-2 text-xs font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
          >
            <Plus className="h-3.5 w-3.5" /> 新增持股
          </button>
        )}
      </div>

      {subTab === 'accounts' ? (
        <div className="space-y-4">
          {/* Add New Account Form */}
          {showAddAccount && (
            <form onSubmit={handleCreateAccount} className="home-card rounded-[24px] p-4 space-y-3 animate-fade-in">
              <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                新增銀行、現金、投資或負債帳戶
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                <input
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  placeholder="帳戶名稱（如：玉山活存）"
                  required
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <select
                  value={accType}
                  onChange={(e) => setAccType(e.target.value as AccountType)}
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                >
                  <option value="bank">銀行存款</option>
                  <option value="cash">現金 / 外幣</option>
                  <option value="investment">投資帳戶</option>
                  <option value="loan">貸款 / 負債</option>
                </select>
                <input
                  type="text"
                  inputMode="numeric"
                  value={accBalanceStr}
                  onChange={(e) => setAccBalanceStr(sanitizeNumericInput(e.target.value))}
                  placeholder="目前餘額（預設 0）"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold tabular-nums dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <select
                  value={accCurrency}
                  onChange={(e) => setAccCurrency(e.target.value as CurrencyCode)}
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                >
                  <option value="TWD">TWD 台幣</option>
                  <option value="USD">USD 美元</option>
                  <option value="JPY">JPY 日圓</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAccount(false)}
                  className="px-3 py-1.5 text-xs font-bold text-charcoal-500"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-charcoal-900 px-4 py-1.5 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                >
                  儲存帳戶
                </button>
              </div>
            </form>
          )}

          {/* Direct-Click Editable Account Cards */}
          <div className="text-[11px] font-semibold text-charcoal-500">
            💡 點任一帳戶右側的「修改餘額」即可直接更新數字，完全不用記細帳！
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleAccounts.map((acc) => {
              const twdVal = toTWD(acc.balance, acc.currency);
              const isDebt = acc.balance < 0;
              const isEditing = editingAccId === acc.id;

              return (
                <div key={acc.id} className="home-card rounded-[24px] p-4">
                  <div className="flex items-center justify-between gap-2">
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
                          更新於 {acc.lastUpdated}
                        </div>
                      </div>
                    </div>

                    {!isEditing && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setEditingAccId(acc.id);
                            setEditingBalanceStr(acc.balance === 0 ? '' : String(Math.abs(acc.balance)));
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-mist-200 bg-mist-50 px-2.5 py-1 text-[11px] font-bold text-charcoal-700 hover:bg-charcoal-900 hover:text-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                        >
                          <Pencil className="h-3 w-3" /> 改餘額
                        </button>
                        {visibleAccounts.length > 1 && (
                          <button
                            onClick={() => deleteAccount(acc.id)}
                            className="rounded-lg p-1 text-charcoal-500 hover:text-clay-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="mt-3 flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        autoFocus
                        value={editingBalanceStr}
                        placeholder="0"
                        onChange={(e) => setEditingBalanceStr(sanitizeNumericInput(e.target.value))}
                        className="flex-1 rounded-xl border border-charcoal-800 bg-mist-50 px-3 py-1.5 text-sm font-extrabold tabular-nums text-charcoal-900 dark:border-white dark:bg-charcoal-800 dark:text-white"
                      />
                      <button
                        onClick={() => {
                          const parsed = parseNumericInput(editingBalanceStr);
                          updateAccountBalance(acc.id, isDebt ? -Math.abs(parsed) : parsed, true);
                          setEditingAccId(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-3 py-1.5 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                      >
                        <Check className="h-3.5 w-3.5" /> 儲存
                      </button>
                      <button
                        onClick={() => setEditingAccId(null)}
                        className="px-2 text-xs text-charcoal-500"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`mt-3 text-xl font-extrabold ${
                        isDebt ? 'text-clay-500' : 'text-charcoal-900 dark:text-white'
                      }`}
                    >
                      <MoneyText amountTWD={twdVal} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Optional Investments Tab */
        <div className="space-y-4">
          {showAddHolding && (
            <form onSubmit={handleCreateHolding} className="home-card rounded-[24px] p-4 animate-fade-in">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                <input
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  placeholder="股票代號"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <input
                  value={holdingName}
                  onChange={(e) => setHoldingName(e.target.value)}
                  placeholder="名稱"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  value={sharesStr}
                  onChange={(e) => setSharesStr(sanitizeNumericInput(e.target.value, true))}
                  placeholder="股數"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs tabular-nums dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  value={currentPriceStr}
                  onChange={(e) => setCurrentPriceStr(sanitizeNumericInput(e.target.value, true))}
                  placeholder="現價"
                  className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs tabular-nums dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-charcoal-900 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                >
                  加入持股
                </button>
              </div>
            </form>
          )}

          {visibleHoldings.length === 0 ? (
            <div className="home-card rounded-[28px] p-8 text-center">
              <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                尚無股票或 ETF 持股（選配功能）
              </div>
              <p className="mt-1 text-xs text-charcoal-500">
                如果你有買股票或基金，點上方「＋ 新增持股」就能自動追蹤市值與 1–12 月配息；沒買的話可以完全忽略這裡！
              </p>
            </div>
          ) : (
            <>
              <div className="home-card rounded-[28px] p-5">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-charcoal-500">
                      股票與 ETF 每月預計發放的現金股息
                    </div>
                    <h3 className="text-base font-extrabold text-charcoal-900 dark:text-white">
                      1–12 月股息日曆
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-charcoal-500">預估年領</div>
                    <div className="text-lg font-extrabold text-sage-600 dark:text-emerald-400">
                      <MoneyText amountTWD={divs.totalAnnual} />
                    </div>
                  </div>
                </div>
                <div className="mt-2">
                  <EChartBox option={dividendBarOption} height={190} />
                </div>
              </div>

              <div className="home-card divide-y divide-mist-200/60 overflow-hidden rounded-[26px] dark:divide-charcoal-800">
                {visibleHoldings.map((h) => {
                  const mv = toTWD(h.shares * h.currentPrice, h.currency);
                  return (
                    <div key={h.id} className="flex items-center justify-between px-5 py-3.5">
                      <div>
                        <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                          {h.symbol} <span className="text-xs font-normal text-charcoal-500">{h.name}</span>
                        </div>
                        <div className="text-[11px] text-charcoal-500">
                          {h.shares.toLocaleString()} 股 · 殖利率 {h.dividendYieldPct}%
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <MoneyText amountTWD={mv} className="text-sm font-extrabold text-charcoal-900 dark:text-white" />
                        <button
                          onClick={() => deleteHolding(h.id)}
                          className="p-1 text-charcoal-500 hover:text-clay-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
