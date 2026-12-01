import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  List,
  MessageCircle,
  Scale,
  Search,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { filterBySpace, toTWD } from '../utils/financeEngine';
import { MoneyText } from '../components/MoneyText';

export const LedgerView: React.FC = () => {
  const {
    state,
    deleteTransaction,
    promoteToShared,
    toggleReaction,
    addComment,
    setSettlementModalOpen,
  } = useApp();

  const [mode, setMode] = useState<'list' | 'calendar'>('list');
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unsettled' | 'expense' | 'income'>('all');
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');

  const { activeView, activeUserId, categories, partners } = state;
  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const visibleTxs = useMemo(() => {
    const scoped = filterBySpace(state.transactions, activeView, activeUserId);
    return scoped.filter((tx) => {
      if (filterType === 'unsettled' && (tx.scope !== 'shared' || tx.isSettled || tx.type !== 'expense')) {
        return false;
      }
      if (filterType === 'expense' && tx.type !== 'expense') return false;
      if (filterType === 'income' && tx.type !== 'income') return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const catName = catMap.get(tx.categoryId)?.name ?? '';
        return (
          tx.merchant.toLowerCase().includes(q) ||
          tx.note.toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.transactions, activeView, activeUserId, filterType, search, catMap]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof visibleTxs>();
    for (const tx of visibleTxs) {
      const list = map.get(tx.date) ?? [];
      list.push(tx);
      map.set(tx.date, list);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [visibleTxs]);

  const calendarDays = useMemo(() => {
    const dailyTotals = new Map<number, { expense: number; income: number }>();
    for (const tx of visibleTxs) {
      if (!tx.date.startsWith('2026-12') && !tx.date.startsWith('2026-11')) continue;
      const day = parseInt(tx.date.slice(8, 10), 10);
      const cur = dailyTotals.get(day) ?? { expense: 0, income: 0 };
      const amt = toTWD(tx.amount, tx.currency);
      if (tx.type === 'expense') cur.expense += amt;
      if (tx.type === 'income') cur.income += amt;
      dailyTotals.set(day, cur);
    }
    return Array.from({ length: 31 }, (_, i) => {
      const day = i + 1;
      const stat = dailyTotals.get(day) ?? { expense: 0, income: 0 };
      return { day, ...stat };
    });
  }, [visibleTxs]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="home-card flex flex-col gap-3 rounded-[26px] p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋商家、分類..."
            className="w-full rounded-2xl border border-mist-200 bg-mist-50 py-2 pl-10 pr-4 text-xs text-charcoal-900 outline-none focus:border-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-mist-100 p-1 dark:bg-charcoal-800">
            <button
              onClick={() => setMode('list')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                mode === 'list'
                  ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                  : 'text-charcoal-500 dark:text-slate-400'
              }`}
            >
              <List className="h-3.5 w-3.5" /> 列表
            </button>
            <button
              onClick={() => setMode('calendar')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                mode === 'calendar'
                  ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                  : 'text-charcoal-500 dark:text-slate-400'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" /> 日曆
            </button>
          </div>

          <button
            onClick={() => setSettlementModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl border border-mist-200 bg-mist-50 px-3 py-2 text-xs font-bold text-charcoal-800 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
          >
            <Scale className="h-3.5 w-3.5" /> 結算
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', '全部'],
              ['unsettled', '待結算'],
              ['expense', '支出'],
              ['income', '收入'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilterType(val)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filterType === val
                  ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                  : 'border border-mist-200 bg-white text-charcoal-600 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeView === 'personal' && (
          <span className="text-[11px] font-bold text-charcoal-500 dark:text-slate-400">
            🔒 {partners[activeUserId].name} 私密帳本 · 可點「↗ 轉到家」分享單筆
          </span>
        )}
      </div>

      {mode === 'calendar' ? (
        <div className="home-card rounded-[28px] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-white">2026 / 12</h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage-600 dark:text-emerald-400">
              <Star className="h-3 w-3 fill-sage-500 text-sage-500" /> 無消費日
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-charcoal-500">
            {['日', '一', '二', '三', '四', '五', '六'].map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            <div />
            <div />
            {calendarDays.map((d) => {
              const noSpend = d.expense === 0 && d.day <= 15;
              return (
                <div
                  key={d.day}
                  className={`flex min-h-[68px] flex-col justify-between rounded-2xl border p-2 ${
                    d.day === 1
                      ? 'border-charcoal-800 bg-mist-100 dark:border-white dark:bg-charcoal-800'
                      : 'border-mist-200/80 bg-mist-50/50 dark:border-charcoal-700 dark:bg-charcoal-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-charcoal-800 dark:text-slate-200">{d.day}</span>
                    {noSpend && <Star className="h-3 w-3 fill-sage-500 text-sage-500" />}
                  </div>
                  <div className="space-y-0.5 text-[10px] font-bold">
                    {d.income > 0 && (
                      <div className="truncate text-sage-600 dark:text-emerald-400">
                        +<MoneyText amountTWD={d.income} compact />
                      </div>
                    )}
                    {d.expense > 0 && (
                      <div className="truncate text-clay-500">
                        -<MoneyText amountTWD={d.expense} compact />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : grouped.length === 0 ? (
        <div className="home-card rounded-[28px] p-12 text-center">
          <div className="text-3xl">🌿</div>
          <div className="mt-2 text-sm font-bold text-charcoal-900 dark:text-white">目前無紀錄</div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {grouped.map(([dateStr, txs]) => {
            const dayExpense = txs
              .filter((t) => t.type === 'expense')
              .reduce((s, t) => s + toTWD(t.amount, t.currency), 0);

            return (
              <div key={dateStr} className="home-card overflow-hidden rounded-[24px]">
                <div className="flex items-center justify-between border-b border-mist-200/70 bg-mist-50/70 px-5 py-2.5 text-[11px] font-bold text-charcoal-500 dark:border-charcoal-700 dark:bg-charcoal-800/60 dark:text-slate-400">
                  <span>{dateStr}</span>
                  {dayExpense > 0 && <MoneyText amountTWD={-dayExpense} />}
                </div>

                <div className="divide-y divide-mist-200/60 dark:divide-charcoal-800">
                  {txs.map((tx) => {
                    const cat = catMap.get(tx.categoryId);
                    const amtTWD = toTWD(tx.amount, tx.currency);
                    const isExpanded = expandedTxId === tx.id;
                    const payerLabel =
                      tx.paidBy === 'joint' ? '公基金' : `${partners[tx.paidBy].name}付`;

                    return (
                      <div key={tx.id} className="px-5 py-3.5 transition hover:bg-mist-50/70 dark:hover:bg-charcoal-800/40">
                        <div className="flex items-center justify-between gap-3">
                          <div
                            className="flex flex-1 cursor-pointer items-center gap-3.5"
                            onClick={() => setExpandedTxId(isExpanded ? null : tx.id)}
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mist-100 text-lg dark:bg-charcoal-800">
                              {cat?.emoji ?? '💸'}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-bold text-charcoal-900 dark:text-white">
                                  {tx.merchant}
                                </span>
                                {tx.scope === 'shared' && tx.type === 'expense' && !tx.isSettled && (
                                  <span className="rounded bg-mist-200 px-1.5 py-0.5 text-[10px] font-bold text-charcoal-700 dark:bg-charcoal-700 dark:text-slate-200">
                                    待結算
                                  </span>
                                )}
                              </div>

                              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-charcoal-500 dark:text-slate-400">
                                <span>{cat?.name}</span>
                                {tx.scope === 'shared' && tx.type === 'expense' && (
                                  <span>· {payerLabel}</span>
                                )}
                                {tx.reactions.length > 0 && (
                                  <span>{tx.reactions.map((r) => r.emoji).join(' ')}</span>
                                )}
                                {tx.comments.length > 0 && (
                                  <span className="inline-flex items-center gap-0.5">
                                    <MessageCircle className="h-3 w-3" /> {tx.comments.length}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {tx.scope === 'personal' && tx.type === 'expense' && (
                              <button
                                onClick={() => promoteToShared(tx.id)}
                                className="inline-flex items-center gap-0.5 rounded-lg border border-mist-300 bg-mist-100 px-2 py-1 text-[10px] font-bold text-charcoal-800 hover:bg-charcoal-900 hover:text-white dark:border-charcoal-600 dark:bg-charcoal-800 dark:text-slate-200"
                              >
                                <ArrowUpRight className="h-3 w-3" /> 轉到家
                              </button>
                            )}
                            <div
                              className={`text-sm font-extrabold ${
                                tx.type === 'income'
                                  ? 'text-sage-600 dark:text-emerald-400'
                                  : 'text-charcoal-900 dark:text-white'
                              }`}
                            >
                              <MoneyText
                                amountTWD={tx.type === 'income' ? amtTWD : -amtTWD}
                                showSign={tx.type === 'income'}
                              />
                            </div>
                            <button
                              onClick={() => deleteTransaction(tx.id)}
                              className="rounded-lg p-1 text-charcoal-500 hover:text-clay-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-3 rounded-2xl border border-mist-200 bg-mist-50 p-3 dark:border-charcoal-700 dark:bg-charcoal-800 animate-fade-in">
                            {tx.note && (
                              <div className="mb-2 text-xs text-charcoal-600 dark:text-slate-300">
                                📝 {tx.note}
                              </div>
                            )}
                            <div className="flex items-center gap-1.5">
                              {['❤️', '👍', '😋', '🎉'].map((em) => (
                                <button
                                  key={em}
                                  onClick={() => toggleReaction(tx.id, em)}
                                  className="rounded-full border border-mist-200 bg-white px-2.5 py-0.5 text-sm transition hover:scale-110 dark:border-charcoal-600 dark:bg-charcoal-900"
                                >
                                  {em}
                                </button>
                              ))}
                            </div>

                            {tx.comments.length > 0 && (
                              <div className="mt-2 space-y-1">
                                {tx.comments.map((c) => (
                                  <div key={c.id} className="text-xs text-charcoal-600 dark:text-slate-300">
                                    <strong className="text-charcoal-900 dark:text-white">
                                      {partners[c.userId].name}：
                                    </strong>
                                    {c.text}
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="mt-2.5 flex gap-2">
                              <input
                                value={commentDraft}
                                onChange={(e) => setCommentDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && commentDraft.trim()) {
                                    addComment(tx.id, commentDraft);
                                    setCommentDraft('');
                                  }
                                }}
                                placeholder="留句話給家人或伴侶..."
                                className="flex-1 rounded-xl border border-mist-200 bg-white px-3 py-1.5 text-xs outline-none dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                              />
                              <button
                                onClick={() => {
                                  if (!commentDraft.trim()) return;
                                  addComment(tx.id, commentDraft);
                                  setCommentDraft('');
                                }}
                                className="inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-3 py-1.5 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                              >
                                <Send className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
