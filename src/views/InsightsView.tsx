import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { Bot, PieChart, Plus, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildSankeyData,
  calculateFlexBudget,
  filterBySpace,
  getGoalEtaLabel,
} from '../utils/financeEngine';
import { EChartBox } from '../components/EChartBox';
import { MoneyText } from '../components/MoneyText';
import { AiCfoView } from './AiCfoView';

export const InsightsView: React.FC = () => {
  const { state, addGoal, contributeGoal } = useApp();
  const [innerTab, setInnerTab] = useState<'analytics' | 'ai'>('analytics');
  const [showNewGoal, setShowNewGoal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalEmoji, setGoalEmoji] = useState('🏖️');
  const [goalTarget, setGoalTarget] = useState(100000);

  const { activeView, activeUserId, partners, darkMode } = state;
  const sankey = buildSankeyData(state);
  const flex = calculateFlexBudget(state);
  const visibleGoals = filterBySpace(state.goals, activeView, activeUserId);

  const sankeyOption: EChartsOption = useMemo(() => {
    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#0B101D',
        borderColor: 'rgba(235, 185, 73, 0.35)',
        textStyle: { color: '#f8fafc', fontSize: 12 },
        valueFormatter: (v) =>
          state.privacyBlur ? '••••••' : `NT$${Number(v).toLocaleString('zh-TW')}`,
      },
      series: [
        {
          type: 'sankey',
          left: 8,
          right: 96,
          top: 12,
          bottom: 12,
          emphasis: { focus: 'adjacency' },
          nodeGap: 14,
          nodeWidth: 14,
          lineStyle: {
            color: 'gradient',
            curveness: 0.5,
            opacity: darkMode ? 0.45 : 0.32,
          },
          label: {
            color: darkMode ? '#e2e8f0' : '#334155',
            fontSize: 11,
            fontWeight: 600,
          },
          data: sankey.nodes,
          links: sankey.links,
        },
      ],
    };
  }, [sankey, darkMode, state.privacyBlur]);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName.trim() || goalTarget <= 0) return;
    addGoal({
      ownerId: activeUserId,
      scope: activeView === 'personal' ? 'personal' : 'shared',
      name: goalName.trim(),
      emoji: goalEmoji,
      targetAmount: goalTarget,
      currentAmount: 0,
      meContributed: 0,
      partnerContributed: 0,
      targetDate: '2027-12',
      monthlyTarget: Math.round(goalTarget / 12),
      accentColor: '#EBB949',
    });
    setGoalName('');
    setShowNewGoal(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Clean 2-tab pill: Analytics vs AI CFO */}
      <div className="flex rounded-2xl bg-slate-100 p-1 dark:bg-white/[0.06] sm:inline-flex">
        <button
          onClick={() => setInnerTab('analytics')}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition sm:flex-none ${
            innerTab === 'analytics'
              ? 'ark-gold-btn'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <PieChart className="h-3.5 w-3.5" /> 桑基現金流 & 目標
        </button>
        <button
          onClick={() => setInnerTab('ai')}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition sm:flex-none ${
            innerTab === 'ai'
              ? 'ark-gold-btn'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Bot className="h-3.5 w-3.5" /> AI 溫柔財務長
        </button>
      </div>

      {innerTab === 'ai' ? (
        <AiCfoView />
      ) : (
        <div className="space-y-5">
          {/* Sankey Cash Flow Card */}
          <div className="ark-glass rounded-[28px] p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold text-amber-600 dark:text-gold-300">
                  現金流向全景
                </div>
                <h3 className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
                  本月桑基圖
                </h3>
              </div>
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-right">
                <div className="text-[10px] font-semibold text-emerald-400">儲蓄率</div>
                <div className="text-xl font-extrabold text-emerald-400 tabular-nums">
                  {sankey.savingsRate}%
                </div>
              </div>
            </div>
            <div className="mt-3">
              <EChartBox option={sankeyOption} height={270} />
            </div>
          </div>

          {/* 3-Layer Flex Budget + Dream Goals */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="ark-glass rounded-[28px] p-5 lg:col-span-5">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                🧱 三層彈性預算
              </h3>
              <div className="mt-4 space-y-4">
                {[
                  { label: '固定帳單', spent: flex.fixedSpent, budget: flex.fixedBudget, color: 'bg-indigo-400' },
                  { label: '年度預留', spent: flex.sinkingSpent, budget: flex.sinkingBudget, color: 'bg-emerald-400' },
                  { label: '自由花費', spent: flex.flexibleSpent, budget: flex.flexibleBudget, color: 'bg-gold-400' },
                ].map((row) => {
                  const pct = row.budget > 0 ? Math.min(100, Math.round((row.spent / row.budget) * 100)) : 0;
                  return (
                    <div key={row.label}>
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-200">{row.label}</span>
                        <span className="text-slate-400">
                          <MoneyText amountTWD={row.spent} /> / <MoneyText amountTWD={row.budget} />
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ark-glass rounded-[28px] p-5 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                  <Target className="h-4 w-4 text-gold-400" /> 夢想存錢罐
                </h3>
                <button
                  onClick={() => setShowNewGoal((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-xs font-bold text-amber-700 dark:text-gold-300"
                >
                  <Plus className="h-3 w-3" /> 新增
                </button>
              </div>

              {showNewGoal && (
                <form onSubmit={handleCreateGoal} className="mt-3 flex flex-wrap gap-2">
                  <input
                    value={goalEmoji}
                    onChange={(e) => setGoalEmoji(e.target.value)}
                    className="w-12 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-center dark:border-white/10 dark:bg-white/5"
                  />
                  <input
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    placeholder="夢想名稱"
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                  <input
                    type="number"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(Number(e.target.value))}
                    className="w-28 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs tabular-nums dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                  <button type="submit" className="ark-gold-btn rounded-xl px-4 py-1.5 text-xs font-extrabold">
                    建立
                  </button>
                </form>
              )}

              <div className="mt-4 space-y-3">
                {visibleGoals.map((goal) => {
                  const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                  const mePct =
                    goal.currentAmount > 0
                      ? Math.round((goal.meContributed / goal.currentAmount) * 100)
                      : 50;
                  return (
                    <div
                      key={goal.id}
                      className="rounded-2xl border border-slate-200/60 bg-slate-50/60 p-3.5 dark:border-white/[0.06] dark:bg-white/[0.03]"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {goal.emoji} {goal.name}
                        </span>
                        <span className="font-bold text-amber-600 dark:text-gold-300 tabular-nums">
                          {pct}% · {getGoalEtaLabel(goal)}
                        </span>
                      </div>
                      <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div className="bg-indigo-400" style={{ width: `${(pct * mePct) / 100}%` }} />
                        <div className="bg-gold-400" style={{ width: `${(pct * (100 - mePct)) / 100}%` }} />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          <MoneyText amountTWD={goal.currentAmount} className="font-bold text-slate-800 dark:text-white" /> /{' '}
                          <MoneyText amountTWD={goal.targetAmount} compact />
                          {goal.scope === 'shared' && ` · ${partners.me.name} ${mePct}%`}
                        </span>
                        <button
                          onClick={() => contributeGoal(goal.id, 5000)}
                          className="rounded-lg bg-gold-400/15 px-2.5 py-0.5 font-bold text-amber-700 hover:bg-gold-400/25 dark:text-gold-300"
                        >
                          +$5,000
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
