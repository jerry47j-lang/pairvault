import React, { useState } from 'react';
import { CalendarClock, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ServiceBadge } from './ServiceBadge';

const PRESETS = [
  { name: '房租', amount: 18000, billingDay: 5, categoryId: 'housing', isSubscription: false },
  { name: '電信網路費', amount: 799, billingDay: 15, categoryId: 'utilities', isSubscription: false },
  { name: '水電瓦斯', amount: 1500, billingDay: 20, categoryId: 'utilities', isSubscription: false },
  { name: 'Netflix', amount: 390, billingDay: 12, categoryId: 'sub', isSubscription: true },
  { name: 'Spotify', amount: 149, billingDay: 18, categoryId: 'sub', isSubscription: true },
  { name: 'YouTube Premium', amount: 199, billingDay: 22, categoryId: 'sub', isSubscription: true },
  { name: 'iCloud+', amount: 90, billingDay: 10, categoryId: 'sub', isSubscription: true },
];

export const RecurringModal: React.FC = () => {
  const { state, recurringModalOpen, setRecurringModalOpen, addRecurring } = useApp();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingDay, setBillingDay] = useState(5);
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [categoryId, setCategoryId] = useState('sub');
  const [isSubscription, setIsSubscription] = useState(true);

  if (!recurringModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount) || 0;
    if (!name.trim() || num <= 0) return;
    addRecurring({
      ownerId: state.activeUserId,
      scope: state.household.isSoloMode || state.activeView === 'personal' ? 'personal' : 'shared',
      name: name.trim(),
      emoji: '🧾',
      amount: num,
      currency: state.household.primaryCurrency,
      billingDay: Math.min(28, Math.max(1, billingDay)),
      cycle,
      categoryId,
      isSubscription,
    });
    setName('');
    setAmount('');
    setRecurringModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setRecurringModalOpen(false)}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[28px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
      >
        <div className="flex items-center justify-between border-b border-mist-200 px-5 py-4 dark:border-charcoal-800">
          <div className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
            <CalendarClock className="h-4 w-4 text-sage-600" />
            新增每月固定帳單 / 訂閱
          </div>
          <button
            type="button"
            onClick={() => setRecurringModalOpen(false)}
            className="rounded-full p-1 text-charcoal-500 hover:bg-mist-100 dark:hover:bg-charcoal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <div className="mb-2 text-[11px] font-bold text-charcoal-500">點選常見項目快速帶入：</div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setName(p.name);
                    setAmount(String(p.amount));
                    setBillingDay(p.billingDay);
                    setCategoryId(p.categoryId);
                    setIsSubscription(p.isSubscription);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-mist-200 bg-mist-50 px-2.5 py-1.5 text-xs font-bold text-charcoal-800 hover:border-charcoal-900 hover:bg-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                >
                  <ServiceBadge name={p.name} className="h-5 w-5 rounded-md" />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-charcoal-700 dark:text-slate-200">
                帳單名稱
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：房租、Netflix"
                required
                className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm font-bold text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-charcoal-700 dark:text-slate-200">
                固定金額 ({state.household.primaryCurrency})
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="例如：390"
                required
                className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-sm font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-charcoal-700 dark:text-slate-200">
                扣款週期
              </label>
              <select
                value={cycle}
                onChange={(e) => setCycle(e.target.value as 'monthly' | 'yearly')}
                className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              >
                <option value="monthly">每個月扣款</option>
                <option value="yearly">每年扣款</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-charcoal-700 dark:text-slate-200">
                每月幾號扣款（1–28）
              </label>
              <input
                type="number"
                min={1}
                max={28}
                value={billingDay}
                onChange={(e) => setBillingDay(Math.min(28, Math.max(1, Number(e.target.value) || 1)))}
                className="mt-1 w-full rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-extrabold tabular-nums text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-charcoal-900 py-3 text-sm font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
          >
            加入固定帳單提醒
          </button>
        </div>
      </form>
    </div>
  );
};
