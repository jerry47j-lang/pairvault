export type SpaceScope = 'personal' | 'shared';
export type SpaceView = 'personal' | 'shared' | 'combined';
export type PartnerId = 'me' | 'partner';
export type CurrencyCode = 'TWD' | 'USD' | 'JPY' | 'EUR';
export type NavTab = 'home' | 'ledger' | 'wealth' | 'insights' | 'ai' | 'settings';

export type AccountType =
  | 'cash'
  | 'bank'
  | 'credit'
  | 'investment'
  | 'crypto'
  | 'property'
  | 'loan';

export type TxType = 'expense' | 'income' | 'transfer' | 'settlement';
export type SplitMode = 'equal' | 'income_ratio' | 'joint_fund' | 'paid_for_other' | 'custom';

export interface PartnerProfile {
  id: PartnerId;
  name: string;
  avatar: string;
  monthlyIncome: number;
  color: string;
  shareNetWorthOnly: boolean;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  type: 'expense' | 'income';
  tier?: 'fixed' | 'sinking' | 'flexible';
  color: string;
}

export interface Account {
  id: string;
  ownerId: PartnerId;
  scope: SpaceScope;
  type: AccountType;
  name: string;
  institution: string;
  currency: CurrencyCode;
  balance: number; // negative for loans / credit card owed
  watchOnlyAddress?: string;
  lastUpdated: string;
}

export interface TxReaction {
  userId: PartnerId;
  emoji: string;
}

export interface TxComment {
  id: string;
  userId: PartnerId;
  text: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  ownerId: PartnerId;
  paidBy: PartnerId | 'joint';
  accountId: string;
  scope: SpaceScope;
  type: TxType;
  amount: number;
  currency: CurrencyCode;
  exchangeRateSnapshot: number; // to TWD
  categoryId: string;
  date: string; // YYYY-MM-DD
  merchant: string;
  note: string;
  splitMode?: SplitMode;
  splitRatioMe?: number; // 0..1 share that 'me' owes on shared expense
  isSettled?: boolean;
  settlementBatchId?: string;
  reactions: TxReaction[];
  comments: TxComment[];
  createdAt: string;
}

export interface Holding {
  id: string;
  ownerId: PartnerId;
  scope: SpaceScope;
  symbol: string;
  name: string;
  market: 'TW' | 'US' | 'JP' | 'CRYPTO';
  shares: number;
  avgCost: number;
  currentPrice: number;
  currency: CurrencyCode;
  dividendYieldPct: number;
  payoutMonths: number[]; // e.g. [3, 6, 9, 12]
  sector: string;
}

export interface Goal {
  id: string;
  ownerId: PartnerId;
  scope: SpaceScope;
  name: string;
  emoji: string;
  targetAmount: number;
  currentAmount: number;
  meContributed: number;
  partnerContributed: number;
  targetDate: string; // YYYY-MM
  monthlyTarget: number;
  accentColor: string;
  coverImage?: string;
}

export interface AchievedGoal {
  id: string;
  scope: SpaceScope;
  name: string;
  amount: number;
  achievedDate: string;
  coverImage: string;
  memoryNote: string;
  outcome: 'realized' | 'converted_to_asset';
}

export interface RecurringItem {
  id: string;
  ownerId: PartnerId;
  scope: SpaceScope;
  name: string;
  emoji: string;
  amount: number;
  currency: CurrencyCode;
  billingDay: number; // 1..28
  cycle: 'monthly' | 'yearly';
  categoryId: string;
  isSubscription: boolean;
  priceIncreased?: boolean;
}

export interface SettlementRecord {
  id: string;
  date: string;
  month: string;
  fromUser: PartnerId;
  toUser: PartnerId;
  amount: number;
  txIds: string[];
  note: string;
}

export interface NetWorthSnapshot {
  month: string; // e.g. '2026-01'
  label: string; // e.g. '1月'
  mePersonal: number;
  partnerPersonal: number;
  shared: number;
  liabilities: number;
}

export interface HouseholdConfig {
  name: string;
  inviteCode: string;
  isSoloMode?: boolean;
  primaryCurrency: CurrencyCode;
  paydayStart: number; // 1..28
  defaultSplitMeRatio: number; // e.g. 0.6
  sharedMonthlyBudget: {
    fixed: number;
    sinking: number;
    flexible: number;
  };
  personalMonthlyBudget: {
    me: number;
    partner: number;
  };
  supabaseUrl: string;
  supabaseAnonKey: string;
  syncMode: 'local' | 'supabase' | 'docker';
}

export interface AISettings {
  provider: 'local_smart' | 'gemini' | 'openai';
  apiKey: string;
  model: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  type: 'shared_tx' | 'reaction' | 'settlement' | 'goal';
}

export interface AppState {
  isDemoMode: boolean;
  hasCompletedOnboarding: boolean;
  activeUserId: PartnerId;
  activeView: SpaceView;
  privacyBlur: boolean;
  darkMode: boolean;
  partners: Record<PartnerId, PartnerProfile>;
  household: HouseholdConfig;
  aiSettings: AISettings;
  categories: Category[];
  accounts: Account[];
  transactions: Transaction[];
  holdings: Holding[];
  goals: Goal[];
  achievedGoals: AchievedGoal[];
  recurring: RecurringItem[];
  settlements: SettlementRecord[];
  netWorthHistory: NetWorthSnapshot[];
  notifications: NotificationItem[];
  checkInCount: number;
  monthlySaveCount?: number;
  monthlySaveMonth?: string;
}
