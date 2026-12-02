import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  Account,
  AISettings,
  AppState,
  CurrencyCode,
  Goal,
  Holding,
  NavTab,
  PartnerId,
  RecurringItem,
  SpaceScope,
  SpaceView,
  Transaction,
} from '../types/finance';
import {
  createCleanStarterState,
  createDemoState,
  createZeroStartState,
} from '../data/demoData';
import { calculateSettlement, toTWD } from '../utils/financeEngine';
import {
  playDepositPop,
  playGoalCelebrate,
  playPebblePop,
  playSaveChime,
  playSoftDelete,
} from '../utils/soundFx';
import { unlockWalletLeakPermanently } from '../components/WalletLeakModal';

const STORAGE_KEY = 'pairvault_calm_v6';

export interface ToastMessage {
  id: string;
  text: string;
  undoAction?: () => void;
}

interface AppContextValue {
  state: AppState;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  quickAddOpen: boolean;
  quickAddInitialMode: 'manual' | 'receipt' | 'voice';
  quickAddPresetDate: string | null;
  quickAddPresetType: 'expense' | 'income' | null;
  openQuickAdd: (
    mode?: 'manual' | 'receipt' | 'voice',
    presetDate?: string,
    presetType?: 'expense' | 'income'
  ) => void;
  closeQuickAdd: () => void;
  createGoalModalOpen: boolean;
  setCreateGoalModalOpen: (open: boolean) => void;
  selectedMonth: string; // YYYY-MM
  setSelectedMonth: (ym: string) => void;
  shiftSelectedMonth: (delta: number) => void;
  recurringModalOpen: boolean;
  setRecurringModalOpen: (open: boolean) => void;
  welcomeBannerVisible: boolean;
  dismissWelcomeBanner: () => void;
  reopenOnboarding: () => void;
  shareModalOpen: boolean;
  setShareModalOpen: (open: boolean) => void;
  settlementModalOpen: boolean;
  setSettlementModalOpen: (open: boolean) => void;
  tourOpen: boolean;
  setTourOpen: (open: boolean) => void;
  paydayModalOpen: boolean;
  setPaydayModalOpen: (open: boolean) => void;
  checkInModalOpen: boolean;
  setCheckInModalOpen: (open: boolean) => void;
  completingGoalId: string | null;
  setCompletingGoalId: (id: string | null) => void;
  depositingGoalId: string | null;
  setDepositingGoalId: (id: string | null) => void;
  sharingGoalId: string | null;
  setSharingGoalId: (id: string | null) => void;
  feedbackModalOpen: boolean;
  setFeedbackModalOpen: (open: boolean) => void;
  walletLeakModalOpen: boolean;
  setWalletLeakModalOpen: (open: boolean) => void;
  toast: ToastMessage | null;
  showToast: (text: string, undoAction?: () => void) => void;
  dismissToast: () => void;

  // Core Navigation & Profile
  setActiveView: (view: SpaceView) => void;
  setActiveUserId: (id: PartnerId) => void;
  updatePartnerName: (id: PartnerId, name: string) => void;
  togglePrivacyBlur: () => void;
  toggleDarkMode: () => void;
  completeOnboardingDemo: () => void;
  completeOnboardingCustom: (params: {
    householdName: string;
    myName: string;
    partnerName: string;
    currency: CurrencyCode;
    startingBalance: number;
    monthlySaveTarget: number;
    goalName: string;
    goalTarget: number;
    goalCover: string;
    isSolo: boolean;
  }) => void;
  resetToDemo: () => void;
  startFromZero: () => void;

  // Anti-OCD Wealth Growth Superpowers
  runPaydayRitual: (params: {
    salary: number;
    toGoalId: string;
    toGoalAmount: number;
    toSharedPoolAmount: number;
  }) => void;
  updateAccountBalance: (
    accountId: string,
    newBalance: number,
    reconcileAsDailyJoy: boolean
  ) => void;
  deleteAccount: (accountId: string) => void;
  completeGoal: (
    goalId: string,
    outcome: 'realized' | 'converted_to_asset',
    memoryNote: string
  ) => void;

  // Transactions
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt' | 'reactions' | 'comments'>) => void;
  updateTransaction: (
    id: string,
    patch: Partial<Pick<Transaction, 'merchant' | 'amount' | 'categoryId' | 'date' | 'type' | 'note'>>
  ) => void;
  deleteTransaction: (id: string) => void;
  promoteToShared: (id: string, splitRatioMe?: number) => void;
  toggleReaction: (txId: string, emoji: string) => void;
  addComment: (txId: string, text: string) => void;
  importTransactionsBatch: (txs: Transaction[], skippedCount: number) => void;

  // Settlement
  settleCurrentMonth: () => void;
  undoLastSettlement: (settlementId: string) => void;

  // Wealth, Holdings, Goals, Recurring
  addHolding: (h: Omit<Holding, 'id'>) => void;
  deleteHolding: (id: string) => void;
  addGoal: (g: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, patch: Partial<Pick<Goal, 'name' | 'targetAmount' | 'emoji'>>) => void;
  deleteGoal: (id: string) => void;
  contributeGoal: (goalId: string, amount: number) => void;
  addAccount: (a: Omit<Account, 'id' | 'lastUpdated'>) => void;
  addRecurring: (r: Omit<RecurringItem, 'id'>) => void;
  deleteRecurring: (id: string) => void;

  // Settings & Backup
  updateHousehold: (patch: Partial<AppState['household']>) => void;
  updateAiSettings: (patch: Partial<AISettings>) => void;
  togglePartnerNetWorthShare: () => void;
  markAllNotificationsRead: () => void;
  exportJsonBackup: () => void;
  importJsonBackup: (rawJson: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.partners && parsed.household && Array.isArray(parsed.transactions)) {
        return {
          ...parsed,
          achievedGoals: Array.isArray(parsed.achievedGoals) ? parsed.achievedGoals : [],
          checkInCount: typeof parsed.checkInCount === 'number' ? parsed.checkInCount : 0,
        };
      }
    }
  } catch {
    // ignore
  }
  // NEW IN V6: Every new user starts cleanly from 0 with their own local save!
  return createZeroStartState();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeTab, setActiveTabRaw] = useState<NavTab>('home');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddInitialMode, setQuickAddInitialMode] = useState<'manual' | 'receipt' | 'voice'>('manual');
  const [quickAddPresetDate, setQuickAddPresetDate] = useState<string | null>(null);
  const [quickAddPresetType, setQuickAddPresetType] = useState<'expense' | 'income' | null>(null);
  const [createGoalModalOpen, setCreateGoalModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>(() => new Date().toISOString().slice(0, 7));
  const [recurringModalOpen, setRecurringModalOpen] = useState(false);
  const [welcomeBannerVisible, setWelcomeBannerVisible] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [settlementModalOpen, setSettlementModalOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [paydayModalOpen, setPaydayModalOpen] = useState(false);
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [completingGoalId, setCompletingGoalId] = useState<string | null>(null);
  const [depositingGoalId, setDepositingGoalId] = useState<string | null>(null);
  const [sharingGoalId, setSharingGoalId] = useState<string | null>(null);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [walletLeakModalOpen, setWalletLeakModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const setActiveTab = useCallback((tab: NavTab) => {
    setActiveTabRaw(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    root.classList.remove('theme-personal', 'theme-shared', 'theme-combined');
    root.classList.add(`theme-${state.activeView}`);
  }, [state.darkMode, state.activeView]);

  const showToast = useCallback((text: string, undoAction?: () => void) => {
    const id = `toast_${Date.now()}`;
    setToast({ id, text, undoAction });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, undoAction ? 3200 : 1800);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // Double-sided viral referral reward: friends arriving with ?invite=leak or ?unlock=leak auto-unlock!
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('invite') === 'leak' || params.get('unlock') === 'leak') {
        unlockWalletLeakPermanently();
        showToast('🎁 透過好友邀請進來，已為你免費解鎖「錢包抓漏器」完整版！');
      }
    } catch {
      // ignore URL parsing errors
    }
  }, [showToast]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '1') setState((s) => ({ ...s, activeView: 'personal' }));
      if (e.key === '2') setState((s) => ({ ...s, activeView: 'shared' }));
      if (e.key.toLowerCase() === 'h') setState((s) => ({ ...s, privacyBlur: !s.privacyBlur }));
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setQuickAddInitialMode('manual');
        setQuickAddOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const openQuickAdd = (
    mode: 'manual' | 'receipt' | 'voice' = 'manual',
    presetDate?: string,
    presetType?: 'expense' | 'income'
  ) => {
    setQuickAddInitialMode(mode);
    setQuickAddPresetDate(presetDate ?? null);
    setQuickAddPresetType(presetType ?? null);
    setQuickAddOpen(true);
  };
  const closeQuickAdd = () => {
    setQuickAddOpen(false);
    setQuickAddPresetDate(null);
    setQuickAddPresetType(null);
  };

  const shiftSelectedMonth = (delta: number) => {
    setSelectedMonth((prev) => {
      const [y, m] = prev.split('-').map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    });
  };
  const setActiveView = (view: SpaceView) => setState((s) => ({ ...s, activeView: view }));

  const setActiveUserId = (id: PartnerId) => {
    setState((s) => ({ ...s, activeUserId: id }));
    showToast(`已切換為 ${state.partners[id].name} 的視角`);
  };

  const updatePartnerName = (id: PartnerId, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      partners: {
        ...prev.partners,
        [id]: {
          ...prev.partners[id],
          name: trimmed,
          avatar: trimmed.slice(-1),
        },
      },
    }));
  };

  const togglePrivacyBlur = () => setState((s) => ({ ...s, privacyBlur: !s.privacyBlur }));
  const toggleDarkMode = () => setState((s) => ({ ...s, darkMode: !s.darkMode }));

  const completeOnboardingDemo = () => {
    const demo = createDemoState();
    demo.hasCompletedOnboarding = true;
    setState(demo);
    showToast('🌿 已載入完整範例空間，隨時可到設定頁改名或歸零自建');
  };

  const completeOnboardingCustom: AppContextValue['completeOnboardingCustom'] = (params) => {
    const next = createCleanStarterState(
      params.householdName,
      params.myName,
      params.partnerName,
      params.currency,
      params.startingBalance,
      params.monthlySaveTarget,
      params.goalName,
      params.goalTarget,
      params.goalCover,
      params.isSolo
    );
    next.household.isSoloMode = params.isSolo;
    setState(next);
    setWelcomeBannerVisible(true);
    setActiveTabRaw('home');
    showToast('✨ 專屬質感理財空間已準備好！');
  };

  const dismissWelcomeBanner = () => setWelcomeBannerVisible(false);
  const reopenOnboarding = () =>
    setState((prev) => ({ ...prev, hasCompletedOnboarding: false }));

  const resetToDemo = () => {
    const demo = createDemoState();
    demo.hasCompletedOnboarding = true;
    setState(demo);
    showToast('已載入範例資料（可隨時切回從零開始）');
  };

  const startFromZero = () => {
    setState(createZeroStartState());
    showToast('已清空為從零開始模式');
  };

  // Anti-OCD Superpower #1: Payday First-Save Ritual
  const runPaydayRitual: AppContextValue['runPaydayRitual'] = ({
    salary,
    toGoalId,
    toGoalAmount,
    toSharedPoolAmount,
  }) => {
    if (salary <= 0) return;
    const today = new Date().toISOString().slice(0, 10);
    const leftToSpend = Math.max(0, salary - toGoalAmount - toSharedPoolAmount);

    setState((prev) => {
      const myPersonalAcc = prev.accounts.find(
        (a) => a.scope === 'personal' && a.ownerId === prev.activeUserId
      );
      const sharedPoolAcc = prev.accounts.find((a) => a.scope === 'shared');

      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id === myPersonalAcc?.id) {
          return { ...acc, balance: acc.balance + leftToSpend, lastUpdated: today };
        }
        if (acc.id === sharedPoolAcc?.id && toSharedPoolAmount > 0) {
          return { ...acc, balance: acc.balance + toSharedPoolAmount, lastUpdated: today };
        }
        return acc;
      });

      const updatedGoals = prev.goals.map((g) => {
        if (g.id !== toGoalId || toGoalAmount <= 0) return g;
        const isMe = prev.activeUserId === 'me';
        return {
          ...g,
          currentAmount: g.currentAmount + toGoalAmount,
          meContributed: g.meContributed + (isMe ? toGoalAmount : 0),
          partnerContributed: g.partnerContributed + (!isMe ? toGoalAmount : 0),
        };
      });

      const incomeTx: Transaction = {
        id: `tx_payday_${Date.now()}`,
        ownerId: prev.activeUserId,
        paidBy: prev.activeUserId,
        accountId: myPersonalAcc?.id ?? prev.accounts[0]?.id ?? 'acc_me_zero',
        scope: prev.activeView === 'shared' ? 'shared' : 'personal',
        type: 'income',
        amount: salary,
        currency: prev.household.primaryCurrency,
        exchangeRateSnapshot: 1,
        categoryId: 'salary',
        date: today,
        merchant: '發薪先存分配',
        note: `先存目標 $${toGoalAmount.toLocaleString()} · 共同池 $${toSharedPoolAmount.toLocaleString()} · 自由花 $${leftToSpend.toLocaleString()}`,
        reactions: [],
        comments: [],
        createdAt: new Date().toISOString(),
      };

      return {
        ...prev,
        accounts: updatedAccounts,
        goals: updatedGoals,
        transactions: [incomeTx, ...prev.transactions],
      };
    });

    setPaydayModalOpen(false);
    playDepositPop();
    showToast(`🎉 發薪先存完成！剩下的 NT$${leftToSpend.toLocaleString()} 安心花、不用記帳`);
  };

  // Direct Balance Update: strictly updates bank/cash balance ONLY (never pollutes 本月收入!)
  const updateAccountBalance: AppContextValue['updateAccountBalance'] = (
    accountId,
    newBalance
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const targetAcc = state.accounts.find((a) => a.id === accountId);
    if (!targetAcc) return;
    const diff = newBalance - targetAcc.balance;

    setState((prev) => {
      const updatedAccounts = prev.accounts.map((a) =>
        a.id === accountId ? { ...a, balance: newBalance, lastUpdated: today } : a
      );

      return {
        ...prev,
        accounts: updatedAccounts,
        checkInCount: prev.checkInCount + 1,
      };
    });

    playSaveChime();
    showToast(
      diff === 0
        ? `✅ 「${targetAcc.name}」餘額沒有變動`
        : `✅ 已更新「${targetAcc.name}」最新餘額`
    );
  };

  const deleteAccount = (accountId: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.filter((a) => a.id !== accountId),
    }));
    playSoftDelete();
    showToast('已移除該帳戶');
  };

  // Anti-OCD Superpower #3: 100% Dream Goal Lifecycle (Realized Memory Wall OR Convert to Asset!)
  const completeGoal: AppContextValue['completeGoal'] = (goalId, outcome, memoryNote) => {
    const goal = state.goals.find((g) => g.id === goalId);
    if (!goal) return;
    const today = new Date().toISOString().slice(0, 10);

    setState((prev) => {
      const achieved = {
        id: `ag_${Date.now()}`,
        scope: goal.scope,
        name: goal.name,
        amount: goal.currentAmount,
        achievedDate: today,
        coverImage: goal.coverImage || './lineart-savings.png',
        memoryNote: memoryNote.trim() || '一步步穩健累積，終於一起實現了這個夢想！',
        outcome,
      };

      const nextAccounts =
        outcome === 'converted_to_asset'
          ? [
              ...prev.accounts,
              {
                id: `acc_goal_${Date.now()}`,
                ownerId: prev.activeUserId,
                scope: goal.scope,
                type: 'bank' as const,
                name: `${goal.name}（已轉資產）`,
                institution: '達標轉存資產',
                currency: prev.household.primaryCurrency,
                balance: goal.currentAmount,
                lastUpdated: today,
              },
            ]
          : prev.accounts;

      return {
        ...prev,
        goals: prev.goals.filter((g) => g.id !== goalId),
        achievedGoals: [achieved, ...prev.achievedGoals],
        accounts: nextAccounts,
      };
    });

    setCompletingGoalId(null);
    playGoalCelebrate();
    showToast(
      outcome === 'realized'
        ? `🎉 太棒了！「${goal.name}」已收入夢想回憶牆`
        : `📈 「${goal.name}」已正式轉為長期資產繼續滾雪球！`
    );
  };

  const addTransaction: AppContextValue['addTransaction'] = (txInput) => {
    const newTx: Transaction = {
      ...txInput,
      id: `tx_${Date.now()}`,
      reactions: [],
      comments: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id !== newTx.accountId) return acc;
        const delta = newTx.type === 'income' ? newTx.amount : newTx.type === 'expense' ? -newTx.amount : 0;
        return { ...acc, balance: acc.balance + delta };
      });
      return {
        ...prev,
        accounts: updatedAccounts,
        transactions: [newTx, ...prev.transactions],
      };
    });
    playSaveChime();
    showToast(`已記下：${newTx.merchant}`, () => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== newTx.id),
      }));
    });
  };

  const deleteTransaction = (id: string) => {
    const target = state.transactions.find((t) => t.id === id);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    playSoftDelete();
    showToast(`已刪除「${target.merchant}」`, () => {
      setState((prev) => ({
        ...prev,
        transactions: [target, ...prev.transactions],
      }));
    });
  };

  const promoteToShared = (id: string, splitRatioMe?: number) => {
    const ratio = splitRatioMe ?? state.household.defaultSplitMeRatio;
    const prevTx = state.transactions.find((t) => t.id === id);
    if (!prevTx) return;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === id
          ? {
              ...t,
              scope: 'shared' as SpaceScope,
              paidBy: prev.activeUserId,
              splitMode: ratio === 0.5 ? 'equal' : 'income_ratio',
              splitRatioMe: ratio,
              isSettled: false,
            }
          : t
      ),
    }));
    playSaveChime();
    showToast(`↗ 已將「${prevTx.merchant}」轉到我們家`, () => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) => (t.id === id ? prevTx : t)),
      }));
    });
  };

  const toggleReaction = (txId: string, emoji: string) => {
    playPebblePop(2);
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => {
        if (tx.id !== txId) return tx;
        const exists = tx.reactions.some((r) => r.userId === prev.activeUserId && r.emoji === emoji);
        const reactions = exists
          ? tx.reactions.filter((r) => !(r.userId === prev.activeUserId && r.emoji === emoji))
          : [...tx.reactions, { userId: prev.activeUserId, emoji }];
        return { ...tx, reactions };
      }),
    }));
  };

  const addComment = (txId: string, text: string) => {
    if (!text.trim()) return;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              comments: [
                ...tx.comments,
                {
                  id: `c_${Date.now()}`,
                  userId: prev.activeUserId,
                  text: text.trim(),
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : tx
      ),
    }));
  };

  const importTransactionsBatch = (txs: Transaction[], skippedCount: number) => {
    if (txs.length === 0) {
      showToast(`沒有新增紀錄（已自動略過 ${skippedCount} 筆重複資料）`);
      return;
    }
    setState((prev) => ({ ...prev, transactions: [...txs, ...prev.transactions] }));
    playSaveChime();
    showToast(`✅ 成功匯入 ${txs.length} 筆（去重 ${skippedCount} 筆）`);
  };

  const settleCurrentMonth = () => {
    const summary = calculateSettlement(state.transactions);
    if (summary.unsettledTxs.length === 0) {
      showToast('目前共同帳單都已清零');
      return;
    }
    const batchId = `set_${Date.now()}`;
    const txIds = summary.unsettledTxs.map((t) => t.id);
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        txIds.includes(tx.id) ? { ...tx, isSettled: true, settlementBatchId: batchId } : tx
      ),
      settlements: [
        {
          id: batchId,
          date: today,
          month: today.slice(0, 7),
          fromUser: summary.fromUser,
          toUser: summary.toUser,
          amount: summary.transferAmount,
          txIds,
          note: `共結清 ${txIds.length} 筆共同消費`,
        },
        ...prev.settlements,
      ],
    }));
    setSettlementModalOpen(false);
    playSaveChime();
    showToast('✨ 本月共同帳單已結清', () => undoLastSettlement(batchId));
  };

  const undoLastSettlement = (settlementId: string) => {
    setState((prev) => {
      const target = prev.settlements.find((s) => s.id === settlementId);
      if (!target) return prev;
      return {
        ...prev,
        transactions: prev.transactions.map((tx) =>
          target.txIds.includes(tx.id) ? { ...tx, isSettled: false, settlementBatchId: undefined } : tx
        ),
        settlements: prev.settlements.filter((s) => s.id !== settlementId),
      };
    });
    playSoftDelete();
    showToast('已撤銷結算');
  };

  const addHolding: AppContextValue['addHolding'] = (h) => {
    setState((prev) => ({ ...prev, holdings: [{ ...h, id: `h_${Date.now()}` }, ...prev.holdings] }));
    playSaveChime();
    showToast(`📈 已加入持股：${h.symbol}`);
  };

  const deleteHolding = (id: string) => {
    setState((prev) => ({ ...prev, holdings: prev.holdings.filter((h) => h.id !== id) }));
    playSoftDelete();
    showToast('已移除持股');
  };

  const updateTransaction: AppContextValue['updateTransaction'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => (tx.id === id ? { ...tx, ...patch } : tx)),
    }));
    playSaveChime();
    showToast('✅ 已更新這筆紀錄');
  };

  const addGoal: AppContextValue['addGoal'] = (g) => {
    setState((prev) => ({ ...prev, goals: [{ ...g, id: `g_${Date.now()}` }, ...prev.goals] }));
    playSaveChime();
    showToast(`已建立新夢想：${g.name}`);
  };

  const updateGoal: AppContextValue['updateGoal'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
    playSaveChime();
    showToast('✅ 已更新夢想目標');
  };

  const deleteGoal = (id: string) => {
    setState((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }));
    playSoftDelete();
    showToast('已移除該夢想目標');
  };

  const contributeGoal = (goalId: string, amount: number) => {
    if (amount <= 0) return;
    let reached100 = false;
    const currentYM = new Date().toISOString().slice(0, 7);
    setState((prev) => {
      const prevCount = prev.monthlySaveMonth === currentYM ? prev.monthlySaveCount ?? 0 : 0;
      return {
        ...prev,
        monthlySaveMonth: currentYM,
        monthlySaveCount: prevCount + 1,
        goals: prev.goals.map((g) => {
          if (g.id !== goalId) return g;
          const nextAmt = g.currentAmount + amount;
          if (nextAmt >= g.targetAmount && g.currentAmount < g.targetAmount) {
            reached100 = true;
          }
          const isMe = prev.activeUserId === 'me';
          return {
            ...g,
            currentAmount: nextAmt,
            meContributed: g.meContributed + (isMe ? amount : 0),
            partnerContributed: g.partnerContributed + (!isMe ? amount : 0),
          };
        }),
      };
    });
    if (reached100) {
      playGoalCelebrate();
      setCompletingGoalId(goalId);
    } else {
      playDepositPop();
      showToast(`✨ 已存入 NT$${amount.toLocaleString()}，離夢想更近一步！`);
    }
  };

  const addAccount: AppContextValue['addAccount'] = (a) => {
    setState((prev) => ({
      ...prev,
      accounts: [
        ...prev.accounts,
        { ...a, id: `acc_${Date.now()}`, lastUpdated: new Date().toISOString().slice(0, 10) },
      ],
    }));
    playSaveChime();
    showToast(`已新增帳戶：${a.name}`);
  };

  const addRecurring: AppContextValue['addRecurring'] = (r) => {
    setState((prev) => ({ ...prev, recurring: [...prev.recurring, { ...r, id: `r_${Date.now()}` }] }));
    playSaveChime();
    showToast(`✅ 已加入固定帳單：${r.name}`);
  };

  const deleteRecurring = (id: string) => {
    setState((prev) => ({ ...prev, recurring: prev.recurring.filter((r) => r.id !== id) }));
    playSoftDelete();
    showToast('已移除固定帳單');
  };

  const updateHousehold = (patch: Partial<AppState['household']>) =>
    setState((prev) => ({
      ...prev,
      activeView: patch.isSoloMode ? 'personal' : prev.activeView,
      household: { ...prev.household, ...patch },
    }));

  const updateAiSettings = (patch: Partial<AISettings>) =>
    setState((prev) => ({ ...prev, aiSettings: { ...prev.aiSettings, ...patch } }));

  const togglePartnerNetWorthShare = () =>
    setState((prev) => ({
      ...prev,
      partners: {
        ...prev.partners,
        [prev.activeUserId]: {
          ...prev.partners[prev.activeUserId],
          shareNetWorthOnly: !prev.partners[prev.activeUserId].shareNetWorthOnly,
        },
      },
    }));

  const markAllNotificationsRead = () =>
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));

  const exportJsonBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zhigan-finance-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已匯出完整 JSON 備份檔');
  };

  const importJsonBackup = (rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as AppState;
      if (!parsed.household || !Array.isArray(parsed.transactions)) return false;
      setState({
        ...parsed,
        achievedGoals: Array.isArray(parsed.achievedGoals) ? parsed.achievedGoals : [],
        checkInCount: typeof parsed.checkInCount === 'number' ? parsed.checkInCount : 0,
        hasCompletedOnboarding: true,
      });
      showToast('✅ 已還原你的備份資料');
      return true;
    } catch {
      showToast('備份檔格式錯誤');
      return false;
    }
  };

  void toTWD;

  return (
    <AppContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        quickAddOpen,
        quickAddInitialMode,
        quickAddPresetDate,
        quickAddPresetType,
        openQuickAdd,
        closeQuickAdd,
        createGoalModalOpen,
        setCreateGoalModalOpen,
        selectedMonth,
        setSelectedMonth,
        shiftSelectedMonth,
        recurringModalOpen,
        setRecurringModalOpen,
        welcomeBannerVisible,
        dismissWelcomeBanner,
        reopenOnboarding,
        shareModalOpen,
        setShareModalOpen,
        settlementModalOpen,
        setSettlementModalOpen,
        tourOpen,
        setTourOpen,
        paydayModalOpen,
        setPaydayModalOpen,
        checkInModalOpen,
        setCheckInModalOpen,
        completingGoalId,
        setCompletingGoalId,
        depositingGoalId,
        setDepositingGoalId,
        sharingGoalId,
        setSharingGoalId,
        feedbackModalOpen,
        setFeedbackModalOpen,
        walletLeakModalOpen,
        setWalletLeakModalOpen,
        toast,
        showToast,
        dismissToast,
        setActiveView,
        setActiveUserId,
        updatePartnerName,
        togglePrivacyBlur,
        toggleDarkMode,
        completeOnboardingDemo,
        completeOnboardingCustom,
        resetToDemo,
        startFromZero,
        runPaydayRitual,
        updateAccountBalance,
        deleteAccount,
        completeGoal,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        promoteToShared,
        toggleReaction,
        addComment,
        importTransactionsBatch,
        settleCurrentMonth,
        undoLastSettlement,
        addHolding,
        deleteHolding,
        addGoal,
        updateGoal,
        deleteGoal,
        contributeGoal,
        addAccount,
        addRecurring,
        deleteRecurring,
        updateHousehold,
        updateAiSettings,
        togglePartnerNetWorthShare,
        markAllNotificationsRead,
        exportJsonBackup,
        importJsonBackup,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
