import React from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Scale, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateSettlement } from '../utils/financeEngine';
import { MoneyText } from './MoneyText';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-950/75 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setSettlementModalOpen(false)}
    >
      <div
        className="ark-black-card max-h-[88vh] w-full max-w-md overflow-y-auto rounded-[28px] animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Scale className="h-4 w-4 text-gold-300" />
            月底結算確認單
          </div>
          <button
            onClick={() => setSettlementModalOpen(false)}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {summary.unsettledTxs.length === 0 ? (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-400" />
              <div className="mt-2 text-base font-bold text-white">本月帳單已清零 ✨</div>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-gold-400/25 bg-gold-400/[0.06] p-5 text-center">
                <div className="text-[11px] font-semibold text-gold-300">
                  共 {summary.unsettledTxs.length} 筆待結算
                </div>
                <div className="mt-3 flex items-center justify-center gap-3 text-xs font-bold text-white">
                  <span className="rounded-full bg-white/10 px-3 py-1">
                    {partners[summary.fromUser].avatar} {partners[summary.fromUser].name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-gold-400" />
                  <span className="rounded-full bg-white/10 px-3 py-1">
                    {partners[summary.toUser].avatar} {partners[summary.toUser].name}
                  </span>
                </div>
                <div className="mt-3 text-3xl font-extrabold text-white">
                  <MoneyText amountTWD={summary.transferAmount} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-slate-400">{partners.me.name} 先墊</div>
                  <div className="mt-1 text-base font-bold text-white">
                    <MoneyText amountTWD={summary.mePaidTotal} />
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-slate-400">{partners.partner.name} 先墊</div>
                  <div className="mt-1 text-base font-bold text-white">
                    <MoneyText amountTWD={summary.partnerPaidTotal} />
                  </div>
                </div>
              </div>

              <button
                onClick={settleCurrentMonth}
                className="ark-gold-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold"
              >
                <CheckCircle2 className="h-4 w-4" /> 一鍵結清歸零
              </button>
            </>
          )}

          {state.settlements.length > 0 && (
            <div className="border-t border-white/10 pt-3">
              <div className="mb-2 text-[11px] font-bold text-slate-400">近期結算</div>
              <div className="space-y-1.5">
                {state.settlements.slice(0, 3).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2 text-xs text-slate-300"
                  >
                    <span>
                      {s.date} · {partners[s.fromUser].name} → {partners[s.toUser].name}{' '}
                      <MoneyText amountTWD={s.amount} className="font-bold text-emerald-400" />
                    </span>
                    {s.txIds.length > 0 && (
                      <button
                        onClick={() => undoLastSettlement(s.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-white/20"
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
