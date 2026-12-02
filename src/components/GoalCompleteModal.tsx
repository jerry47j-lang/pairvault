import React, { useState } from 'react';
import { Award, Sparkles, TrendingUp, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MoneyText } from './MoneyText';

/**
 * Complete 100% Dream Goal Lifecycle:
 * 1) Realize it -> Moves into "夢想回憶牆" with date & memory note
 * 2) Convert to Asset -> Turns into a formal Asset Account to keep compounding!
 */
export const GoalCompleteModal: React.FC = () => {
  const { state, completingGoalId, setCompletingGoalId, completeGoal } = useApp();
  const [note, setNote] = useState('');

  if (!completingGoalId) return null;
  const goal = state.goals.find((g) => g.id === completingGoalId);
  if (!goal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/60 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setCompletingGoalId(null)}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[32px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-44 w-full overflow-hidden">
          <img
            src={goal.coverImage?.replace(/\.jpg$/, '.png') || './lineart-savings.png'}
            alt={goal.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-charcoal-950/25 to-transparent" />
          <button
            onClick={() => setCompletingGoalId(null)}
            className="absolute right-4 top-4 rounded-full bg-white/85 p-1.5 text-charcoal-900"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <span className="inline-flex items-center gap-1 rounded-full bg-sage-600 px-3 py-0.5 text-[11px] font-extrabold">
              <Sparkles className="h-3 w-3" /> 100% 達標慶祝！
            </span>
            <h3 className="mt-1.5 text-xl font-extrabold">{goal.name}</h3>
            <div className="text-sm font-bold text-mist-200">
              已達成 <MoneyText amountTWD={goal.currentAmount} />
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div>
            <label className="block text-xs font-bold text-charcoal-700 dark:text-slate-300">
              留一句達標心得（將收藏在「夢想回憶牆」）
            </label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="例如：發薪先存真的超無痛，終於可以出發囉！"
              className="mt-1.5 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-xs text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            />
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => {
                completeGoal(goal.id, 'realized', note);
                setNote('');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal-900 py-3.5 text-xs font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
            >
              <Award className="h-4 w-4" /> 實現它！收入「夢想回憶牆」
            </button>

            <button
              onClick={() => {
                completeGoal(goal.id, 'converted_to_asset', note);
                setNote('');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-mist-300 bg-mist-50 py-3 text-xs font-extrabold text-charcoal-800 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
            >
              <TrendingUp className="h-4 w-4 text-sage-600" /> 轉成正式長期資產（繼續滾雪球）
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
