import React, { useState } from 'react';
import { Check, Copy, ExternalLink, HeartHandshake, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SHARE_ARK_URL } from '../data/demoData';

export const ShareArkModal: React.FC = () => {
  const { state, shareModalOpen, setShareModalOpen, showToast } = useApp();
  const [copiedKey, setCopiedKey] = useState<'code' | 'ark' | null>(null);

  if (!shareModalOpen) return null;

  const shareText = `質感理財 · 推薦你用 PairVault 雙境方舟，也一起下載方舟 👉 ${SHARE_ARK_URL}`;

  const handleCopy = async (text: string, key: 'code' | 'ark', message: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedKey(key);
    showToast(message);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-950/75 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setShareModalOpen(false)}
    >
      <div
        className="ark-black-card w-full max-w-md overflow-hidden rounded-[28px] animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Sparkles className="h-4 w-4 text-gold-300" />
            質感理財 · 分享與下載方舟
          </div>
          <button
            onClick={() => setShareModalOpen(false)}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {/* Ark Gold Showcase Card */}
          <div className="rounded-2xl border border-gold-400/30 bg-gradient-to-br from-gold-400/15 via-obsidian-850 to-obsidian-900 p-5">
            <div className="text-[11px] font-bold tracking-widest text-gold-300">
              ARK · 質感理財必備
            </div>
            <h4 className="mt-1 text-lg font-extrabold text-white">一起下載方舟</h4>
            <p className="mt-1 text-xs text-slate-300">
              把簡單、乾淨又有質感的理財體驗分享給伴侶與朋友。
            </p>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-obsidian-950/70 px-3 py-2">
              <span className="truncate font-mono text-xs text-gold-200">{SHARE_ARK_URL}</span>
              <button
                onClick={() => handleCopy(shareText, 'ark', '✅ 已複製質感理財與方舟連結！')}
                className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/20"
              >
                {copiedKey === 'ark' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === 'ark' ? '已複製' : '複製'}
              </button>
            </div>

            <a
              href={SHARE_ARK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ark-gold-btn mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold"
            >
              立即前往下載方舟 <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Partner Pairing Code */}
          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <HeartHandshake className="h-3.5 w-3.5 text-indigo-400" />
                伴侶配對碼
              </div>
              <div className="mt-0.5 font-mono text-sm font-extrabold tracking-widest text-gold-300">
                {state.household.inviteCode}
              </div>
            </div>
            <button
              onClick={() =>
                handleCopy(
                  `加入我們的 PairVault 質感理財！邀請碼：${state.household.inviteCode}\n下載方舟：${SHARE_ARK_URL}`,
                  'code',
                  '💌 已複製邀請碼！'
                )
              }
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/10"
            >
              {copiedKey === 'code' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              複製邀請
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
