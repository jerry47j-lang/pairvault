import React, { useState } from 'react';
import { Target, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LINEART_GOAL_COVERS = [
  { id: 'savings', label: '通用存錢', src: './lineart-savings.jpg' },
  { id: 'travel', label: '旅行探索', src: './lineart-travel.jpg' },
  { id: 'home', label: '理想小家', src: './lineart-home.jpg' },
  { id: 'duo', label: '共同目標', src: './lineart-duo.jpg' },
];

export function inferGoalCover(name: string): string {
  if (/旅|出國|機票|日本|東京|歐洲|度假/.test(name)) return './lineart-travel.jpg';
  if (/家|房|租|裝潢|家具/.test(name)) return './lineart-home.jpg';
  if (/結婚|雙人|我們|伴侶/.test(name)) return './lineart-duo.jpg';
  return './lineart-savings.jpg';
}

/**
 * Direct "+ 新增夢想" Modal accessible in 1 tap from Home or Dreams tab.
 * Features smart auto-matching + 4-style unified Noritake mono-line cover picker.
 */
export const GoalCreateModal: React.FC = () => {
  const { state, createGoalModalOpen, setCreateGoalModalOpen, addGoal } = useApp();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('100000');
  const [cover, setCover] = useState('./lineart-savings.jpg');
  const [manualCover, setManualCover] = useState(false);

  if (!createGoalModalOpen) return null;

  const handleClose = () => {
    setCreateGoalModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(target) || 0;
    if (!name.trim() || targetNum <= 0) return;

    addGoal({
      ownerId: state.activeUserId,
      scope: state.household.isSoloMode || state.activeView === 'personal' ? 'personal' : 'shared',
      name: name.trim(),
      emoji: '◎',
      coverImage: cover,
      targetAmount: targetNum,
      currentAmount: 0,
      meContributed: 0,
      partnerContributed: 0,
      targetDate: '2027-12',
      monthlyTarget: Math.max(1000, Math.round(targetNum / 12)),
      accentColor: '#5C7668',
    });

    setName('');
    setTarget('100000');
    setCover('./lineart-savings.jpg');
    setManualCover(false);
    setCreateGoalModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-charcoal-950/55 p-3 backdrop-blur-md sm:items-center sm:p-4 animate-fade-in"
      onClick={handleClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[28px] border border-mist-200 bg-white p-5 shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-slide-up sm:animate-pop"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-mist-300 dark:bg-charcoal-700 sm:hidden" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
            <Target className="h-4 w-4 text-sage-600" />
            建立新的夢想存錢罐
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full p-1 text-charcoal-500 hover:bg-mist-100 dark:hover:bg-charcoal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-charcoal-700 dark:text-slate-200">
              你想存什麼夢想？
            </label>
            <input
              autoFocus
              required
              value={name}
              onChange={(e) => {
                const v = e.target.value;
                setName(v);
                if (!manualCover) setCover(inferGoalCover(v));
              }}
              placeholder="例如：換新筆電、東京旅行、安心預備金"
              className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm font-bold text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal-700 dark:text-slate-200">
              目標總金額 ({state.household.primaryCurrency})
            </label>
            <input
              type="number"
              inputMode="numeric"
              min={100}
              required
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-base font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            />
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-bold text-charcoal-500">
              挑選搭配的極簡線條插畫（系統也會依名稱自動配對）：
            </div>
            <div className="grid grid-cols-4 gap-2">
              {LINEART_GOAL_COVERS.map((c) => {
                const active = cover === c.src;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCover(c.src);
                      setManualCover(true);
                    }}
                    className={`overflow-hidden rounded-2xl border bg-[#F6F5F1] p-1.5 text-center transition ${
                      active
                        ? 'border-charcoal-900 ring-2 ring-charcoal-900/20 dark:border-white'
                        : 'border-mist-200 opacity-75 hover:opacity-100 dark:border-charcoal-700'
                    }`}
                  >
                    <img
                      src={c.src}
                      alt={c.label}
                      className="mx-auto h-11 w-full object-contain mix-blend-multiply"
                    />
                    <div className="mt-1 text-[10px] font-extrabold text-[#22252A]">{c.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-charcoal-900 py-3 text-sm font-extrabold text-white transition hover:bg-charcoal-800 active:scale-[0.98] dark:bg-white dark:text-charcoal-900"
          >
            完成建立
          </button>
        </div>
      </form>
    </div>
  );
};
