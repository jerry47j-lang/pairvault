import {
  Account,
  AppState,
  CurrencyCode,
  Goal,
  Holding,
  PartnerId,
  RecurringItem,
  SpaceView,
  Transaction,
} from '../types/finance';
import { CURRENCY_RATES_TO_TWD, CURRENCY_SYMBOLS } from '../data/demoData';

export function toTWD(amount: number, currency: CurrencyCode): number {
  return Math.round(amount * (CURRENCY_RATES_TO_TWD[currency] ?? 1));
}

export function fromTWD(amountTWD: number, targetCurrency: CurrencyCode): number {
  const rate = CURRENCY_RATES_TO_TWD[targetCurrency] ?? 1;
  return amountTWD / rate;
}

export function formatMoney(
  amountTWD: number,
  currency: CurrencyCode = 'TWD',
  compact = false
): string {
  const converted = fromTWD(amountTWD, currency);
  const symbol = CURRENCY_SYMBOLS[currency] ?? 'NT$';
  const sign = converted < 0 ? '-' : '';
  const abs = Math.abs(converted);

  if (compact) {
    if (abs >= 1_000_000) {
      return `${sign}${symbol}${(abs / 1_000_000).toFixed(2)}M`;
    }
    if (abs >= 10_000 && currency === 'TWD') {
      return `${sign}${symbol}${(abs / 10_000).toFixed(1)}萬`;
    }
  }

  const decimals = currency === 'USD' || currency === 'EUR' ? 0 : 0;
  return `${sign}${symbol}${Math.round(abs).toLocaleString('zh-TW', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/**
 * Mirrors Supabase Row-Level Security (RLS):
 * - In 'personal' view: ONLY activeUserId's personal records are returned.
 * - In 'shared' view: ONLY 'shared' records are returned.
 * - In 'combined' view: activeUserId's personal records + shared records
 *   (partner's personal details are NEVER exposed!).
 */
export function filterBySpace<T extends { scope: 'personal' | 'shared'; ownerId: PartnerId }>(
  items: T[],
  view: SpaceView,
  activeUserId: PartnerId
): T[] {
  if (view === 'personal') {
    return items.filter((item) => item.scope === 'personal' && item.ownerId === activeUserId);
  }
  if (view === 'shared') {
    return items.filter((item) => item.scope === 'shared');
  }
  // Combined: own personal + shared (strictly hides partner's personal items!)
  return items.filter(
    (item) => item.scope === 'shared' || (item.scope === 'personal' && item.ownerId === activeUserId)
  );
}

export interface SettlementSummary {
  unsettledTxs: Transaction[];
  mePaidTotal: number;
  partnerPaidTotal: number;
  meFairShare: number;
  partnerFairShare: number;
  /** Positive means partner owes 'me'; Negative means 'me' owes partner */
  netPartnerOwesMe: number;
  fromUser: PartnerId;
  toUser: PartnerId;
  transferAmount: number;
}

export function calculateSettlement(transactions: Transaction[]): SettlementSummary {
  const unsettledTxs = transactions.filter(
    (tx) =>
      tx.scope === 'shared' &&
      tx.type === 'expense' &&
      !tx.isSettled &&
      tx.paidBy !== 'joint'
  );

  let mePaidTotal = 0;
  let partnerPaidTotal = 0;
  let meFairShare = 0;
  let partnerFairShare = 0;

  for (const tx of unsettledTxs) {
    const amt = toTWD(tx.amount, tx.currency);
    const ratioMe = tx.splitRatioMe ?? 0.5;
    if (tx.paidBy === 'me') mePaidTotal += amt;
    if (tx.paidBy === 'partner') partnerPaidTotal += amt;
    meFairShare += amt * ratioMe;
    partnerFairShare += amt * (1 - ratioMe);
  }

  // If me paid more than meFairShare, partner owes me the difference
  const netPartnerOwesMe = Math.round(mePaidTotal - meFairShare);
  const fromUser: PartnerId = netPartnerOwesMe >= 0 ? 'partner' : 'me';
  const toUser: PartnerId = netPartnerOwesMe >= 0 ? 'me' : 'partner';
  const transferAmount = Math.abs(netPartnerOwesMe);

  return {
    unsettledTxs,
    mePaidTotal: Math.round(mePaidTotal),
    partnerPaidTotal: Math.round(partnerPaidTotal),
    meFairShare: Math.round(meFairShare),
    partnerFairShare: Math.round(partnerFairShare),
    netPartnerOwesMe,
    fromUser,
    toUser,
    transferAmount,
  };
}

export function calculateNetWorthMetrics(
  accounts: Account[],
  holdings: Holding[],
  view: SpaceView,
  activeUserId: PartnerId,
  includePartnerNetWorthSnapshot: boolean
) {
  const visibleAccounts = filterBySpace(accounts, view, activeUserId);
  const visibleHoldings = filterBySpace(holdings, view, activeUserId);

  let assets = 0;
  let liabilities = 0;

  for (const acc of visibleAccounts) {
    const val = toTWD(acc.balance, acc.currency);
    if (val >= 0) assets += val;
    else liabilities += Math.abs(val);
  }

  // Add shared holdings value if not already represented by a dedicated investment account
  const sharedHoldingsValue = visibleHoldings
    .filter((h) => h.scope === 'shared')
    .reduce((sum, h) => sum + toTWD(h.shares * h.currentPrice, h.currency), 0);
  assets += sharedHoldingsValue;

  // In combined view, optionally include partner's aggregated net worth balance ONLY (no item details!)
  let partnerTotalOnly = 0;
  if (view === 'combined' && includePartnerNetWorthSnapshot) {
    const partnerId: PartnerId = activeUserId === 'me' ? 'partner' : 'me';
    partnerTotalOnly = accounts
      .filter((a) => a.scope === 'personal' && a.ownerId === partnerId)
      .reduce((sum, a) => sum + toTWD(a.balance, a.currency), 0);
    if (partnerTotalOnly > 0) assets += partnerTotalOnly;
  }

  return {
    assets: Math.round(assets),
    liabilities: Math.round(liabilities),
    netWorth: Math.round(assets - liabilities),
    partnerTotalOnly: Math.round(partnerTotalOnly),
  };
}

export function calculateDividendCalendar(holdings: Holding[]) {
  const monthly = Array.from({ length: 12 }, (_, idx) => ({
    month: idx + 1,
    label: `${idx + 1}月`,
    amount: 0,
    details: [] as { symbol: string; name: string; amount: number }[],
  }));

  let totalAnnual = 0;
  let totalMarketValue = 0;
  let totalCost = 0;

  for (const h of holdings) {
    const marketValue = toTWD(h.shares * h.currentPrice, h.currency);
    const costValue = toTWD(h.shares * h.avgCost, h.currency);
    totalMarketValue += marketValue;
    totalCost += costValue;

    const annualDiv = marketValue * (h.dividendYieldPct / 100);
    totalAnnual += annualDiv;

    const count = Math.max(1, h.payoutMonths.length);
    const perPayout = annualDiv / count;
    for (const m of h.payoutMonths) {
      if (m >= 1 && m <= 12) {
        monthly[m - 1].amount += Math.round(perPayout);
        monthly[m - 1].details.push({
          symbol: h.symbol,
          name: h.name,
          amount: Math.round(perPayout),
        });
      }
    }
  }

  const totalGain = totalMarketValue - totalCost;
  const totalGainPct = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;

  return {
    monthly,
    totalAnnual: Math.round(totalAnnual),
    monthlyAverage: Math.round(totalAnnual / 12),
    totalMarketValue: Math.round(totalMarketValue),
    totalCost: Math.round(totalCost),
    totalGain: Math.round(totalGain),
    totalGainPct,
  };
}

export function calculateFlexBudget(state: AppState) {
  const { activeView, activeUserId, transactions, categories, household } = state;
  const visibleTxs = filterBySpace(transactions, activeView, activeUserId).filter(
    (tx) => tx.type === 'expense'
  );

  const catMap = new Map(categories.map((c) => [c.id, c]));
  let fixedSpent = 0;
  let sinkingSpent = 0;
  let flexibleSpent = 0;

  for (const tx of visibleTxs) {
    const amt = toTWD(tx.amount, tx.currency);
    const tier = catMap.get(tx.categoryId)?.tier ?? 'flexible';
    if (tier === 'fixed') fixedSpent += amt;
    else if (tier === 'sinking') sinkingSpent += amt;
    else flexibleSpent += amt;
  }

  if (activeView === 'personal') {
    const budget = household.personalMonthlyBudget[activeUserId];
    const totalSpent = fixedSpent + sinkingSpent + flexibleSpent;
    return {
      budget,
      spent: totalSpent,
      remaining: budget - totalSpent,
      pct: budget > 0 ? Math.min(100, Math.round((totalSpent / budget) * 100)) : 0,
      fixedSpent,
      sinkingSpent,
      flexibleSpent,
      fixedBudget: Math.round(budget * 0.25),
      sinkingBudget: Math.round(budget * 0.15),
      flexibleBudget: Math.round(budget * 0.6),
    };
  }

  const flexBudget =
    activeView === 'shared'
      ? household.sharedMonthlyBudget.flexible
      : household.sharedMonthlyBudget.flexible + household.personalMonthlyBudget[activeUserId];

  const remaining = flexBudget - flexibleSpent;
  return {
    budget: flexBudget,
    spent: flexibleSpent,
    remaining,
    pct: flexBudget > 0 ? Math.min(100, Math.round((flexibleSpent / flexBudget) * 100)) : 0,
    fixedSpent,
    sinkingSpent,
    flexibleSpent,
    fixedBudget: household.sharedMonthlyBudget.fixed,
    sinkingBudget: household.sharedMonthlyBudget.sinking,
    flexibleBudget: flexBudget,
  };
}

export function buildSankeyData(state: AppState) {
  const { activeView, activeUserId, transactions, categories, partners } = state;
  const visible = filterBySpace(transactions, activeView, activeUserId);
  const catMap = new Map(categories.map((c) => [c.id, c]));

  let incomeMe = 0;
  let incomePartner = 0;

  if (activeView === 'shared') {
    incomeMe = Math.round(partners.me.monthlyIncome * state.household.defaultSplitMeRatio);
    incomePartner = Math.round(
      partners.partner.monthlyIncome * (1 - state.household.defaultSplitMeRatio)
    );
  } else if (activeView === 'personal') {
    const active = partners[activeUserId];
    if (activeUserId === 'me') incomeMe = active.monthlyIncome;
    else incomePartner = active.monthlyIncome;
  } else {
    incomeMe = partners.me.monthlyIncome;
    incomePartner = partners.partner.monthlyIncome;
  }

  const totalIncome = Math.max(1, incomeMe + incomePartner);

  const byCategory = new Map<string, number>();
  let totalExpense = 0;
  for (const tx of visible) {
    if (tx.type !== 'expense') continue;
    const amt = toTWD(tx.amount, tx.currency);
    totalExpense += amt;
    const name = catMap.get(tx.categoryId)?.name ?? '其他支出';
    byCategory.set(name, (byCategory.get(name) ?? 0) + amt);
  }

  const savings = Math.max(0, totalIncome - totalExpense);
  const savingsRate = Math.round((savings / totalIncome) * 100);

  const nodes: { name: string; itemStyle?: { color: string } }[] = [
    { name: '總現金流入', itemStyle: { color: '#0F172A' } },
  ];
  const links: { source: string; target: string; value: number }[] = [];

  if (incomeMe > 0) {
    const label = `${partners.me.name}收入`;
    nodes.push({ name: label, itemStyle: { color: '#4F46E5' } });
    links.push({ source: label, target: '總現金流入', value: incomeMe });
  }
  if (incomePartner > 0) {
    const label = `${partners.partner.name}收入`;
    nodes.push({ name: label, itemStyle: { color: '#F97316' } });
    links.push({ source: label, target: '總現金流入', value: incomePartner });
  }

  const palette = ['#F97316', '#6366F1', '#EC4899', '#0EA5E9', '#8B5CF6', '#14B8A6'];
  let idx = 0;
  for (const [catName, val] of byCategory.entries()) {
    if (val <= 0) continue;
    nodes.push({ name: catName, itemStyle: { color: palette[idx % palette.length] } });
    links.push({ source: '總現金流入', target: catName, value: Math.round(val) });
    idx++;
  }

  if (savings > 0) {
    nodes.push({ name: '投資與儲蓄結餘', itemStyle: { color: '#059669' } });
    links.push({ source: '總現金流入', target: '投資與儲蓄結餘', value: Math.round(savings) });
  }

  return { nodes, links, totalIncome, totalExpense, savings, savingsRate };
}

export function evaluateSimpleCalc(expr: string): number {
  const sanitized = expr.replace(/[^0-9+\-.]/g, '');
  if (!sanitized) return 0;
  const tokens = sanitized.match(/[+-]?[0-9]*\.?[0-9]+/g);
  if (!tokens) return 0;
  const sum = tokens.reduce((acc, tok) => acc + parseFloat(tok), 0);
  return Number.isFinite(sum) ? Math.max(0, Math.round(sum * 100) / 100) : 0;
}

export function parseCsvTransactions(
  csvText: string,
  existingTransactions: Transaction[],
  defaultScope: 'personal' | 'shared',
  ownerId: PartnerId,
  accountId: string
): { parsed: Transaction[]; skippedDuplicates: number } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return { parsed: [], skippedDuplicates: 0 };

  const existingHashes = new Set(
    existingTransactions.map((t) => `${t.date}|${Math.round(t.amount)}|${t.merchant.toLowerCase()}`)
  );

  const parsed: Transaction[] = [];
  let skippedDuplicates = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
    if (cols.length < 3) continue;

    // Flexible auto-detection: Date, Merchant, Amount, [Category]
    const rawDate = cols[0];
    const merchant = cols[1] || '匯入消費';
    const rawAmt = parseFloat(cols[2].replace(/[^0-9.-]/g, ''));
    if (!Number.isFinite(rawAmt) || rawAmt === 0) continue;

    const date = /^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(rawDate)
      ? rawDate.replace(/\//g, '-')
      : new Date().toISOString().slice(0, 10);

    const amount = Math.abs(rawAmt);
    const hash = `${date}|${Math.round(amount)}|${merchant.toLowerCase()}`;
    if (existingHashes.has(hash)) {
      skippedDuplicates++;
      continue;
    }
    existingHashes.add(hash);

    parsed.push({
      id: `tx_csv_${Date.now()}_${i}`,
      ownerId,
      paidBy: ownerId,
      accountId,
      scope: defaultScope,
      type: rawAmt < 0 ? 'expense' : 'expense',
      amount,
      currency: 'TWD',
      exchangeRateSnapshot: 1,
      categoryId: guessCategoryFromMerchant(merchant),
      date,
      merchant,
      note: '透過 CSV 智慧匯入',
      splitMode: defaultScope === 'shared' ? 'equal' : undefined,
      splitRatioMe: defaultScope === 'shared' ? 0.5 : undefined,
      isSettled: false,
      reactions: [],
      comments: [],
      createdAt: new Date().toISOString(),
    });
  }

  return { parsed, skippedDuplicates };
}

export function guessCategoryFromMerchant(text: string): string {
  const lower = text.toLowerCase();
  if (/全聯|costco|好市多|家樂福|超市|7-11|全家|萊爾富/.test(lower)) return 'groceries';
  if (/星巴克|咖啡|拉麵|居酒屋|餐廳|麥當勞|uber\s*eats|foodpanda|晚餐|午餐|便當/.test(lower))
    return 'food';
  if (/房租|管理費|房貸/.test(lower)) return 'housing';
  if (/台電|水費|瓦斯|中華電信|網路/.test(lower)) return 'utilities';
  if (/netflix|spotify|icloud|youtube|chatgpt|訂閱/.test(lower)) return 'subscriptions';
  if (/捷運|高鐵|台鐵|uber|計程車|加油|tpass|停車/.test(lower)) return 'transport';
  if (/電影|威秀|ktx|ktv|門票|約會/.test(lower)) return 'entertainment';
  if (/機票|飯店|agoda|京都|東京|旅行/.test(lower)) return 'travel';
  if (/保險|所得稅|牌照稅/.test(lower)) return 'insurance';
  return 'shopping';
}

export function getUpcomingRecurring(items: RecurringItem[], limit = 4): RecurringItem[] {
  const todayDay = new Date().getDate();
  return [...items]
    .sort((a, b) => {
      const distA = a.billingDay >= todayDay ? a.billingDay - todayDay : a.billingDay + 31 - todayDay;
      const distB = b.billingDay >= todayDay ? b.billingDay - todayDay : b.billingDay + 31 - todayDay;
      return distA - distB;
    })
    .slice(0, limit);
}

export function getGoalEtaLabel(goal: Goal): string {
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  if (remaining === 0) return '已達成 🎉';
  if (goal.monthlyTarget <= 0) return goal.targetDate;
  const monthsNeeded = Math.ceil(remaining / goal.monthlyTarget);
  return `約 ${monthsNeeded} 個月後達標`;
}
