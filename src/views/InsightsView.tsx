import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { Bot, Check, Pencil, Plus, Target, Trash2, Waves } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildSankeyData,
  calculateFlexBudget,
  filterBySpace,
  getGoalEtaLabel,
} from '../utils/financeEngine';
import { EChartBox } from '../components/EChartBox';
import { InfoTip } from '../components/InfoTip';
import { MoneyText } from '../components/MoneyText';
import { AiCfoView } from './AiCfoView';

const LINEART_COVERS = [
  { id: 'savings', label: '通用存錢', src: './lineart-savings.jpg' },
  { id: 'travel', label: '旅行探索', src: './lineart-travel.jpg' },
  { id: 'home', label: '理想小家', src: './lineart-home.jpg' },
  { id: 'duo', label: '共同目標', src: './lineart-duo.jpg' },
];

function inferGoalCover(name: string): string {
  if (/旅|出國|機票|日本|東京|歐洲|度假/.test(name)) return './lineart-travel.jpg';
  if (/家|房|租|裝潢|家具/.test(name)) return './lineart-home.jpg';
  if (/結婚|雙人|我們|伴侶/.test(name)) return './lineart-duo.jpg';
  return './lineart-savings.jpg';
}

export const InsightsView: React.FC = () => {
  const {
    state,
    addGoal,
    updateGoal,
    deleteGoal,
    setDepositingGoalId,
    setCompletingGoalId,
    openQuickAdd,
  } = useApp();
  const [innerTab, setInnerTab] = useState<'flow' | 'ai'>('flow');
  const [showNewGoal, setShowNewGoal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalCover, setGoalCover] = useState('./lineart-savings.jpg');
  const [coverManuallyPicked, setCoverManuallyPicked] = useState(false);
  const [goalTarget, setGoalTarget] = useState(100000);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editGoalName, setEditGoalName] = useState('');
  const [editGoalTarget, setEditGoalTarget] = useState('');

  const { activeView, activeUserId, partners, darkMode } = state;
  const flowData = buildSankeyData(state);
  const flex = calculateFlexBudget(state);
  const visibleGoals = filterBySpace(state.goals, activeView, activeUserId);

  // Renamed cleanly to "金錢流向 · 收支水流" (zero technical jargon!)
  const flowChartOption: EChartsOption = useMemo(() => {
    const calmNodes = flowData.nodes.map((n, idx) => {
      const palette = ['#22252A', '#496154', '#595F69', '#8A817C', '#A86D5B', '#6B7280', '#5C7668'];
      return {
        ...n,
        itemStyle: {
          color:
            n.name === '投資與儲蓄結餘'
              ? '#5C7668'
              : n.name === '總現金流入'
              ? darkMode
                ? '#E7E6E0'
                : '#22252A'
              : palette[idx % palette.length],
        },
      };
    });

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#22252A',
        borderColor: '#3E434B',
        textStyle: { color: '#FAF9F6', fontSize: 12 },
        valueFormatter: (v) =>
          state.privacyBlur ? '••••••' : `NT$${Number(v).toLocaleString('zh-TW')}`,
      },
      series: [
        {
          type: 'sankey',
          left: 8,
          right: 98,
          top: 12,
          bottom: 12,
          emphasis: { focus: 'adjacency' },
          nodeGap: 14,
          nodeWidth: 14,
          lineStyle: {
            color: 'gradient',
            curveness: 0.5,
            opacity: darkMode ? 0.42 : 0.28,
          },
          label: {
            color: darkMode ? '#E5E7EB' : '#2E3238',
            fontSize: 11,
            fontWeight: 600,
          },
          data: calmNodes,
          links: flowData.links,
        },
      ],
    };
  }, [flowData, darkMode, state.privacyBlur]);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName.trim() || goalTarget <= 0) return;
    addGoal({
      ownerId: activeUserId,
      scope: activeView === 'personal' ? 'personal' : 'shared',
      name: goalName.trim(),
      emoji: '◎',
      coverImage: goalCover,
      targetAmount: goalTarget,
      currentAmount: 0,
      meContributed: 0,
      partnerContributed: 0,
      targetDate: '2027-12',
      monthlyTarget: Math.round(goalTarget / 12),
      accentColor: '#5C7668',
    });
    setGoalName('');
    setCoverManuallyPicked(false);
    setGoalCover('./lineart-savings.jpg');
    setShowNewGoal(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex rounded-2xl bg-mist-200/70 p-1 dark:bg-charcoal-800 sm:inline-flex">
        <button
          onClick={() => setInnerTab('flow')}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition sm:flex-none ${
            innerTab === 'flow'
              ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
              : 'text-charcoal-600 dark:text-slate-400'
          }`}
        >
          <Waves className="h-3.5 w-3.5" /> 金錢流向 & 夢想
        </button>
        <button
          onClick={() => setInnerTab('ai')}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition sm:flex-none ${
            innerTab === 'ai'
              ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
              : 'text-charcoal-600 dark:text-slate-400'
          }`}
        >
          <Bot className="h-3.5 w-3.5" /> AI 溫柔理財師
        </button>
      </div>

      {innerTab === 'ai' ? (
        <AiCfoView />
      ) : (
        <div className="space-y-5">
          <div className="home-card rounded-[28px] p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold text-charcoal-500">本月錢去哪了</div>
                <h3 className="mt-0.5 text-base font-extrabold text-charcoal-900 dark:text-white">
                  收支水流總覽
                </h3>
              </div>
              <div className="rounded-2xl bg-sage-100 px-3.5 py-1.5 text-right dark:bg-emerald-500/15">
                <div className="text-[10px] font-semibold text-sage-600 dark:text-emerald-300">
                  本月儲蓄率
                </div>
                <div className="text-xl font-extrabold text-sage-600 tabular-nums dark:text-emerald-400">
                  {flowData.savingsRate}%
                </div>
              </div>
            </div>
            <div className="mt-3">
              {flowData.links.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-mist-300 bg-mist-50/70 py-8 text-center dark:border-charcoal-700 dark:bg-charcoal-800/40">
                  <img
                    src="./lineart-duo.jpg"
                    alt="尚無收支水流資料"
                    className="mx-auto mb-2.5 h-24 w-32 rounded-xl object-contain"
                  />
                  <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                    尚無收支水流資料
                  </div>
                  <p className="mt-1 text-xs text-charcoal-500">
                    記下第一筆薪水或支出後，這裡會自動畫出你的金錢流向圖！
                  </p>
                  <button
                    onClick={() => openQuickAdd('manual')}
                    className="mt-3 inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                  >
                    <Plus className="h-3.5 w-3.5" /> 新增第一筆收支
                  </button>
                </div>
              ) : (
                <EChartBox option={flowChartOption} height={270} />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="home-card rounded-[28px] p-5 lg:col-span-5">
              <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                三層生活預算
              </h3>
              <div className="mt-4 space-y-4">
                {[
                  { label: '固定帳單', spent: flex.fixedSpent, budget: flex.fixedBudget, color: 'bg-charcoal-900 dark:bg-white' },
                  { label: '年度預留', spent: flex.sinkingSpent, budget: flex.sinkingBudget, color: 'bg-sage-500' },
                  { label: '自由花費', spent: flex.flexibleSpent, budget: flex.flexibleBudget, color: 'bg-charcoal-600 dark:bg-slate-400' },
                ].map((row) => {
                  const pct = row.budget > 0 ? Math.min(100, Math.round((row.spent / row.budget) * 100)) : 0;
                  return (
                    <div key={row.label}>
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-charcoal-800 dark:text-slate-200">{row.label}</span>
                        <span className="text-charcoal-500">
                          <MoneyText amountTWD={row.spent} /> / <MoneyText amountTWD={row.budget} />
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-mist-200 dark:bg-charcoal-700">
                        <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="home-card rounded-[28px] p-5 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
                  <Target className="h-4 w-4 text-sage-600" /> 夢想存錢罐
                  <InfoTip
                    title="夢想存錢罐"
                    text="點右上角「+ 新增夢想」可以建立新目標；點卡片上的「存錢進去」可以輸入任意金額（例如 800 元），存滿 100% 就能慶祝達標！"
                  />
                </h3>
                <button
                  onClick={() => setShowNewGoal((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl border border-mist-300 bg-mist-50 px-3 py-1 text-xs font-bold text-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                >
                  <Plus className="h-3 w-3" /> {showNewGoal ? '收起' : '新增夢想'}
                </button>
              </div>

              {showNewGoal && (
                <form
                  onSubmit={handleCreateGoal}
                  className="mt-3 space-y-3 rounded-2xl border border-mist-200 bg-mist-50/90 p-3.5 dark:border-charcoal-700 dark:bg-charcoal-800/80"
                >
                  <div className="text-[11px] font-extrabold text-charcoal-700 dark:text-slate-200">
                    建立新的夢想存錢罐
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={goalName}
                      onChange={(e) => {
                        const v = e.target.value;
                        setGoalName(v);
                        if (!coverManuallyPicked) setGoalCover(inferGoalCover(v));
                      }}
                      placeholder="夢想名稱（如：換新筆電、出國旅行）"
                      className="min-w-[160px] flex-1 rounded-xl border border-mist-200 bg-white px-3 py-1.5 text-xs font-bold dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-white"
                    />
                    <input
                      type="number"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(Number(e.target.value))}
                      placeholder="目標總金額"
                      className="w-28 rounded-xl border border-mist-200 bg-white px-3 py-1.5 text-xs font-extrabold tabular-nums dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="whitespace-nowrap rounded-xl bg-charcoal-900 px-4 py-1.5 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                    >
                      建立夢想
                    </button>
                  </div>

                  {/* 4-Style Unified Line-Art Cover Picker */}
                  <div>
                    <div className="mb-1.5 text-[10px] font-bold text-charcoal-500">
                      挑選搭配的極簡線條插畫（系統也會依名稱自動配對）：
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {LINEART_COVERS.map((c) => {
                        const active = goalCover === c.src;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setGoalCover(c.src);
                              setCoverManuallyPicked(true);
                            }}
                            className={`overflow-hidden rounded-xl border bg-[#F3F1EC] p-1 text-center transition ${
                              active
                                ? 'border-charcoal-900 ring-2 ring-charcoal-900/20 dark:border-white'
                                : 'border-mist-200 opacity-75 hover:opacity-100 dark:border-charcoal-700'
                            }`}
                          >
                            <img src={c.src} alt={c.label} className="mx-auto h-10 w-full object-contain" />
                            <div className="mt-0.5 text-[10px] font-bold text-[#22252A]">{c.label}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </form>
              )}

              <div className="mt-4 space-y-3">
                {visibleGoals.map((goal) => {
                  const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                  const isComplete = goal.currentAmount >= goal.targetAmount;
                  const mePct =
                    goal.currentAmount > 0
                      ? Math.round((goal.meContributed / goal.currentAmount) * 100)
                      : 50;
                  return (
                    <div
                      key={goal.id}
                      className="rounded-2xl border border-mist-200 bg-mist-50/70 p-3.5 dark:border-charcoal-700 dark:bg-charcoal-800/60"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-charcoal-900 dark:text-white">
                          {goal.emoji} {goal.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sage-600 tabular-nums dark:text-emerald-400">
                            {pct}% · {getGoalEtaLabel(goal)}
                          </span>
                          <button
                            onClick={() => {
                              if (editingGoalId === goal.id) {
                                setEditingGoalId(null);
                              } else {
                                setEditingGoalId(goal.id);
                                setEditGoalName(goal.name);
                                setEditGoalTarget(String(goal.targetAmount));
                              }
                            }}
                            title="修改夢想名稱或目標金額"
                            className="rounded-lg p-1 text-charcoal-400 hover:bg-white hover:text-charcoal-900 dark:hover:bg-charcoal-900"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => deleteGoal(goal.id)}
                            title="刪除夢想"
                            className="rounded-lg p-1 text-charcoal-400 hover:bg-white hover:text-clay-500 dark:hover:bg-charcoal-900"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {editingGoalId === goal.id && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const targetNum = Number(editGoalTarget) || 0;
                            if (!editGoalName.trim() || targetNum <= 0) return;
                            updateGoal(goal.id, {
                              name: editGoalName.trim(),
                              targetAmount: targetNum,
                            });
                            setEditingGoalId(null);
                          }}
                          className="mt-2 flex flex-wrap gap-1.5 rounded-xl bg-white p-2 dark:bg-charcoal-900"
                        >
                          <input
                            value={editGoalName}
                            onChange={(e) => setEditGoalName(e.target.value)}
                            placeholder="夢想名稱"
                            className="min-w-[120px] flex-1 rounded-lg border border-mist-200 px-2 py-1 text-xs font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                          />
                          <input
                            type="number"
                            value={editGoalTarget}
                            onChange={(e) => setEditGoalTarget(e.target.value)}
                            placeholder="目標金額"
                            className="w-24 rounded-lg border border-mist-200 px-2 py-1 text-xs font-extrabold tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-0.5 rounded-lg bg-charcoal-900 px-2.5 py-1 text-[11px] font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                          >
                            <Check className="h-3 w-3" /> 儲存
                          </button>
                        </form>
                      )}
                      <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-mist-200 dark:bg-charcoal-700">
                        <div className="bg-charcoal-900 dark:bg-white" style={{ width: `${(pct * mePct) / 100}%` }} />
                        <div className="bg-sage-500" style={{ width: `${(pct * (100 - mePct)) / 100}%` }} />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-charcoal-500">
                        <span>
                          <MoneyText amountTWD={goal.currentAmount} className="font-bold text-charcoal-900 dark:text-white" /> /{' '}
                          <MoneyText amountTWD={goal.targetAmount} compact />
                          {goal.scope === 'shared' && ` · ${partners.me.name} ${mePct}%`}
                        </span>
                        {isComplete ? (
                          <button
                            onClick={() => setCompletingGoalId(goal.id)}
                            className="rounded-lg bg-sage-600 px-2.5 py-1 font-extrabold text-white hover:bg-sage-500"
                          >
                            🎉 達標！下一步
                          </button>
                        ) : (
                          <button
                            onClick={() => setDepositingGoalId(goal.id)}
                            className="rounded-lg border border-mist-300 bg-white px-2.5 py-1 font-bold text-charcoal-800 hover:bg-charcoal-900 hover:text-white dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-slate-200"
                          >
                            存錢進去
                          </button>
                        )}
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
