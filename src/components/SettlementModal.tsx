import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Scale, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateSettlement, toTWD } from '../utils/financeEngine';
import { PartnerId } from '../types/finance';
import { MoneyText } from './MoneyText';
import { UserAvatar } from './UserAvatar';

/**
 * OsidOri Screen 4 Signature Settlement ("割り勘・精算"):
 * - Member detail toggle (我 / 伴侶) showing Paid vs Fair Share
 * - Live inline split-ratio editor (60% / 40% <-> 50% / 50%) that recalculates transfer amount live!
 */
export const SettlementModal: React.FC = () => {
  const {
    state,
    settlementModalOpen,
    setSettlementModalOpen,
    settleCurrentMonth,
    undoLastSettlement,
    updateHousehold,
  } = useApp();

  const [inspectMember, setInspectMember] = useState<PartnerId>('me');
  const [liveMePct, setLiveMePct] = useState(() =>
    Math.round(state.household.defaultSplitMeRatio * 100)
  );

  if (!settlementModalOpen) return null;

  const baseSummary = calculateSettlement(state.transactions);
  const { partners } = state;

  // Live recalculation based on the inline ratio rule (OsidOri signature!)
  const totalUnsettled = baseSummary.unsettledTxs.reduce(
    (s, tx) => s + toTWD(tx.amount, tx.currency),
    0
  );
  const liveMeFairShare = Math.round(totalUnsettled * (liveMePct / 100));
  const livePartnerFairShare = totalUnsettled - liveMeFairShare;
  const liveNet = baseSummary.mePaidTotal - liveMeFairShare;
  const liveFrom: PartnerId = liveNet >= 0 ? 'partner' : 'me';
  const liveTo: PartnerId = liveNet >= 0 ? 'me' : 'partner';
  const liveTransfer = Math.abs(liveNet);

  const inspectedPaid =
    inspectMember === 'me' ? baseSummary.mePaidTotal : baseSummary.partnerPaidTotal;
  const inspectedShare = inspectMember === 'me' ? liveMeFairShare : livePartnerFairShare;

  const handleApplyRatio = (pct: number) => {
    const clamped = Math.min(90, Math.max(10, pct));
    setLiveMePct(clamped);
    updateHousehold({ defaultSplitMeRatio: clamped / 100 });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/50 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setSettlementModalOpen(false)}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[30px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Charcoal Settlement Header (OsidOri Screen 4 style in calm deep charcoal) */}
        <div className="charcoal-card px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Scale className="h-4 w-4 text-mist-300" />
              共同分攤與結算
            </div>
            <button
              onClick={() => setSettlementModalOpen(false)}
              className="rounded-full p-1 text-slate-300 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {baseSummary.unsettledTxs.length > 0 && (
            <div className="mt-4 text-center">
              <div className="flex items-center justify-center gap-3 text-xs font-bold text-mist-100">
                <span className="inline-flex items-center gap-1.5">
                  <UserAvatar id={liveFrom} name={partners[liveFrom].name} size="sm" />
                  {partners[liveFrom].name}
                </span>
                <ArrowRight className="h-4 w-4 text-mist-300" />
                <span className="inline-flex items-center gap-1.5">
                  <UserAvatar id={liveTo} name={partners[liveTo].name} size="sm" />
                  {partners[liveTo].name}
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-300">本月結算轉帳金額</div>
              <div className="mt-0.5 text-3xl font-extrabold text-white">
                <MoneyText amountTWD={liveTransfer} />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-5 p-6">
          {baseSummary.unsettledTxs.length === 0 ? (
            <div className="rounded-2xl bg-sage-100 p-6 text-center dark:bg-charcoal-800">
              <CheckCircle2 className="mx-auto h-9 w-9 text-sage-600" />
              <div className="mt-2 text-base font-bold text-charcoal-900 dark:text-white">
                本月共同帳單已全部結清
              </div>
            </div>
          ) : (
            <>
              {/* OsidOri Member Detail Toggle */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                    結算明細核對
                  </span>
                  <div className="flex rounded-full bg-mist-100 p-0.5 dark:bg-charcoal-800">
                    {(['me', 'partner'] as const).map((pid) => (
                      <button
                        key={pid}
                        onClick={() => setInspectMember(pid)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                          inspectMember === pid
                            ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                            : 'text-charcoal-500'
                        }`}
                      >
                        {partners[pid].name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 rounded-2xl border border-mist-200 bg-mist-50 p-4 text-xs dark:border-charcoal-700 dark:bg-charcoal-800">
                  <div className="flex items-center justify-between">
                    <span className="text-charcoal-600 dark:text-slate-300">
                      {partners[inspectMember].name} 本月先代墊總額
                    </span>
                    <strong className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                      <MoneyText amountTWD={inspectedPaid} />
                    </strong>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-mist-200 pt-2 dark:border-charcoal-700">
                    <span className="text-charcoal-600 dark:text-slate-300">
                      依下方規則應負擔金額
                    </span>
                    <strong className="text-sm font-extrabold text-sage-600 dark:text-emerald-400">
                      <MoneyText amountTWD={inspectedShare} />
                    </strong>
                  </div>
                </div>
              </div>

              {/* OsidOri Live Inline Split Rule Editor */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                    分攤比例規則（即時重算）
                  </span>
                  <div className="flex gap-1">
                    {[50, 60, 70].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => handleApplyRatio(preset)}
                        className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                          liveMePct === preset
                            ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                            : 'bg-mist-100 text-charcoal-600 dark:bg-charcoal-800 dark:text-slate-300'
                        }`}
                      >
                        {preset}/{100 - preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-mist-200 bg-mist-50 p-3 dark:border-charcoal-700 dark:bg-charcoal-800">
                    <div className="text-[11px] font-semibold text-charcoal-500">
                      {partners.me.name} 比例
                    </div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <input
                        type="number"
                        min={10}
                        max={90}
                        value={liveMePct}
                        onChange={(e) => handleApplyRatio(Number(e.target.value) || 50)}
                        className="w-14 rounded-lg border border-mist-300 bg-white px-2 py-1 text-sm font-extrabold tabular-nums text-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                      />
                      <span className="text-xs font-bold text-charcoal-600 dark:text-slate-300">
                        % · <MoneyText amountTWD={liveMeFairShare} />
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-mist-200 bg-mist-50 p-3 dark:border-charcoal-700 dark:bg-charcoal-800">
                    <div className="text-[11px] font-semibold text-charcoal-500">
                      {partners.partner.name} 比例
                    </div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="px-2 py-1 text-sm font-extrabold tabular-nums text-charcoal-900 dark:text-white">
                        {100 - liveMePct}
                      </span>
                      <span className="text-xs font-bold text-charcoal-600 dark:text-slate-300">
                        % · <MoneyText amountTWD={livePartnerFairShare} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={settleCurrentMonth}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                <CheckCircle2 className="h-4 w-4" /> 確認已轉帳，完成結算
              </button>
            </>
          )}

          {state.settlements.length > 0 && (
            <div className="border-t border-mist-200 pt-3 dark:border-charcoal-800">
              <div className="mb-2 text-[11px] font-bold text-charcoal-500">歷史結算紀錄</div>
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
