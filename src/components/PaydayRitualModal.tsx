import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, Wallet, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { filterBySpace } from '../utils/financeEngine';
import { parseNumericInput, sanitizeNumericInput } from '../utils/numberInput';

/**
 * Anti-OCD Superpower #1: Payday First-Save Ritual ("發薪先存，剩下安心花")
 */
export const PaydayRitualModal: React.FC = () => {
  const { state, paydayModalOpen, setPaydayModalOpen, runPaydayRitual } = useApp();
  const visibleGoals = filterBySpace(state.goals, state.activeView, state.activeUserId);

  const [salaryStr, setSalaryStr] = useState('60000');
  const [toGoalId, setToGoalId] = useState('');
  const [toGoalStr, setToGoalStr] = useState('12000');
  const [toSharedStr, setToSharedStr] = useState('18000');

  useEffect(() => {
    if (paydayModalOpen) {
      setToGoalId(visibleGoals[0]?.id ?? '');
      setToSharedStr(
        state.household.isSoloMode || state.activeView === 'personal' ? '' : '18000'
      );
    }
  }, [paydayModalOpen, state.activeView, state.household.isSoloMode]);

  if (!paydayModalOpen) return null;

  const salary = parseNumericInput(salaryStr);
  const toGoalAmount = parseNumericInput(toGoalStr);
  const toSharedPoolAmount = parseNumericInput(toSharedStr);
  const leftToSpend = Math.max(0, salary - toGoalAmount - toSharedPoolAmount);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    runPaydayRitual({ salary, toGoalId, toGoalAmount, toSharedPoolAmount });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setPaydayModalOpen(false)}
    >
      <form
        onSubmit={handleConfirm}
        className="w-full max-w-md overflow-hidden rounded-[30px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="charcoal-card flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-white">
            <Wallet className="h-4 w-4 text-mist-300" />
            本月發薪先存分配
          </div>
          <button
            type="button"
            onClick={() => setPaydayModalOpen(false)}
            className="rounded-full p-1 text-slate-300 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <p className="text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
            發薪日先把要存的錢撥進夢想與共同池，剩下的錢就
            <strong className="font-bold text-charcoal-900 dark:text-white">
              零罪惡感、不用天天記帳也能安心花
            </strong>
            ！
          </p>

          <div>
            <label className="block text-xs font-bold text-charcoal-700 dark:text-slate-300">
              1. 本月入帳薪資
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={salaryStr}
              placeholder="例如 50000"
              onChange={(e) => setSalaryStr(sanitizeNumericInput(e.target.value))}
              className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-base font-extrabold tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-charcoal-500">
                2. 先存進夢想目標
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={toGoalStr}
                placeholder="0"
                onChange={(e) => setToGoalStr(sanitizeNumericInput(e.target.value))}
                className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm font-extrabold tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-charcoal-500">
                撥入哪個夢想？
              </label>
              <select
                value={toGoalId}
                onChange={(e) => setToGoalId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-2.5 py-2 text-xs font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              >
                {visibleGoals.length === 0 ? (
                  <option value="">（尚未建立夢想）</option>
                ) : (
                  visibleGoals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {!state.household.isSoloMode && (
            <div>
              <label className="block text-[11px] font-bold text-charcoal-500">
                3. 撥進「我們家共用帳戶」（不撥可留空）
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={toSharedStr}
                placeholder="0"
                onChange={(e) => setToSharedStr(sanitizeNumericInput(e.target.value))}
                className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2 text-sm font-extrabold tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              />
            </div>
          )}

          {/* Healing Pay-Yourself-First Summary */}
          <div className="rounded-2xl bg-sage-100/80 p-4 text-center dark:bg-emerald-500/15">
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-sage-600 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" /> 本月零壓力自由花費
            </div>
            <div className="mt-1 text-2xl font-extrabold text-charcoal-900 tabular-nums dark:text-white">
              NT${leftToSpend.toLocaleString()}
            </div>
            <div className="mt-0.5 text-[11px] text-charcoal-600 dark:text-slate-300">
              這筆錢已經扣完儲蓄了，安心花、免天天記帳！
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
          >
            <CheckCircle2 className="h-4 w-4" /> 完成本月先存分配
          </button>
        </div>
      </form>
    </div>
  );
};
