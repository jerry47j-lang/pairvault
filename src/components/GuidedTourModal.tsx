import React from 'react';
import { Award, CheckCircle2, Sparkles, TrendingUp, Wallet, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * "為什麼這套 App 值得你喜愛？" — Clear, heartfelt Anti-OCD Philosophy Showcase
 */
export const GuidedTourModal: React.FC = () => {
  const { tourOpen, setTourOpen, setPaydayModalOpen, setCheckInModalOpen } = useApp();

  if (!tourOpen) return null;

  const pillars = [
    {
      icon: Wallet,
      title: '1. 發薪先存，剩下隨便花',
      desc: '發薪日把要存的錢先撥進夢想與共同池，剩下的生活費完全不用天天記帳、零罪惡感。',
      actionLabel: '試試發薪先存',
      action: () => {
        setTourOpen(false);
        setPaydayModalOpen(true);
      },
    },
    {
      icon: Sparkles,
      title: '2. 月底 30 秒盤點 ＋ 一鍵隨它去',
      desc: '瞄一眼網銀更新最新餘額就好！差幾百元對不上？一鍵歸為「日常小確幸」，徹底治癒記帳強迫症。',
      actionLabel: '試試 30 秒對齊',
      action: () => {
        setTourOpen(false);
        setCheckInModalOpen(true);
      },
    },
    {
      icon: TrendingUp,
      title: '3. 不是 AA 算計，是一起變有錢',
      desc: '「自己」守住隱私、「我們家」看見共同成長。平常只記大筆開銷，焦點放在每月資產多存了多少。',
    },
    {
      icon: Award,
      title: '4. 夢想達標進「回憶牆」或轉資產',
      desc: '存到 100% 不會卡住！可以慶祝實現收進回憶牆，或直接轉成長期資產繼續滾雪球。',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setTourOpen(false)}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[32px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-36 w-full overflow-hidden">
          <img src="./guide-spaces.jpg" alt="質感理財哲學" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/75 via-charcoal-950/20 to-transparent" />
          <button
            onClick={() => setTourOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/85 p-1.5 text-charcoal-900"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="absolute bottom-4 left-6 text-white">
            <div className="text-[11px] font-bold text-mist-200">質感理財 · 為什麼越用越輕鬆</div>
            <h3 className="text-lg font-extrabold">打破記帳強迫症的 4 個設計</h3>
          </div>
        </div>

        <div className="space-y-3 p-6">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="flex items-start gap-3.5 rounded-2xl border border-mist-200 bg-mist-50/80 p-4 dark:border-charcoal-700 dark:bg-charcoal-800/70"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                    {p.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-charcoal-600 dark:text-slate-300">
                    {p.desc}
                  </p>
                  {p.action && (
                    <button
                      onClick={p.action}
                      className="mt-2 rounded-lg bg-charcoal-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
                    >
                      {p.actionLabel} →
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <button
            onClick={() => setTourOpen(false)}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3 text-xs font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
          >
            <CheckCircle2 className="h-4 w-4" /> 我懂了，回到我的空間
          </button>
        </div>
      </div>
    </div>
  );
};
