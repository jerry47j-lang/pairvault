import React, { useEffect, useState } from 'react';
import { PiggyBank, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { playPebblePop } from '../utils/soundFx';
import { parseNumericInput, sanitizeNumericInput } from '../utils/numberInput';
import { MoneyText } from './MoneyText';

/**
 * Custom Amount Goal Deposit Modal
 * Lets users deposit ANY exact amount (e.g., $800, $1,200, $5,000) into a dream goal
 * instead of forcing rigid hardcoded +$3,000 or +$5,000 buttons.
 */
export const GoalDepositModal: React.FC = () => {
  const { state, depositingGoalId, setDepositingGoalId, contributeGoal } = useApp();
  const [amountInput, setAmountInput] = useState('');

  const goal = state.goals.find((g) => g.id === depositingGoalId);

  useEffect(() => {
    if (depositingGoalId) {
      setAmountInput('');
    }
  }, [depositingGoalId]);

  if (!goal) return null;

  const parsedAmount = parseNumericInput(amountInput);
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const currentPct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
  const previewPct = Math.min(
    100,
    Math.round(((goal.currentAmount + parsedAmount) / goal.targetAmount) * 100)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) return;
    contributeGoal(goal.id, parsedAmount);
    setDepositingGoalId(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setDepositingGoalId(null)}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-[28px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-mist-200 px-5 py-4 dark:border-charcoal-800">
          <div className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
            <PiggyBank className="h-4 w-4 text-sage-600" />
            存錢進「{goal.name}」
          </div>
          <button
            onClick={() => setDepositingGoalId(null)}
            className="rounded-full p-1 text-charcoal-500 hover:bg-mist-100 dark:hover:bg-charcoal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Progress preview */}
          <div className="rounded-2xl bg-mist-50 p-3.5 dark:bg-charcoal-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-charcoal-500">目前進度</span>
              <span className="font-extrabold text-sage-600 tabular-nums dark:text-emerald-400">
                {parsedAmount > 0 ? `${currentPct}% → ${previewPct}%` : `${currentPct}%`}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-mist-200 dark:bg-charcoal-700">
              <div
                className="h-full rounded-full bg-sage-600 transition-all duration-300"
                style={{ width: `${previewPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-charcoal-500">
              <span>
                已存 <MoneyText amountTWD={goal.currentAmount} />
              </span>
              <span>
                距離達標還差 <MoneyText amountTWD={remaining} />
              </span>
            </div>
          </div>

          {/* Free-form Amount Input */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-charcoal-700 dark:text-slate-200">
              這次想存多少？（任何金額都可以）
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-charcoal-500">
                NT$
              </span>
              <input
                type="text"
                inputMode="numeric"
                autoFocus
                value={amountInput}
                onChange={(e) => setAmountInput(sanitizeNumericInput(e.target.value))}
                placeholder="例如 800"
                className="w-full rounded-2xl border border-mist-300 bg-white py-3 pl-12 pr-14 text-xl font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-800 dark:text-white"
              />
              {amountInput !== '' && (
                <button
                  type="button"
                  onClick={() => setAmountInput('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-mist-200 px-2 py-0.5 text-[10px] font-bold text-charcoal-600 hover:bg-mist-300 dark:bg-charcoal-700 dark:text-slate-300"
                >
                  清空
                </button>
              )}
            </div>
          </div>

          {/* Optional 1-tap shortcut chips (not mandatory!) */}
          <div>
            <div className="mb-1.5 text-[11px] font-semibold text-charcoal-500">
              或點下方快速帶入：
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[500, 1000, 3000, 5000].map((preset, idx) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    playPebblePop(idx);
                    setAmountInput(String((Number(amountInput) || 0) + preset));
                  }}
                  className="rounded-xl border border-mist-200 bg-mist-50 py-1.5 text-xs font-bold text-charcoal-700 hover:border-charcoal-900 hover:bg-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                >
                  +{preset.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <p className="rounded-xl bg-mist-50 px-3 py-2 text-[11px] leading-relaxed text-charcoal-500 dark:bg-charcoal-800/80 dark:text-slate-400">
            💡 這筆錢是從你現有存款中「標記留給這個夢想」，幫你鎖住不被花掉，所以總資產數字不會改變。
          </p>

          <button
            type="submit"
            disabled={parsedAmount <= 0}
            className="w-full rounded-2xl bg-charcoal-900 py-3 text-sm font-extrabold text-white transition hover:bg-charcoal-800 disabled:opacity-40 dark:bg-white dark:text-charcoal-900"
          >
            {parsedAmount > 0
              ? `確認存進 NT$${parsedAmount.toLocaleString()}`
              : '請輸入想存的金額'}
          </button>
        </form>
      </div>
    </div>
  );
};
