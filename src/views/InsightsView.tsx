import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { Award, Bot, Check, Pencil, Plus, Share2, Target, Trash2, Waves } from 'lucide-react';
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

/**
 * V15 Redesigned 3-Tab Architecture:
 * Tab 1 (DEFAULT!): 夢想存錢罐 (Front & center! Zero chart obstruction!)
 * Tab 2: 收支分析 (收支水流總覽 + 三層生活預算)
 * Tab 3: AI 理財師 (3-scenario wealth projection)
 */
export const InsightsView: React.FC = () => {
  const {
    state,
    updateGoal,
    deleteGoal,
    setCreateGoalModalOpen,
    setDepositingGoalId,
    setCompletingGoalId,
    setSharingGoalId,
    openQuickAdd,
  } = useApp();

  const [innerTab, setInnerTab] = useState<'goals' | 'charts' | 'ai'>('goals');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editGoalName, setEditGoalName] = useState('');
  const [editGoalTarget, setEditGoalTarget] = useState('');

  const { activeView, activeUserId, partners, darkMode } = state;
  const isPersonal = activeView === 'personal';
  const flowData = buildSankeyData(state);
  const flex = calculateFlexBudget(state);
  const visibleGoals = filterBySpace(state.goals, activeView, activeUserId);
  const visibleAchieved = state.achievedGoals.filter((g) =>
    isPersonal ? g.scope === 'personal' : g.scope === 'shared'
  );

  const flowChartOption: EChartsOption = useMemo(() => {
    const calmNodes = flowData.nodes.map((n, idx) => {
      const palette = ['#22252A', '#496154', '#595F69', '#8A817C', '#A86D5B', '#6B7280', '#5C7668'];
      return {
        ...n,
        itemStyle: {
          color:
            n.name === '自由結餘' || n.name === '家庭總收入'
              ? '#5C7668'
              : palette[idx % palette.length],
          borderWidth: 0,
        },
      };
    });

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#22252A',
        borderColor: '#3E434B',
        textStyle: { color: '#FAF9F6', fontSize: 12 },
        formatter: (params: unknown) => {
          const p = params as {
            dataType?: string;
            data?: { source?: string; target?: string; value?: number };
            name?: string;
            value?: number;
          };
          if (state.privacyBlur) return '••••';
          if (p.dataType === 'edge' && p.data) {
            return `${p.data.source} → ${p.data.target}<br/><strong>NT$${Number(p.data.value).toLocaleString()}</strong>`;
          }
          return `${p.name}: NT$${Number(p.value ?? 0).toLocaleString()}`;
        },
      },
      series: [
        {
          type: 'sankey',
          left: 8,
          right: 76,
          top: 10,
          bottom: 10,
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

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Crystal-clear 3-Tab Top Switcher — Dreams FIRST! */}
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-mist-200/80 p-1 dark:bg-charcoal-800 sm:inline-grid">
        {(
          [
            ['goals', '夢想存錢罐', Target],
            ['charts', '收支分析', Waves],
            ['ai', 'AI 理財師', Bot],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setInnerTab(id)}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-extrabold transition ${
              innerTab === id
                ? 'bg-charcoal-900 text-white shadow-sm dark:bg-white dark:text-charcoal-900'
                : 'text-charcoal-600 hover:text-charcoal-900 dark:text-slate-400'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1 (DEFAULT): DREAMS FRONT AND CENTER! */}
      {innerTab === 'goals' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                進行中的夢想（{visibleGoals.length}）
              </h2>
              <InfoTip
                title="夢想存錢罐"
                text="隨時可點「新增夢想」建立目標，點「存錢進去」可輸入任意金額，也能隨時修改目標金額或分享雜誌風進度卡。"
              />
            </div>
            <button
              onClick={() => setCreateGoalModalOpen(true)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-charcoal-900 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-charcoal-800 active:scale-95 dark:bg-white dark:text-charcoal-900"
            >
              <Plus className="h-3.5 w-3.5" /> 新增夢想
            </button>
          </div>

          {visibleGoals.length === 0 ? (
            <div className="home-card overflow-hidden rounded-[28px]">
              <div className="flex flex-col items-center bg-[#F6F5F1] px-6 py-10 text-center dark:bg-charcoal-800/50">
                <img
                  src="./lineart-savings.jpg"
                  alt="建立第一個夢想"
                  className="h-32 w-44 object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl"
                />
                <div className="mt-3 text-sm font-extrabold text-charcoal-900 dark:text-white">
                  還沒有任何夢想目標
                </div>
                <p className="mt-1 text-xs text-charcoal-500">
                  建立一個想達成的目標，每天省下的小錢都能存進去。
                </p>
                <button
                  onClick={() => setCreateGoalModalOpen(true)}
                  className="mt-4 inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-4 py-2.5 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                >
                  <Plus className="h-3.5 w-3.5" /> 建立第一個夢想
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleGoals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                const isComplete = goal.currentAmount >= goal.targetAmount;
                const cover = goal.coverImage || './lineart-savings.jpg';
                const mePct =
                  goal.currentAmount > 0
                    ? Math.round((goal.meContributed / goal.currentAmount) * 100)
                    : 50;

                return (
                  <div key={goal.id} className="home-card overflow-hidden rounded-[26px]">
                    <div className="grid grid-cols-12 items-center bg-[#F6F5F1] px-4 py-4 dark:bg-charcoal-800/70">
                      <div className="col-span-7 min-w-0 space-y-1 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl font-extrabold leading-none tabular-nums text-[#22252A] dark:text-white">
                            {pct}%
                          </span>
                          <span className="text-[11px] font-bold text-sage-600 dark:text-emerald-400">
                            {getGoalEtaLabel(goal)}
                          </span>
                        </div>
                        <div className="truncate pt-1 text-sm font-extrabold text-[#22252A] dark:text-white">
                          {goal.name}
                        </div>
                        <div className="text-xs font-bold text-sage-600 tabular-nums dark:text-emerald-400">
                          <MoneyText amountTWD={goal.currentAmount} />
                          <span className="ml-1 font-medium text-charcoal-500">
                            / <MoneyText amountTWD={goal.targetAmount} compact />
                          </span>
                        </div>
                        {goal.scope === 'shared' && !state.household.isSoloMode && (
                          <div className="text-[10px] text-charcoal-500">
                            {partners.me.name} {mePct}% · {partners.partner.name} {100 - mePct}%
                          </div>
                        )}
                      </div>
                      <div className="col-span-5 flex items-center justify-center">
                        <img
                          src={cover}
                          alt={goal.name}
                          className="h-28 w-full scale-110 object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-xl dark:scale-100"
                        />
                      </div>
                    </div>

                    <div className="h-1.5 w-full bg-mist-200/80 dark:bg-charcoal-700">
                      <div className="h-full bg-sage-600 transition-all duration-700" style={{ width: `${pct}%` }} />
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
                        className="flex flex-wrap gap-1.5 border-b border-mist-200 bg-mist-50 p-3 dark:border-charcoal-700 dark:bg-charcoal-800"
                      >
                        <input
                          value={editGoalName}
                          onChange={(e) => setEditGoalName(e.target.value)}
                          placeholder="夢想名稱"
                          className="min-w-[120px] flex-1 rounded-lg border border-mist-200 bg-white px-2.5 py-1.5 text-xs font-bold text-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                        />
                        <input
                          type="number"
                          value={editGoalTarget}
                          onChange={(e) => setEditGoalTarget(e.target.value)}
                          placeholder="目標金額"
                          className="w-24 rounded-lg border border-mist-200 bg-white px-2.5 py-1.5 text-xs font-extrabold tabular-nums text-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-0.5 rounded-lg bg-charcoal-900 px-3 py-1.5 text-[11px] font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                        >
                          <Check className="h-3 w-3" /> 儲存
                        </button>
                      </form>
                    )}

                    <div className="flex items-center justify-between gap-2 px-4 py-3">
                      {isComplete ? (
                        <button
                          onClick={() => setCompletingGoalId(goal.id)}
                          className="rounded-xl bg-sage-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-sage-500"
                        >
                          達標！下一步
                        </button>
                      ) : (
                        <button
                          onClick={() => setDepositingGoalId(goal.id)}
                          className="rounded-xl border border-mist-200 bg-mist-50 px-3 py-1.5 text-xs font-extrabold text-charcoal-900 hover:bg-charcoal-900 hover:text-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                        >
                          存錢進去
                        </button>
                      )}

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSharingGoalId(goal.id)}
                          title="分享進度卡"
                          className="rounded-lg p-1.5 text-charcoal-500 hover:bg-mist-100 hover:text-charcoal-900 dark:hover:bg-charcoal-800"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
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
                          className="rounded-lg p-1.5 text-charcoal-500 hover:bg-mist-100 hover:text-charcoal-900 dark:hover:bg-charcoal-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteGoal(goal.id)}
                          title="刪除夢想"
                          className="rounded-lg p-1.5 text-charcoal-500 hover:bg-mist-100 hover:text-clay-500 dark:hover:bg-charcoal-800"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Achieved Memory Wall right underneath */}
          {visibleAchieved.length > 0 && (
            <div className="home-card rounded-[26px] p-5">
              <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
                <Award className="h-4 w-4 text-sage-600" /> 已實現的夢想回憶牆 ({visibleAchieved.length})
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {visibleAchieved.map((ag) => (
                  <div
                    key={ag.id}
                    className="flex items-center gap-3 rounded-2xl bg-mist-50 p-3 dark:bg-charcoal-800/60"
                  >
                    <img
                      src={ag.coverImage}
                      alt={ag.name}
                      className="h-12 w-14 shrink-0 rounded-xl bg-[#F6F5F1] object-contain p-1 mix-blend-multiply dark:mix-blend-normal"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-extrabold text-charcoal-900 dark:text-white">
                          {ag.name}
                        </span>
                        <MoneyText
                          amountTWD={ag.amount}
                          className="shrink-0 text-xs font-bold text-sage-600 dark:text-emerald-400"
                        />
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-charcoal-500">{ag.memoryNote}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : innerTab === 'charts' ? (
        /* TAB 2: CASH FLOW SANKEY + 3-TIER BUDGET */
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

            <div className="mt-4">
              {flowData.links.length === 0 ? (
                <div className="overflow-hidden rounded-2xl bg-[#F6F5F1] px-6 py-8 text-center dark:bg-charcoal-800/40">
                  <img
                    src="./lineart-notebook.jpg"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = './lineart-savings.jpg';
                    }}
                    alt="尚無收支水流資料"
                    className="mx-auto h-28 w-44 object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-xl"
                  />
                  <div className="mt-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                    尚無收支水流資料
                  </div>
                  <p className="mt-1 text-xs text-charcoal-500">
                    記下第一筆薪水或支出後，這裡會自動畫出你的金錢流向圖。
                  </p>
                  <button
                    onClick={() => openQuickAdd('manual')}
                    className="mt-3 inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-4 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                  >
                    <Plus className="h-3.5 w-3.5" /> 記下第一筆收支
                  </button>
                </div>
              ) : (
                <EChartBox option={flowChartOption} height={270} />
              )}
            </div>
          </div>

          <div className="home-card rounded-[28px] p-5">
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
        </div>
      ) : (
        /* TAB 3: AI CFO */
        <AiCfoView />
      )}
    </div>
  );
};
