import React, { useState } from 'react';
import { Check, Copy, ExternalLink, HeartHandshake, Share2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SHARE_ARK_URL } from '../data/demoData';

export const ShareArkModal: React.FC = () => {
  const { state, shareModalOpen, setShareModalOpen, showToast } = useApp();
  const [copiedKey, setCopiedKey] = useState<'code' | 'ark' | null>(null);

  if (!shareModalOpen) return null;

  const shareText = `質感理財 · 推薦你用這個超舒適的雙口袋理財空間，也一起下載方舟 👉 ${SHARE_ARK_URL}`;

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/50 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setShareModalOpen(false)}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[30px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-mist-200 px-6 py-4 dark:border-charcoal-800">
          <div className="flex items-center gap-2 text-sm font-bold text-charcoal-900 dark:text-white">
            <Share2 className="h-4 w-4 text-charcoal-600 dark:text-slate-300" />
            分享邀請給朋友與家人
          </div>
          <button
            onClick={() => setShareModalOpen(false)}
            className="rounded-full p-1 text-charcoal-500 hover:bg-mist-100 dark:hover:bg-charcoal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="charcoal-card rounded-2xl p-5">
            <div className="text-[11px] font-bold tracking-widest text-mist-300">
              質感理財 · 好友分享
            </div>
            <h4 className="mt-1 text-lg font-extrabold text-white">把質感理財與方舟分享給朋友</h4>
            <p className="mt-1 text-xs text-slate-300">
              複製下方推薦連結傳給伴侶或好友，一起下載方舟、輕鬆理財。
            </p>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-white/10 px-3 py-2">
              <span className="truncate font-mono text-xs text-mist-100">{SHARE_ARK_URL}</span>
              <button
                onClick={() => handleCopy(shareText, 'ark', '✅ 已複製推薦文案與方舟連結')}
                className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-charcoal-900 hover:bg-mist-100"
              >
                {copiedKey === 'ark' ? <Check className="h-3.5 w-3.5 text-sage-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === 'ark' ? '已複製' : '複製'}
              </button>
            </div>

            <a
              href={SHARE_ARK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-xs font-extrabold text-charcoal-900 hover:bg-mist-100"
            >
              立即前往下載方舟 <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 dark:border-charcoal-700 dark:bg-charcoal-800">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal-700 dark:text-slate-200">
                <HeartHandshake className="h-3.5 w-3.5 text-sage-600" />
                家人 / 伴侶配對碼
              </div>
              <div className="mt-0.5 font-mono text-sm font-extrabold tracking-widest text-charcoal-900 dark:text-white">
                {state.household.inviteCode}
              </div>
            </div>
            <button
              onClick={() =>
                handleCopy(
                  `加入我們的質感理財空間！邀請碼：${state.household.inviteCode}\n下載方舟：${SHARE_ARK_URL}`,
                  'code',
                  '💌 已複製配對邀請碼'
                )
              }
              className="inline-flex items-center gap-1 rounded-xl border border-mist-300 bg-white px-3 py-1.5 text-xs font-bold text-charcoal-800 hover:bg-mist-100 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-white"
            >
              {copiedKey === 'code' ? <Check className="h-3.5 w-3.5 text-sage-600" /> : <Copy className="h-3.5 w-3.5" />}
              複製邀請
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
