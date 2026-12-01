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
import { createCleanStarterState, createDemoState } from '../data/demoData';
import { calculateSettlement, toTWD } from '../utils/financeEngine';

const STORAGE_KEY = 'pairvault_calm_v4';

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
  openQuickAdd: (mode?: 'manual' | 'receipt' | 'voice') => void;
  closeQuickAdd: () => void;
  shareModalOpen: boolean;
  setShareModalOpen: (open: boolean) => void;
  settlementModalOpen: boolean;
  setSettlementModalOpen: (open: boolean) => void;
  tourOpen: boolean;
  setTourOpen: (open: boolean) => void;
  toast: ToastMessage | null;
  showToast: (text: string, undoAction?: () => void) => void;

  // Core Actions
  setActiveView: (view: SpaceView) => void;
  setActiveUserId: (id: PartnerId) => void;
  togglePrivacyBlur: () => void;
  toggleDarkMode: () => void;
  completeOnboardingDemo: () => void;
  completeOnboardingCustom: (params: {
    householdName: string;
    myName: string;
    partnerName: string;
    currency: CurrencyCode;
    sharedBudget: number;
    goalName: string;
    goalTarget: number;
    splitMeRatio: number;
  }) => void;
  resetToDemo: () => void;

  // Transactions
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt' | 'reactions' | 'comments'>) => void;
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
  contributeGoal: (goalId: string, amount: number) => void;
  addAccount: (a: Omit<Account, 'id' | 'lastUpdated'>) => void;
  addRecurring: (r: Omit<RecurringItem, 'id'>) => void;

  // Settings & Notifications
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
        return parsed;
      }
    }
  } catch {
    // Ignore corrupted storage
  }
  return createDemoState();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeTab, setActiveTabRaw] = useState<NavTab>('home');
  const setActiveTab = useCallback((tab: NavTab) => {
    setActiveTabRaw(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddInitialMode, setQuickAddInitialMode] = useState<'manual' | 'receipt' | 'voice'>('manual');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [settlementModalOpen, setSettlementModalOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Persist to LocalStorage (Local-First)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // quota exceeded fallback
    }
  }, [state]);

  // Sync Dark Mode class & Spatial Theme class on <html>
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
    }, 5200);
  }, []);

  // Keyboard shortcuts (1/2/3 switch spaces, N quick add, H privacy blur)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '1') setState((s) => ({ ...s, activeView: 'personal' }));
      if (e.key === '2') setState((s) => ({ ...s, activeView: 'shared' }));
      if (e.key === '3') setState((s) => ({ ...s, activeView: 'combined' }));
      if (e.key.toLowerCase() === 'h') {
        setState((s) => ({ ...s, privacyBlur: !s.privacyBlur }));
      }
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setQuickAddInitialMode('manual');
        setQuickAddOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const openQuickAdd = (mode: 'manual' | 'receipt' | 'voice' = 'manual') => {
    setQuickAddInitialMode(mode);
    setQuickAddOpen(true);
  };

  const closeQuickAdd = () => setQuickAddOpen(false);

  const setActiveView = (view: SpaceView) => setState((s) => ({ ...s, activeView: view }));

  const setActiveUserId = (id: PartnerId) => {
    setState((s) => ({ ...s, activeUserId: id }));
    showToast(`已切換身分為 ${state.partners[id].avatar} ${state.partners[id].name}（私密空間已自動隔離）`);
  };

  const togglePrivacyBlur = () =>
    setState((s) => ({ ...s, privacyBlur: !s.privacyBlur }));

  const toggleDarkMode = () =>
    setState((s) => ({ ...s, darkMode: !s.darkMode }));

  const completeOnboardingDemo = () => {
    setState((s) => ({ ...s, hasCompletedOnboarding: true, isDemoMode: true }));
    setTourOpen(true);
  };

  const completeOnboardingCustom = (params: {
    householdName: string;
    myName: string;
    partnerName: string;
    currency: CurrencyCode;
    sharedBudget: number;
    goalName: string;
    goalTarget: number;
    splitMeRatio: number;
  }) => {
    const next = createCleanStarterState(
      params.householdName,
      params.myName,
      params.partnerName,
      params.currency,
      params.sharedBudget,
      params.goalName,
      params.goalTarget,
      params.splitMeRatio
    );
    setState(next);
    showToast('🎉 你的專屬雙境空間已建立（100% 本機隱私模式）');
  };

  const resetToDemo = () => {
    const demo = createDemoState();
    demo.hasCompletedOnboarding = true;
    setState(demo);
    showToast('已重置為完整 Demo 伴侶資料');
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

    showToast(
      `已記錄 ${newTx.scope === 'shared' ? '💑 共享' : '🔒 私密'}：${newTx.merchant}`,
      () => {
        setState((prev) => ({
          ...prev,
          transactions: prev.transactions.filter((t) => t.id !== newTx.id),
        }));
      }
    );
  };

  const deleteTransaction = (id: string) => {
    const target = state.transactions.find((t) => t.id === id);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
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

    showToast(`↗ 已將「${prevTx.merchant}」轉拋到共享空間並計入拆帳！`, () => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) => (t.id === id ? prevTx : t)),
      }));
    });
  };

  const toggleReaction = (txId: string, emoji: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => {
        if (tx.id !== txId) return tx;
        const exists = tx.reactions.some(
          (r) => r.userId === prev.activeUserId && r.emoji === emoji
        );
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
    setState((prev) => ({
      ...prev,
      transactions: [...txs, ...prev.transactions],
    }));
    showToast(`✅ 成功匯入 ${txs.length} 筆交易（自動去重 ${skippedCount} 筆）`);
  };

  const settleCurrentMonth = () => {
    const summary = calculateSettlement(state.transactions);
    if (summary.unsettledTxs.length === 0) {
      showToast('目前所有共同帳單都已結清囉 ✨');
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
          note: `共結清 ${txIds.length} 筆共同消費（不重複計入支出）`,
        },
        ...prev.settlements,
      ],
    }));

    setSettlementModalOpen(false);
    showToast('🎉 本月共同帳單已結清歸零！', () => undoLastSettlement(batchId));
  };

  const undoLastSettlement = (settlementId: string) => {
    setState((prev) => {
      const target = prev.settlements.find((s) => s.id === settlementId);
      if (!target) return prev;
      return {
        ...prev,
        transactions: prev.transactions.map((tx) =>
          target.txIds.includes(tx.id)
            ? { ...tx, isSettled: false, settlementBatchId: undefined }
            : tx
        ),
        settlements: prev.settlements.filter((s) => s.id !== settlementId),
      };
    });
    showToast('已撤銷結算，該批交易恢復為待結算狀態');
  };

  const addHolding: AppContextValue['addHolding'] = (h) => {
    const item: Holding = { ...h, id: `h_${Date.now()}` };
    setState((prev) => ({ ...prev, holdings: [item, ...prev.holdings] }));
    showToast(`📈 已加入免綁定持股：${item.symbol} (${item.shares} 股)`);
  };

  const deleteHolding = (id: string) => {
    setState((prev) => ({ ...prev, holdings: prev.holdings.filter((h) => h.id !== id) }));
    showToast('已移除持股項目');
  };

  const addGoal: AppContextValue['addGoal'] = (g) => {
    const item: Goal = { ...g, id: `g_${Date.now()}` };
    setState((prev) => ({ ...prev, goals: [item, ...prev.goals] }));
    showToast(`🎯 已建立夢想存錢罐：${item.emoji} ${item.name}`);
  };

  const contributeGoal = (goalId: string, amount: number) => {
    if (amount <= 0) return;
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        const isMe = prev.activeUserId === 'me';
        return {
          ...g,
          currentAmount: g.currentAmount + amount,
          meContributed: g.meContributed + (isMe ? amount : 0),
          partnerContributed: g.partnerContributed + (!isMe ? amount : 0),
        };
      }),
    }));
    showToast(`✨ 太棒了！已為夢想目標存入 NT$${amount.toLocaleString()}`);
  };

  const addAccount: AppContextValue['addAccount'] = (a) => {
    const item: Account = {
      ...a,
      id: `acc_${Date.now()}`,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, accounts: [...prev.accounts, item] }));
    showToast(`🏦 已新增帳戶：${item.name}`);
  };

  const addRecurring: AppContextValue['addRecurring'] = (r) => {
    const item: RecurringItem = { ...r, id: `r_${Date.now()}` };
    setState((prev) => ({ ...prev, recurring: [...prev.recurring, item] }));
    showToast(`📅 已加入定期扣款追蹤：${item.name}`);
  };

  const updateHousehold = (patch: Partial<AppState['household']>) =>
    setState((prev) => ({ ...prev, household: { ...prev.household, ...patch } }));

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
    a.download = `pairvault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📦 已匯出完整 JSON 備份檔');
  };

  const importJsonBackup = (rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as AppState;
      if (!parsed.household || !Array.isArray(parsed.transactions)) return false;
      setState({ ...parsed, hasCompletedOnboarding: true });
      showToast('✅ 已從備份檔完整還原資料！');
      return true;
    } catch {
      showToast('⚠️ 備份檔格式錯誤，請確認為 PairVault JSON 檔案');
      return false;
    }
  };

  // Expose helper to avoid unused import warning
  void toTWD;

  return (
    <AppContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        quickAddOpen,
        quickAddInitialMode,
        openQuickAdd,
        closeQuickAdd,
        shareModalOpen,
        setShareModalOpen,
        settlementModalOpen,
        setSettlementModalOpen,
        tourOpen,
        setTourOpen,
        toast,
        showToast,
        setActiveView,
        setActiveUserId,
        togglePrivacyBlur,
        toggleDarkMode,
        completeOnboardingDemo,
        completeOnboardingCustom,
        resetToDemo,
        addTransaction,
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
        contributeGoal,
        addAccount,
        addRecurring,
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
