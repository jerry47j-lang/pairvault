import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { filterBySpace } from '../utils/financeEngine';

/**
 * Anti-OCD Superpower #2: 30-Second Balance Check-in + "一鍵隨它去（日常小確幸對齊）"
 */
export const CheckInModal: React.FC = () => {
  const { state, checkInModalOpen, setCheckInModalOpen, updateAccountBalance } = useApp();
  const visibleAccounts = filterBySpace(state.accounts, state.activeView, state.activeUserId);

  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [reconcileAsJoy, setReconcileAsJoy] = useState(true);

  useEffect(() => {
    if (checkInModalOpen) {
      const next: Record<string, number> = {};
      for (const acc of visibleAccounts) next[acc.id] = acc.balance;
      setDrafts(next);
    }
  }, [checkInModalOpen]);

  if (!checkInModalOpen) return null;

  const handleSaveAll = () => {
    for (const acc of visibleAccounts) {
      const nextVal = drafts[acc.id];
      if (typeof nextVal === 'number' && nextVal !== acc.balance) {
        updateAccountBalance(acc.id, nextVal, reconcileAsJoy);
      }
    }
    setCheckInModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setCheckInModalOpen(false)}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[30px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-mist-200 px-6 py-4 dark:border-charcoal-800">
          <div className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-sage-600" />
            30 秒月底餘額對齊
          </div>
          <button
            onClick={() => setCheckInModalOpen(false)}
            className="rounded-full p-1 text-charcoal-500 hover:bg-mist-100 dark:hover:bg-charcoal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <p className="text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
            不用天天記帳！瞄一眼網銀把下方數字改成
            <strong className="font-bold text-charcoal-900 dark:text-white">現在的真實餘額</strong>
            ，系統自動幫你更新資產成長。
          </p>

          <div className="space-y-3">
            {visibleAccounts.map((acc) => {
              const nextVal = drafts[acc.id] ?? acc.balance;
              const diff = nextVal - acc.balance;
              return (
                <div
                  key={acc.id}
                  className="rounded-2xl border border-mist-200 bg-mist-50 p-3.5 dark:border-charcoal-700 dark:bg-charcoal-800"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-charcoal-900 dark:text-white">{acc.name}</span>
                    <span className="text-[11px] text-charcoal-500">
                      原本 {acc.balance.toLocaleString()} {acc.currency}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="number"
                      value={nextVal}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [acc.id]: Number(e.target.value) || 0 }))
                      }
                      className="flex-1 rounded-xl border border-mist-300 bg-white px-3 py-2 text-base font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                    />
                    {diff !== 0 && (
                      <span
                        className={`rounded-lg px-2 py-1 text-xs font-extrabold tabular-nums ${
                          diff > 0
                            ? 'bg-sage-100 text-sage-600 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-clay-100 text-clay-500'
                        }`}
                      >
                        {diff > 0 ? `+${diff.toLocaleString()}` : diff.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Healing "Magic Reconcile / 隨它去" Toggle */}
          <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl bg-sage-100/70 p-3.5 text-xs dark:bg-emerald-500/15">
            <input
              type="checkbox"
              checked={reconcileAsJoy}
              onChange={(e) => setReconcileAsJoy(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-charcoal-900"
            />
            <div>
              <div className="font-extrabold text-charcoal-900 dark:text-white">
                ✨ 一鍵隨它去：差額自動歸為「日常小確幸」
              </div>
              <div className="mt-0.5 text-[11px] text-charcoal-600 dark:text-slate-300">
                理財是為了讓生活更輕鬆，漏記的小錢就讓它過去，絕不逼你翻發票！
              </div>
            </div>
          </label>

          <button
            onClick={handleSaveAll}
            className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
          >
            <CheckCircle2 className="h-4 w-4" /> 一鍵對齊所有餘額
          </button>
        </div>
      </div>
    </div>
  );
};
