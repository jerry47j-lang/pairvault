import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Gift,
  Lock,
  PiggyBank,
  Search,
  Share2,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SHARE_ARK_URL } from '../data/demoData';
import { filterBySpace } from '../utils/financeEngine';
import { parseNumericInput, sanitizeNumericInput } from '../utils/numberInput';
import { playGoalCelebrate, playPebblePop, playSaveChime } from '../utils/soundFx';

const UNLOCK_STORAGE_KEY = 'pairvault_wallet_leak_unlocked';

const INSPIRATION_LEAKS = [
  '蝦皮網購',
  '手搖咖啡',
  '外送平台',
  '計程車',
  '朋友聚餐',
  '遊戲課金',
  '串流訂閱',
  '超商零食',
];

function buildCustomTips(customText: string, monthlyReclaim: number): { title: string; tip: string }[] {
  const normalized = customText.trim();
  const items = normalized
    ? normalized
        .split(/[、,，\s/]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  if (items.length === 0) {
    return [
      {
        title: '發薪日先鎖住這筆錢',
        tip: `領薪水當天先把 NT$${monthlyReclaim.toLocaleString()} 轉進夢想存錢罐，剩下的安心花，不用刻意忍耐。`,
      },
      {
        title: '幫零散小開銷設「每週快樂上限」',
        tip: '不用記每一筆零錢，只要給自己一筆固定的每週自由額度，花完就停，壓力最小。',
      },
    ];
  }

  return items.map((item) => {
    if (/蝦皮|網購|淘寶|momo|購物|衣服|包/i.test(item)) {
      return {
        title: `針對「${item}」：購物車冷靜 48 小時`,
        tip: '想買先丟購物車，兩天後還想要再結帳，實測可擋掉超過一半的湊免運衝動消費。',
      };
    }
    if (/手搖|飲料|咖啡|星巴克|奶茶|零食|超商/i.test(item)) {
      return {
        title: `針對「${item}」：減半不戒斷法則`,
        tip: '不用痛苦全戒，改成「每週固定挑 2～3 天犒賞自己」，保留快樂又能馬上補回一大半漏洞。',
      };
    }
    if (/外送|uber|foodpanda|計程車|叫車/i.test(item)) {
      return {
        title: `針對「${item}」：設定每週使用次數上限`,
        tip: '只在下雨、加班或真的累的時候叫車／點外送，光省下來的運費與加成一個月就能多存好幾千。',
      };
    }
    if (/訂閱|netflix|spotify|串流|會員|課金|遊戲|ai/i.test(item)) {
      return {
        title: `針對「${item}」：每月 1 號 30 秒掃描`,
        tip: '把超過 14 天沒打開的月費先按暫停，等真的想看或想玩再續訂，完全不影響體驗。',
      };
    }
    if (/聚餐|酒|夜生活|吃飯|餐廳/i.test(item)) {
      return {
        title: `針對「${item}」：先留專屬社交額度`,
        tip: '月初先撥一筆「開心社交費」，聚餐照去不掃興，只是避開臨時起意的高單價攤。',
      };
    }
    return {
      title: `針對「${item}」：先存後花微調法`,
      tip: `不必完全放棄「${item}」，先把預計補回的金額在發薪日轉進夢想，剩餘預算內自在花費就好。`,
    };
  });
}

function calcFutureValueMonthly(monthlyAmount: number, annualRate: number, years: number): number {
  if (monthlyAmount <= 0) return 0;
  const r = annualRate / 12;
  const n = years * 12;
  if (r === 0) return monthlyAmount * n;
  return Math.round(monthlyAmount * ((Math.pow(1 + r, n) - 1) / r));
}

export function isWalletLeakUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(UNLOCK_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function unlockWalletLeakPermanently() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UNLOCK_STORAGE_KEY, 'true');
  } catch {
    // ignore
  }
}

interface WalletLeakModalProps {
  open: boolean;
  onClose: () => void;
}

export const WalletLeakModal: React.FC<WalletLeakModalProps> = ({ open, onClose }) => {
  const { state, setDepositingGoalId, showToast } = useApp();

  const visibleGoals = useMemo(
    () => filterBySpace(state.goals, state.activeView, state.activeUserId),
    [state.goals, state.activeView, state.activeUserId]
  );
  const topGoal = visibleGoals[0];

  const [incomeStr, setIncomeStr] = useState('');
  const [essentialsStr, setEssentialsStr] = useState('');
  const [savedStr, setSavedStr] = useState('');
  const [suspectText, setSuspectText] = useState('');
  const [reclaimPct, setReclaimPct] = useState(40);
  const [unlocked, setUnlocked] = useState(() => isWalletLeakUnlocked());
  const [unlocking, setUnlocking] = useState(false);

  // Sync unlock state whenever opened (e.g. if unlocked via invite URL)
  useEffect(() => {
    if (open) {
      setUnlocked(isWalletLeakUnlocked());
    }
  }, [open]);

  if (!open) return null;

  const income = parseNumericInput(incomeStr);
  const essentials = parseNumericInput(essentialsStr);
  const saved = parseNumericInput(savedStr);

  const hasInputs = income > 0 && (essentialsStr !== '' || savedStr !== '');
  const leakMonthly = Math.max(0, income - essentials - saved);
  const leakYearly = leakMonthly * 12;
  const leakRatioPct = income > 0 ? Math.min(100, Math.round((leakMonthly / income) * 100)) : 0;
  const essentialsPct = income > 0 ? Math.min(100, Math.round((essentials / income) * 100)) : 0;
  const savedPct = income > 0 ? Math.min(100 - essentialsPct, Math.round((saved / income) * 100)) : 0;

  const monthlyReclaim =
    leakMonthly > 0
      ? Math.round((leakMonthly * reclaimPct) / 100)
      : Math.round(income * 0.1);
  const tenYearCompounded = calcFutureValueMonthly(monthlyReclaim, 0.06, 10);

  // Calculate how many months faster the user's top dream goal will be reached
  const goalSpeedupMonths = (() => {
    if (!topGoal || monthlyReclaim <= 0) return 0;
    const remaining = Math.max(0, topGoal.targetAmount - topGoal.currentAmount);
    if (remaining <= 0) return 0;
    const baseMonthly = Math.max(1000, topGoal.monthlyTarget || saved || 5000);
    const oldMonths = Math.ceil(remaining / baseMonthly);
    const newMonths = Math.ceil(remaining / (baseMonthly + monthlyReclaim));
    return Math.max(0, oldMonths - newMonths);
  })();

  const customTips = buildCustomTips(suspectText, monthlyReclaim);

  const handleToggleSuspectChip = (label: string, idx: number) => {
    playPebblePop(idx);
    const current = suspectText
      .split(/[、,，]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (current.includes(label)) {
      setSuspectText(current.filter((s) => s !== label).join('、'));
    } else {
      setSuspectText([...current, label].join('、'));
    }
  };

  const handleShareToUnlock = async () => {
    const teaserLine =
      leakMonthly > 0
        ? `我剛用「錢包抓漏器」花 10 秒一測，居然發現每個月默默流失 NT$${leakMonthly.toLocaleString()}...`
        : '我最近在用這個超有質感的無痛存錢工具，裡面有個 10 秒「錢包抓漏器」超準！';

    const shareMessage = `${teaserLine}\n點這個連結進去也能免費開通完整版，一起守住荷包：\n${SHARE_ARK_URL}`;

    setUnlocking(true);
    let sharedOrCopied = false;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: '質感理財 · 錢包抓漏器',
          text: shareMessage,
          url: SHARE_ARK_URL,
        });
        sharedOrCopied = true;
      } catch {
        // User cancelled native share sheet or unsupported — try clipboard fallback
      }
    }

    if (!sharedOrCopied) {
      try {
        await navigator.clipboard.writeText(shareMessage);
        sharedOrCopied = true;
      } catch {
        sharedOrCopied = true;
      }
    }

    window.setTimeout(() => {
      unlockWalletLeakPermanently();
      setUnlocked(true);
      setUnlocking(false);
      playGoalCelebrate();
      showToast('已複製推薦邀請並為你永久解鎖「錢包抓漏器」完整處方！');
    }, 550);
  };

  const handleShareAgain = async () => {
    const shareMessage = `推薦你玩這個 10 秒「錢包抓漏器」，不用上傳帳單就能算出每月無感漏財有多少，點連結進去也能免費看完整處方：\n${SHARE_ARK_URL}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: '質感理財 · 錢包抓漏器',
          text: shareMessage,
          url: SHARE_ARK_URL,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareMessage);
      playSaveChime();
      showToast('已複製邀請文案，傳給朋友一起測測看吧！');
    } catch {
      showToast('請複製連結分享給朋友');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-charcoal-950/55 backdrop-blur-md sm:items-center sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[30px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 sm:rounded-[30px] animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-mist-200 bg-white/95 px-5 py-4 backdrop-blur-md dark:border-charcoal-800 dark:bg-charcoal-900/95">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900">
              <Search className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
                錢包抓漏器
                {unlocked ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-extrabold text-sage-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                    <Unlock className="h-2.5 w-2.5" /> 已解鎖
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-mist-100 px-2 py-0.5 text-[10px] font-bold text-charcoal-500 dark:bg-charcoal-800 dark:text-slate-300">
                    10 秒抓黑洞
                  </span>
                )}
              </div>
              <div className="text-[11px] text-charcoal-500">免上傳帳單，填 3 個數字抓出無感流失的錢</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-charcoal-500 hover:bg-mist-100 dark:hover:bg-charcoal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* Step 1: 3-Number Reverse Leak Detector */}
          <div className="space-y-3 rounded-[24px] border border-mist-200 bg-mist-50/80 p-4 dark:border-charcoal-700 dark:bg-charcoal-800/60">
            <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
              第一步：填 3 個大概數字就好（不需精算）
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label className="text-[11px] font-bold text-charcoal-500">1. 每月大概進帳</label>
                <div className="relative mt-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={incomeStr}
                    onChange={(e) => setIncomeStr(sanitizeNumericInput(e.target.value))}
                    placeholder="例如 50000"
                    className="w-full rounded-xl border border-mist-200 bg-white px-3 py-2 text-sm font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-charcoal-500">2. 必要固定開銷</label>
                <div className="relative mt-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={essentialsStr}
                    onChange={(e) => setEssentialsStr(sanitizeNumericInput(e.target.value))}
                    placeholder="房租三餐 26000"
                    className="w-full rounded-xl border border-mist-200 bg-white px-3 py-2 text-sm font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-charcoal-500">3. 月底實際存下</label>
                <div className="relative mt-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={savedStr}
                    onChange={(e) => setSavedStr(sanitizeNumericInput(e.target.value))}
                    placeholder="例如 8000"
                    className="w-full rounded-xl border border-mist-200 bg-white px-3 py-2 text-sm font-extrabold tabular-nums text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Free-form suspect leaks (zero rigid presets!) */}
            <div className="pt-1">
              <label className="text-[11px] font-bold text-charcoal-500">
                你懷疑錢最常流去哪？（完全自由輸入，不限任何項目）
              </label>
              <input
                type="text"
                value={suspectText}
                onChange={(e) => setSuspectText(e.target.value)}
                placeholder="例如：蝦皮、手搖、計程車、聚餐、課金（選填）"
                className="mt-1 w-full rounded-xl border border-mist-200 bg-white px-3 py-2 text-xs font-bold text-charcoal-900 outline-none focus:border-charcoal-900 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {INSPIRATION_LEAKS.map((item, idx) => {
                  const picked = suspectText.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleToggleSuspectChip(item, idx)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                        picked
                          ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                          : 'border border-mist-200 bg-white text-charcoal-600 hover:border-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-slate-300'
                      }`}
                    >
                      {picked ? `✓ ${item}` : `+ ${item}`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step 2: Live Shocking Leak Diagnosis (Free Taste-Before-Gate!) */}
          {hasInputs ? (
            <div className="space-y-4 animate-fade-in">
              <div className="rounded-[24px] border border-mist-200 bg-[#1E2126] p-5 text-white">
                {leakMonthly > 0 ? (
                  <>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span>抓漏診斷結果</span>
                      <span className="rounded-full bg-[#C87D6B]/20 px-2.5 py-0.5 text-[#F2B5A7]">
                        佔月收 {leakRatioPct}%
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-slate-300">你每個月正在無感流失</div>
                    <div className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums text-white">
                      NT${leakMonthly.toLocaleString()}
                      <span className="ml-1.5 text-xs font-semibold text-slate-400">/ 月</span>
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-[#F2B5A7]">
                      一年默默蒸發 NT${(leakYearly / 10000).toFixed(1)} 萬
                    </div>
                  </>
                ) : (
                  <>
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> 錢包密不透風
                    </div>
                    <div className="mt-1.5 text-lg font-extrabold text-white">
                      你的收支非常清晰，幾乎沒有無感漏財！
                    </div>
                    <div className="mt-1 text-xs text-slate-300">
                      下方仍可解鎖「10 年複利放大與夢想加速模擬」，幫你把結餘滾得更快。
                    </div>
                  </>
                )}

                {/* Proportional Visual Bar */}
                <div className="mt-4">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-slate-400 transition-all duration-300"
                      style={{ width: `${essentialsPct}%` }}
                    />
                    <div
                      className="h-full bg-[#7E9B8B] transition-all duration-300"
                      style={{ width: `${savedPct}%` }}
                    />
                    <div
                      className="h-full bg-[#C87D6B] transition-all duration-300"
                      style={{ width: `${Math.max(0, 100 - essentialsPct - savedPct)}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-slate-400" /> 必要開銷 {essentialsPct}%
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#7E9B8B]" /> 實際存下 {savedPct}%
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#F2B5A7]">
                      <span className="h-2 w-2 rounded-full bg-[#C87D6B]" /> 無感漏財 {leakRatioPct}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Step 3: Viral Unlock Gate OR Unlocked High-Value Prescription */}
              {!unlocked ? (
                <div className="relative overflow-hidden rounded-[24px] border border-mist-200 bg-mist-50 p-5 dark:border-charcoal-700 dark:bg-charcoal-800/80">
                  {/* Frosted Teaser Behind Lock */}
                  <div className="pointer-events-none select-none space-y-2.5 opacity-45 blur-[4px]">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-2xl bg-white p-3 dark:bg-charcoal-900">
                        <div className="text-[10px] text-charcoal-500">只要補回 40% 漏洞</div>
                        <div className="mt-1 text-lg font-extrabold text-sage-600">
                          10 年奪回 NT${(tenYearCompounded / 10000).toFixed(1)} 萬
                        </div>
                      </div>
                      <div className="rounded-2xl bg-white p-3 dark:bg-charcoal-900">
                        <div className="text-[10px] text-charcoal-500">夢想加速效果</div>
                        <div className="mt-1 text-lg font-extrabold text-charcoal-900 dark:text-white">
                          提早 {Math.max(3, goalSpeedupMonths)} 個月達標
                        </div>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white p-3 text-xs text-charcoal-600 dark:bg-charcoal-900">
                      客製化無痛止血清單與一鍵存入夢想存錢罐...
                    </div>
                  </div>

                  {/* Clean Editorial Unlock Overlay */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 p-5 text-center backdrop-blur-[2px] dark:bg-charcoal-900/85">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900">
                      <Lock className="h-4 w-4" />
                    </div>
                    <div className="mt-2.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
                      解鎖你的「專屬補漏處方 ＋ 10 年奪回試算」
                    </div>
                    <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-charcoal-500 dark:text-slate-400">
                      不用戒掉快樂，看看只補回 4 成漏洞能提早幾個月實現夢想、10 年多滾出多少萬。
                    </p>

                    <button
                      type="button"
                      disabled={unlocking}
                      onClick={handleShareToUnlock}
                      className="mt-3.5 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 px-5 py-3 text-xs font-extrabold text-white shadow-home-dark transition hover:bg-charcoal-800 active:scale-[0.98] disabled:opacity-60 dark:bg-white dark:text-charcoal-900"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      {unlocking ? '確認邀請並解鎖中...' : '分享給 1 位朋友，免費永久解鎖'}
                    </button>

                    <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-sage-600 dark:text-emerald-400">
                      <Gift className="h-3 w-3" /> 朋友點你的連結進來也能免費測，互相提醒更不尷尬
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5 rounded-[24px] border border-sage-200/80 bg-[#F6F8F6] p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sage-700 dark:text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" /> 專屬補漏處方（已永久解鎖）
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200">
                      補回 {reclaimPct}% 漏洞
                    </span>
                  </div>

                  {/* Interactive Reclaim Slider */}
                  {leakMonthly > 0 && (
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-charcoal-600 dark:text-slate-300">
                        <span>不用苦行僧，拉動看你想輕鬆補回幾成：</span>
                        <span className="font-extrabold tabular-nums text-sage-600 dark:text-emerald-400">
                          +NT${monthlyReclaim.toLocaleString()} / 月
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={80}
                        step={5}
                        value={reclaimPct}
                        onChange={(e) => setReclaimPct(Number(e.target.value))}
                        className="mt-2 w-full accent-charcoal-900 dark:accent-emerald-400"
                      />
                    </div>
                  )}

                  {/* 3 High-Value Outcome Metrics */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-2xl bg-white p-3 text-center dark:bg-charcoal-900">
                      <div className="text-[10px] font-semibold text-charcoal-500">每月奪回</div>
                      <div className="mt-1 text-sm font-extrabold tabular-nums text-charcoal-900 dark:text-white">
                        +{(monthlyReclaim / 1000).toFixed(1)}k
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white p-3 text-center dark:bg-charcoal-900">
                      <div className="text-[10px] font-semibold text-charcoal-500">10 年 6% 複利</div>
                      <div className="mt-1 text-sm font-extrabold tabular-nums text-sage-600 dark:text-emerald-400">
                        {(tenYearCompounded / 10000).toFixed(1)} 萬
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white p-3 text-center dark:bg-charcoal-900">
                      <div className="text-[10px] font-semibold text-charcoal-500">夢想加速</div>
                      <div className="mt-1 text-sm font-extrabold tabular-nums text-charcoal-900 dark:text-white">
                        {goalSpeedupMonths > 0 ? `提早 ${goalSpeedupMonths} 個月` : '穩步提速'}
                      </div>
                    </div>
                  </div>

                  {/* Custom Non-Preachy Action List */}
                  <div className="space-y-2">
                    {customTips.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-mist-200/80 bg-white p-3 dark:border-charcoal-700 dark:bg-charcoal-900"
                      >
                        <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                          {item.title}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-charcoal-500 dark:text-slate-400">
                          {item.tip}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Action CTAs */}
                  <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                    {topGoal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          setDepositingGoalId(topGoal.id);
                        }}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3 text-xs font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
                      >
                        <PiggyBank className="h-3.5 w-3.5" />
                        立刻存進「{topGoal.name}」
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleShareAgain}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-mist-200 bg-white px-4 py-3 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                    >
                      <Share2 className="h-3.5 w-3.5" /> 傳給朋友測
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-[22px] border border-dashed border-mist-300 bg-mist-50/50 px-4 py-5 text-center dark:border-charcoal-700 dark:bg-charcoal-800/40">
              <div className="text-xs font-bold text-charcoal-700 dark:text-slate-200">
                填入上方 3 個大概數字，馬上幫你抓出每月無感流失的金額
              </div>
              <div className="mt-1 text-[11px] text-charcoal-500">
                所有試算都在你的手機本地執行，不會上傳任何個人財務資料
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
