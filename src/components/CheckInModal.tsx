import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { filterBySpace } from '../utils/financeEngine';
import { parseNumericInput, sanitizeNumericInput } from '../utils/numberInput';

/**
 * Dead-Simple Balance Update:
 * Just type your real bank balance right now to overwrite it.
 * Any unrecorded small spending difference is automatically absorbed gently without confusing checkboxes.
 */
export const CheckInModal: React.FC = () => {
  const { state, checkInModalOpen, setCheckInModalOpen, updateAccountBalance } = useApp();
  const visibleAccounts = filterBySpace(state.accounts, state.activeView, state.activeUserId);

  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (checkInModalOpen) {
      const next: Record<string, string> = {};
      for (const acc of visibleAccounts) next[acc.id] = acc.balance === 0 ? '' : String(acc.balance);
      setDrafts(next);
    }
  }, [checkInModalOpen]);

  if (!checkInModalOpen) return null;

  const handleSaveAll = () => {
    for (const acc of visibleAccounts) {
      const parsed = parseNumericInput(drafts[acc.id] ?? '');
      if (parsed !== acc.balance) {
        // Always overwrite directly and quietly absorb any minor drop as日常雜支
        updateAccountBalance(acc.id, parsed, true);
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
            更新目前餘額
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
            瞄一眼網銀，把下方改成<strong className="font-bold text-charcoal-900 dark:text-white">現在的真實餘額</strong>直接覆蓋就好。這裡只會更新你的總資產，不會影響「本月收入」。
          </p>

          <div className="space-y-3">
            {visibleAccounts.map((acc) => {
              const raw = drafts[acc.id] ?? '';
              const nextVal = parseNumericInput(raw);
              const diff = nextVal - acc.balance;

              return (
                <div
                  key={acc.id}
                  className="rounded-2xl border border-mist-200 bg-mist-50 p-3.5 dark:border-charcoal-700 dark:bg-charcoal-800"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-charcoal-900 dark:text-white">{acc.name}</span>
                    <span className="text-[11px] text-charcoal-500">
                      上次記錄 {acc.balance.toLocaleString()} {acc.currency}
                    </span>
                  </div>
                  <div className="relative mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={raw}
                      placeholder="0"
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [acc.id]: sanitizeNumericInput(e.target.value) }))
                      }
                      className="flex-1 rounded-xl border border-mist-300 bg-white py-2 pl-3 pr-14 text-base font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                    />
                    {raw !== '' && (
                      <button
                        type="button"
                        onClick={() => setDrafts((prev) => ({ ...prev, [acc.id]: '' }))}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-mist-200 px-2 py-0.5 text-[10px] font-bold text-charcoal-600 hover:bg-mist-300 dark:bg-charcoal-700 dark:text-slate-300"
                      >
                        清空
                      </button>
                    )}
                  </div>
                  {diff !== 0 && (
                    <div
                      className={`mt-2 text-[11px] font-semibold ${
                        diff > 0
                          ? 'text-sage-600 dark:text-emerald-400'
                          : 'text-charcoal-500 dark:text-slate-400'
                      }`}
                    >
                      {diff > 0
                        ? `比上次增加 +${diff.toLocaleString()} → 儲存後直接更新總資產`
                        : `比上次少 ${Math.abs(diff).toLocaleString()} → 儲存後直接更新總資產`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            onClick={handleSaveAll}
            className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
          >
            <CheckCircle2 className="h-4 w-4" /> 更新為最新餘額
          </button>
        </div>
      </div>
    </div>
  );
};
