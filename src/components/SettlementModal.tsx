import React from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Scale, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateSettlement } from '../utils/financeEngine';
import { MoneyText } from './MoneyText';
import { UserAvatar } from './UserAvatar';

export const SettlementModal: React.FC = () => {
  const {
    state,
    settlementModalOpen,
    setSettlementModalOpen,
    settleCurrentMonth,
    undoLastSettlement,
  } = useApp();

  if (!settlementModalOpen) return null;

  const summary = calculateSettlement(state.transactions);
  const { partners } = state;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/50 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setSettlementModalOpen(false)}
    >
      <div
        className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-[30px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-mist-200 px-6 py-4 dark:border-charcoal-800">
          <div className="flex items-center gap-2 text-sm font-bold text-charcoal-900 dark:text-white">
            <Scale className="h-4 w-4 text-charcoal-600 dark:text-slate-300" />
            月底結算確認單
          </div>
          <button
            onClick={() => setSettlementModalOpen(false)}
            className="rounded-full p-1 text-charcoal-500 hover:bg-mist-100 dark:hover:bg-charcoal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {summary.unsettledTxs.length === 0 ? (
            <div className="rounded-2xl bg-sage-100 p-6 text-center dark:bg-charcoal-800">
              <CheckCircle2 className="mx-auto h-9 w-9 text-sage-600" />
              <div className="mt-2 text-base font-bold text-charcoal-900 dark:text-white">
                本月帳單已清零
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-mist-200 bg-mist-50 p-5 text-center dark:border-charcoal-700 dark:bg-charcoal-800">
                <div className="text-[11px] font-semibold text-charcoal-500 dark:text-slate-400">
                  共 {summary.unsettledTxs.length} 筆待結算
                </div>
                <div className="mt-3 flex items-center justify-center gap-3 text-xs font-bold text-charcoal-900 dark:text-white">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm dark:bg-charcoal-900">
                    <UserAvatar id={summary.fromUser} name={partners[summary.fromUser].name} size="xs" />
                    {partners[summary.fromUser].name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-charcoal-500" />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm dark:bg-charcoal-900">
                    <UserAvatar id={summary.toUser} name={partners[summary.toUser].name} size="xs" />
                    {partners[summary.toUser].name}
                  </span>
                </div>
                <div className="mt-3 text-3xl font-extrabold text-charcoal-900 dark:text-white">
                  <MoneyText amountTWD={summary.transferAmount} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-2xl border border-mist-200 p-3 dark:border-charcoal-700">
                  <div className="text-charcoal-500">{partners.me.name} 先墊</div>
                  <div className="mt-1 text-base font-bold text-charcoal-900 dark:text-white">
                    <MoneyText amountTWD={summary.mePaidTotal} />
                  </div>
                </div>
                <div className="rounded-2xl border border-mist-200 p-3 dark:border-charcoal-700">
                  <div className="text-charcoal-500">{partners.partner.name} 先墊</div>
                  <div className="mt-1 text-base font-bold text-charcoal-900 dark:text-white">
                    <MoneyText amountTWD={summary.partnerPaidTotal} />
                  </div>
                </div>
              </div>

              <button
                onClick={settleCurrentMonth}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                <CheckCircle2 className="h-4 w-4" /> 一鍵結清歸零
              </button>
            </>
          )}

          {state.settlements.length > 0 && (
            <div className="border-t border-mist-200 pt-3 dark:border-charcoal-800">
              <div className="mb-2 text-[11px] font-bold text-charcoal-500">近期結算</div>
              <div className="space-y-1.5">
                {state.settlements.slice(0, 3).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl bg-mist-50 px-3 py-2 text-xs text-charcoal-700 dark:bg-charcoal-800 dark:text-slate-300"
                  >
                    <span>
                      {s.date} · {partners[s.fromUser].name} → {partners[s.toUser].name}{' '}
                      <MoneyText amountTWD={s.amount} className="font-bold text-sage-600 dark:text-emerald-400" />
                    </span>
                    {s.txIds.length > 0 && (
                      <button
                        onClick={() => undoLastSettlement(s.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-mist-200 bg-white px-2 py-0.5 text-[10px] font-bold text-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-slate-200"
                      >
                        <RotateCcw className="h-2.5 w-2.5" /> 撤銷
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
