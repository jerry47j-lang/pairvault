import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Eye,
  EyeOff,
  Globe,
  Home,
  Lock,
  Moon,
  PieChart,
  Plus,
  RotateCcw,
  Settings,
  Share2,
  Sun,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { NavTab, SpaceView } from './types/finance';
import { OnboardingModal } from './components/OnboardingModal';
import { QuickAddModal } from './components/QuickAddModal';
import { ShareArkModal } from './components/ShareArkModal';
import { SettlementModal } from './components/SettlementModal';
import { HomeView } from './views/HomeView';
import { LedgerView } from './views/LedgerView';
import { WealthView } from './views/WealthView';
import { InsightsView } from './views/InsightsView';
import { AiCfoView } from './views/AiCfoView';
import { SettingsView } from './views/SettingsView';

// Streamlined 4 primary tabs — zero clutter!
const PRIMARY_NAV: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: '方舟總覽', icon: Home },
  { id: 'ledger', label: '雙境帳本', icon: BookOpen },
  { id: 'wealth', label: '資產配息', icon: TrendingUp },
  { id: 'insights', label: '洞察＆AI', icon: PieChart },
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
    markAllNotificationsRead,
    toast,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const spaceTabs: {
    id: SpaceView;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    activeCls: string;
  }[] = [
    {
      id: 'personal',
      label: '私密',
      shortLabel: '私密',
      icon: Lock,
      activeCls: 'bg-indigo-600 text-white shadow-ark-indigo',
    },
    {
      id: 'shared',
      label: '共享',
      shortLabel: '共享',
      icon: Users,
      activeCls: 'ark-gold-btn',
    },
    {
      id: 'combined',
      label: '全景',
      shortLabel: '全景',
      icon: Globe,
      activeCls: 'bg-emerald-600 text-white shadow-ark-emerald',
    },
  ];

  const fabClass =
    state.activeView === 'personal'
      ? 'bg-indigo-600 text-white shadow-ark-indigo'
      : state.activeView === 'shared'
      ? 'ark-gold-btn'
      : 'bg-emerald-600 text-white shadow-ark-emerald';

  return (
    <div className="min-h-screen transition-colors duration-300">
      {/* Desktop Frosted Obsidian Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-slate-200/70 bg-white/80 backdrop-blur-2xl dark:border-white/[0.06] dark:bg-obsidian-900/85 lg:flex">
        <div className="flex items-center gap-3 px-5 py-5">
          <img
            src="./icon.jpg"
            alt="PairVault"
            className="h-10 w-10 rounded-xl object-cover ring-1 ring-gold-400/40"
          />
          <div>
            <div className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              Pair<span className="ark-gold-text">Vault</span>
            </div>
            <div className="text-[10px] font-bold tracking-widest text-amber-600 dark:text-gold-300">
              質感理財 · 雙境方舟
            </div>
          </div>
        </div>

        <div className="px-4 pb-3">
          <button
            onClick={() => openQuickAdd('manual')}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-extrabold transition active:scale-[0.98] ${fabClass}`}
          >
            <Plus className="h-4 w-4" /> 2 秒記帳
            <kbd className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px]">N</kbd>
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
                    ? 'bg-slate-900 text-white dark:bg-white/[0.09] dark:text-gold-300'
                    : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Compact Persona Switcher + Share */}
        <div className="border-t border-slate-200/60 p-4 dark:border-white/[0.06]">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/[0.05]">
            {(['me', 'partner'] as const).map((pid) => {
              const p = state.partners[pid];
              const active = state.activeUserId === pid;
              return (
                <button
                  key={pid}
                  onClick={() => setActiveUserId(pid)}
                  className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-obsidian-800 dark:text-gold-300'
                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                  }`}
                >
                  <span>{p.avatar}</span>
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setShareModalOpen(true)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-gold-400/30 bg-gold-400/10 py-2 text-xs font-bold text-amber-700 hover:bg-gold-400/20 dark:text-gold-300"
          >
            <Share2 className="h-3.5 w-3.5" /> 分享 · 下載方舟
          </button>
        </div>
      </aside>

      {/* Main Layout */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        <header className="sticky top-0 z-20 border-b border-slate-200/60 bg-white/80 backdrop-blur-2xl dark:border-white/[0.07] dark:bg-[#070B14]/85">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
            {/* Spatial 3-View Capsule */}
            <div className="flex items-center gap-1 rounded-2xl bg-slate-100/90 p-1 dark:bg-white/[0.06]">
              {spaceTabs.map((t) => {
                const Icon = t.icon;
                const active = state.activeView === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveView(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all duration-200 sm:px-4 ${
                      active
                        ? t.activeCls
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Minimal Utility Icons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveUserId(state.activeUserId === 'me' ? 'partner' : 'me')}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200/70 bg-white/80 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-white lg:hidden"
              >
                <span>{state.partners[state.activeUserId].avatar}</span>
                <span>{state.partners[state.activeUserId].name}</span>
              </button>

              <button
                onClick={togglePrivacyBlur}
                title="防偷窺（快捷鍵 H）"
                className={`rounded-xl p-2 transition ${
                  state.privacyBlur
                    ? 'bg-gold-400/20 text-gold-300'
                    : 'text-slate-400 hover:bg-black/5 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                {state.privacyBlur ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>

              <button
                onClick={toggleDarkMode}
                title="切換深淺色"
                className="rounded-xl p-2 text-slate-400 hover:bg-black/5 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {state.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                onClick={() => setActiveTab(activeTab === 'settings' ? 'home' : 'settings')}
                title="隱私與設定"
                className={`rounded-xl p-2 transition ${
                  activeTab === 'settings'
                    ? 'bg-gold-400/20 text-amber-600 dark:text-gold-300'
                    : 'text-slate-400 hover:bg-black/5 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white'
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
                  className="relative rounded-xl p-2 text-slate-400 hover:bg-black/5 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold-400" />
                  )}
                </button>

                {notifOpen && (
                  <div className="ark-black-card absolute right-0 mt-2 w-72 rounded-2xl p-3 animate-pop">
                    <div className="mb-2 flex items-center justify-between px-1 text-xs font-bold text-white">
                      <span>伴侶動態</span>
                      <button onClick={() => setNotifOpen(false)} className="text-[11px] text-slate-400">
                        關閉
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {state.notifications.map((n) => (
                        <div key={n.id} className="rounded-xl bg-white/[0.05] p-2.5 text-xs">
                          <div className="font-bold text-white">{n.title}</div>
                          <div className="mt-0.5 text-[11px] text-slate-400">{n.body}</div>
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

      {/* Ultra-Clean Mobile Bottom Navigation (4 Tabs + Floating Gold +) */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/70 bg-white/90 px-2 pt-2 backdrop-blur-2xl dark:border-white/[0.07] dark:bg-[#070B14]/95 lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-center">
          {PRIMARY_NAV.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
                  active ? 'text-amber-600 dark:text-gold-300' : 'text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label.slice(2)}</span>
              </button>
            );
          })}

          <div className="flex justify-center">
            <button
              onClick={() => openQuickAdd('manual')}
              aria-label="新增記帳"
              className={`-mt-6 flex h-13 w-13 items-center justify-center rounded-2xl p-3.5 transition active:scale-95 ${fabClass}`}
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
                  active ? 'text-amber-600 dark:text-gold-300' : 'text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label.slice(0, 2)}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <OnboardingModal />
      <QuickAddModal />
      <ShareArkModal />
      <SettlementModal />

      {/* Undo Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-gold-400/30 bg-obsidian-900 px-4 py-3 text-xs font-bold text-white shadow-2xl lg:bottom-6 animate-slide-up">
          <span>{toast.text}</span>
          {toast.undoAction && (
            <button
              onClick={toast.undoAction}
              className="ark-gold-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold"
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
