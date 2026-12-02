import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Eye,
  EyeOff,
  HelpCircle,
  Home,
  MessageSquare,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Share2,
  Sun,
  TrendingUp,
  User,
  Waves,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { installGlobalTactileSound, playToggleSwitch } from './utils/soundFx';
import { NavTab, SpaceView } from './types/finance';
import { OnboardingModal } from './components/OnboardingModal';
import { GuidedTourModal } from './components/GuidedTourModal';
import { PaydayRitualModal } from './components/PaydayRitualModal';
import { CheckInModal } from './components/CheckInModal';
import { GoalCompleteModal } from './components/GoalCompleteModal';
import { GoalCreateModal } from './components/GoalCreateModal';
import { GoalDepositModal } from './components/GoalDepositModal';
import { ShareProgressCardModal } from './components/ShareProgressCardModal';
import { RecurringModal } from './components/RecurringModal';
import { QuickAddModal } from './components/QuickAddModal';
import { ShareArkModal } from './components/ShareArkModal';
import { SettlementModal } from './components/SettlementModal';
import { FeedbackModal } from './components/FeedbackModal';
import { WalletLeakModal } from './components/WalletLeakModal';
import { BrandMark } from './components/BrandMark';
import { UserAvatar } from './components/UserAvatar';
import { HomeView } from './views/HomeView';
import { LedgerView } from './views/LedgerView';
import { WealthView } from './views/WealthView';
import { InsightsView } from './views/InsightsView';
import { AiCfoView } from './views/AiCfoView';
import { SettingsView } from './views/SettingsView';

const PRIMARY_NAV: { id: NavTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: '首頁總覽', shortLabel: '首頁', icon: Home },
  { id: 'ledger', label: '生活帳本', shortLabel: '帳本', icon: BookOpen },
  { id: 'wealth', label: '銀行與資產', shortLabel: '資產', icon: TrendingUp },
  { id: 'insights', label: '夢想與分析', shortLabel: '夢想', icon: Waves },
];

const AppShell: React.FC = () => {
  const {
    state,
    activeTab,
    setActiveTab,
    setActiveView,
    setActiveUserId,
    togglePrivacyBlur,
    toggleDarkMode,
    openQuickAdd,
    setShareModalOpen,
    setTourOpen,
    feedbackModalOpen,
    setFeedbackModalOpen,
    walletLeakModalOpen,
    setWalletLeakModalOpen,
    markAllNotificationsRead,
    toast,
    dismissToast,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    return installGlobalTactileSound();
  }, []);

  // Crystal-clear 2-Pocket Switcher inspired by OsidOri (Zero cognitive overload!)
  const spaceTabs: {
    id: SpaceView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'personal', label: '自己', icon: User },
    { id: 'shared', label: '我們家', icon: Home },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden transition-colors duration-300">
      {/* Desktop Calm Stone-Gray Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-mist-200 bg-white/85 backdrop-blur-xl dark:border-charcoal-800 dark:bg-charcoal-900/90 lg:flex">
        <div className="flex items-center gap-3 px-5 py-5">
          <BrandMark className="h-10 w-10" />
          <div>
            <div className="text-base font-extrabold tracking-tight text-charcoal-900 dark:text-white">
              質感理財
            </div>
            <div className="text-[10px] font-semibold tracking-wider text-charcoal-500">
              自己與家的生活空間
            </div>
          </div>
        </div>

        <div className="px-4 pb-3">
          <button
            onClick={() => openQuickAdd('manual')}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal-900 py-3 text-xs font-extrabold text-white shadow-home-dark transition hover:bg-charcoal-800 active:scale-[0.98] dark:bg-white dark:text-charcoal-900"
          >
            <Plus className="h-4 w-4" /> 記開銷 / 收入
            <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] dark:bg-charcoal-900/15">
              N
            </kbd>
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id || (item.id === 'insights' && activeTab === 'ai');
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${
                  active
                    ? 'bg-mist-100 text-charcoal-900 dark:bg-charcoal-800 dark:text-white'
                    : 'text-charcoal-500 hover:bg-mist-50 hover:text-charcoal-900 dark:text-slate-400 dark:hover:bg-charcoal-800/60 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Demo Persona Toggle (hidden in solo mode!) + Share */}
        <div className="border-t border-mist-200 p-4 dark:border-charcoal-800">
          {!state.household.isSoloMode && (
            <>
              <div className="mb-1.5 text-[10px] font-bold text-charcoal-500">
                切換成員視角（實測隱私隔離）
              </div>
              <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-mist-100 p-1 dark:bg-charcoal-800">
                {(['me', 'partner'] as const).map((pid) => {
                  const p = state.partners[pid];
                  const active = state.activeUserId === pid;
                  return (
                    <button
                      key={pid}
                      onClick={() => setActiveUserId(pid)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                        active
                          ? 'bg-white text-charcoal-900 shadow-sm dark:bg-charcoal-900 dark:text-white'
                          : 'text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400'
                      }`}
                    >
                      <UserAvatar id={pid} name={p.name} size="xs" />
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <button
            onClick={() => setShareModalOpen(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-mist-200 bg-mist-50 py-2 text-xs font-bold text-charcoal-800 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
          >
            <Share2 className="h-3.5 w-3.5" /> 分享給朋友 / 邀請
          </button>
          <button
            onClick={() => setWalletLeakModalOpen(true)}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-sage-200 bg-sage-100/60 py-2 text-xs font-extrabold text-sage-700 hover:bg-sage-100 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
          >
            <Search className="h-3.5 w-3.5" /> 錢包抓漏器
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        <header className="sticky top-0 z-20 border-b border-mist-200/80 bg-mist-50/85 backdrop-blur-xl dark:border-charcoal-800 dark:bg-charcoal-950/85">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-1.5 px-3 py-2.5 sm:gap-2 sm:px-6 sm:py-3">
            {/* Simple 2-Pocket Capsule Switcher (or pure solo badge in solo mode!) */}
            {state.household.isSoloMode ? (
              <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-mist-200/75 px-3 py-1.5 text-xs font-extrabold text-charcoal-900 dark:bg-charcoal-800 dark:text-white">
                <User className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{state.partners.me.name} 的個人空間</span>
              </div>
            ) : (
              <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-mist-200/75 p-1 dark:bg-charcoal-800 sm:gap-1">
                {spaceTabs.map((t) => {
                  const Icon = t.icon;
                  const active = state.activeView === t.id || (t.id === 'shared' && state.activeView === 'combined');
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        playToggleSwitch(t.id === 'shared');
                        setActiveView(t.id);
                      }}
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-extrabold transition-all duration-200 sm:gap-1.5 sm:px-4 ${
                        active
                          ? 'bg-charcoal-900 text-white shadow-sm dark:bg-white dark:text-charcoal-900'
                          : 'text-charcoal-600 hover:text-charcoal-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="hidden h-3.5 w-3.5 sm:block" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Right Controls */}
            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
              <button
                onClick={() => setTourOpen(true)}
                title="怎麼用？打開 3 步新手導覽"
                className="inline-flex items-center gap-1 rounded-xl border border-mist-200 bg-white px-2 py-1.5 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200 sm:px-2.5"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">怎麼用</span>
              </button>

              <button
                onClick={() => setFeedbackModalOpen(true)}
                title="意見回饋 / 問題回報"
                className="inline-flex items-center gap-1 rounded-xl border border-mist-200 bg-white px-2 py-1.5 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200 sm:px-2.5"
              >
                <MessageSquare className="h-3.5 w-3.5 text-sage-600 dark:text-emerald-400" />
                <span className="hidden sm:inline">回饋</span>
              </button>

              {!state.household.isSoloMode && (
                <button
                  onClick={() => setActiveUserId(state.activeUserId === 'me' ? 'partner' : 'me')}
                  title={`目前視角：${state.partners[state.activeUserId].name}（點此切換）`}
                  className="inline-flex items-center gap-1 rounded-xl border border-mist-200 bg-white px-1.5 py-1 text-xs font-bold text-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white lg:hidden"
                >
                  <UserAvatar id={state.activeUserId} name={state.partners[state.activeUserId].name} size="xs" />
                  <span className="hidden xs:inline sm:inline">{state.partners[state.activeUserId].name}</span>
                </button>
              )}

              <button
                onClick={() => {
                  playToggleSwitch(!state.privacyBlur);
                  togglePrivacyBlur();
                }}
                title="隱藏金額（快捷鍵 H）"
                className={`rounded-xl p-1.5 transition sm:p-2 ${
                  state.privacyBlur
                    ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                    : 'text-charcoal-500 hover:bg-mist-200/70 dark:text-slate-400 dark:hover:bg-charcoal-800'
                }`}
              >
                {state.privacyBlur ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>

              <button
                onClick={() => {
                  playToggleSwitch(!state.darkMode);
                  toggleDarkMode();
                }}
                title="切換淺灰 / 深灰模式"
                className="rounded-xl p-1.5 text-charcoal-500 hover:bg-mist-200/70 dark:text-slate-400 dark:hover:bg-charcoal-800 sm:p-2"
              >
                {state.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                onClick={() => setActiveTab(activeTab === 'settings' ? 'home' : 'settings')}
                title="設定與匯入"
                className={`rounded-xl p-1.5 transition sm:p-2 ${
                  activeTab === 'settings'
                    ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                    : 'text-charcoal-500 hover:bg-mist-200/70 dark:text-slate-400 dark:hover:bg-charcoal-800'
                }`}
              >
                <Settings className="h-4 w-4" />
              </button>

              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    if (!notifOpen) markAllNotificationsRead();
                  }}
                  className="relative rounded-xl p-1.5 text-charcoal-500 hover:bg-mist-200/70 dark:text-slate-400 dark:hover:bg-charcoal-800 sm:p-2"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-sage-600" />
                  )}
                </button>

                {notifOpen && (
                  <div className="home-card absolute right-0 mt-2 w-72 rounded-2xl p-3 animate-pop">
                    <div className="mb-2 flex items-center justify-between px-1 text-xs font-bold text-charcoal-900 dark:text-white">
                      <span>動態提醒</span>
                      <button onClick={() => setNotifOpen(false)} className="text-[11px] text-charcoal-500">
                        關閉
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {state.notifications.map((n) => (
                        <div key={n.id} className="rounded-xl bg-mist-50 p-2.5 text-xs dark:bg-charcoal-800">
                          <div className="font-bold text-charcoal-900 dark:text-white">{n.title}</div>
                          <div className="mt-0.5 text-[11px] text-charcoal-500 dark:text-slate-400">{n.body}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
          {activeTab === 'home' && <HomeView />}
          {activeTab === 'ledger' && <LedgerView />}
          {activeTab === 'wealth' && <WealthView />}
          {activeTab === 'insights' && <InsightsView />}
          {activeTab === 'ai' && <AiCfoView />}
          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-mist-200 bg-white/95 px-2 pt-2 backdrop-blur-xl dark:border-charcoal-800 dark:bg-charcoal-950/95 lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-center">
          {PRIMARY_NAV.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
                  active ? 'text-charcoal-900 dark:text-white' : 'text-charcoal-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}

          <div className="flex justify-center">
            <button
              onClick={() => openQuickAdd('manual')}
              aria-label="新增記帳"
              className="-mt-6 flex h-13 w-13 items-center justify-center rounded-2xl bg-charcoal-900 p-3.5 text-white shadow-home-dark transition active:scale-95 dark:bg-white dark:text-charcoal-900"
            >
              <Plus className="h-6 w-6" />
            </button>
          </div>

          {PRIMARY_NAV.slice(2, 4).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id || (item.id === 'insights' && activeTab === 'ai');
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
                  active ? 'text-charcoal-900 dark:text-white' : 'text-charcoal-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <OnboardingModal />
      <GuidedTourModal />
      <PaydayRitualModal />
      <CheckInModal />
      <GoalCompleteModal />
      <GoalCreateModal />
      <GoalDepositModal />
      <ShareProgressCardModal />
      <RecurringModal />
      <QuickAddModal />
      <ShareArkModal />
      <SettlementModal />
      <FeedbackModal open={feedbackModalOpen} onClose={() => setFeedbackModalOpen(false)} />
      <WalletLeakModal open={walletLeakModalOpen} onClose={() => setWalletLeakModalOpen(false)} />

      {/* Lightweight Top Toast (short 1.8s, never blocks bottom controls, tap to dismiss) */}
      {toast && (
        <div
          onClick={dismissToast}
          role="status"
          className="fixed left-1/2 top-16 z-50 flex max-w-[90vw] -translate-x-1/2 cursor-pointer items-center gap-2.5 rounded-full bg-charcoal-900/95 px-4 py-2 text-xs font-bold text-white shadow-home-float backdrop-blur dark:bg-white/95 dark:text-charcoal-900 animate-fade-in"
        >
          <span className="truncate">{toast.text}</span>
          {toast.undoAction && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toast.undoAction?.();
                dismissToast();
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-extrabold hover:bg-white/25 dark:bg-charcoal-900/15"
            >
              <RotateCcw className="h-3 w-3" /> 復原
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
