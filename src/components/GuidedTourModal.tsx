import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const TOUR_STEPS = [
  {
    step: '01',
    title: '兩個剛剛好的口袋：自己 × 家',
    subtitle: '單身能用，有伴侶或家人更順手',
    desc: '上方「👤 自己」只給你自己看（私房錢、個人投資、驚喜禮物別人絕對看不到）；「🏠 家（共享）」則放跟伴侶或家人一起管的房租、生活費與旅遊基金。',
    image: './guide-spaces.jpg',
    fallbackImage: './home-hero.jpg',
    tip: '隨時點擊上方膠囊即可一秒切換，畫面底色也會溫柔變換，絕不記錯帳。',
  },
  {
    step: '02',
    title: '3 秒輕鬆記帳，事後也能一鍵轉給家',
    subtitle: '免綁銀行帳密，零資安焦慮',
    desc: '點一下「＋ 記一筆」直接輸入金額就完成。如果平常習慣記在「👤 自己」，後來發現是幫家裡買的日用品，在帳本按一下「↗ 轉到家」就能自動計入分帳！',
    image: './home-hero.jpg',
    fallbackImage: './home-hero.jpg',
    tip: '內建簡易 + / - 計算機，也支援直接說一句話或拍收據讓 AI 幫你填好。',
  },
  {
    step: '03',
    title: '看見金錢流向與自由倒數',
    subtitle: '質感理財，不是斤斤計較，而是安心生活',
    desc: '不用看複雜報表——首頁幫你算好「本月還能安心花」與「自由倒數」，到「金錢流向」一眼看懂錢都去哪了，還能追蹤 1–12 月配息日曆與共同夢想罐。',
    image: './dreams-hero.jpg',
    fallbackImage: './dreams-hero.jpg',
    tip: '隨時點右上角「？」都能再次打開這份 3 步導覽喔！',
  },
];

export const GuidedTourModal: React.FC = () => {
  const { tourOpen, setTourOpen, setActiveView, showToast } = useApp();
  const [idx, setIdx] = useState(0);

  if (!tourOpen) return null;

  const current = TOUR_STEPS[idx];
  const isLast = idx === TOUR_STEPS.length - 1;

  const handleFinish = () => {
    setTourOpen(false);
    setIdx(0);
    setActiveView('shared');
    showToast('🌿 歡迎回家！試著點上方切換「自己 / 家」或按「＋ 記一筆」吧');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in"
      onClick={() => setTourOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-[32px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Editorial Illustration Header */}
        <div className="relative h-48 w-full overflow-hidden bg-mist-100 sm:h-52">
          <img
            src={current.image}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = current.fallbackImage;
            }}
            alt={current.title}
            className="h-full w-full object-cover transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/60 via-transparent to-transparent" />

          <button
            onClick={() => setTourOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/85 p-1.5 text-charcoal-800 backdrop-blur hover:bg-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 left-5 flex items-center gap-2">
            <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-extrabold text-charcoal-900 backdrop-blur">
              新手導覽 {current.step} / 03
            </span>
          </div>
        </div>

        {/* Copy Body */}
        <div className="p-6 sm:p-7">
          <div className="text-xs font-bold text-sage-600 dark:text-emerald-400">
            {current.subtitle}
          </div>
          <h3 className="mt-1 text-xl font-extrabold tracking-tight text-charcoal-900 dark:text-white">
            {current.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-charcoal-600 dark:text-slate-300">
            {current.desc}
          </p>

          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-mist-100 px-3.5 py-2.5 text-xs text-charcoal-700 dark:bg-charcoal-800 dark:text-slate-300">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-600 dark:text-emerald-400" />
            <span>{current.tip}</span>
          </div>

          {/* Step Dots + Controls */}
          <div className="mt-6 flex items-center justify-between">
            <div className="flex gap-1.5">
              {TOUR_STEPS.map((s, i) => (
                <button
                  key={s.step}
                  onClick={() => setIdx(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === idx
                      ? 'w-7 bg-charcoal-900 dark:bg-white'
                      : 'w-2 bg-mist-300 dark:bg-charcoal-700'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {idx > 0 && (
                <button
                  onClick={() => setIdx((i) => i - 1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-mist-200 px-3.5 py-2 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:text-slate-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> 上一步
                </button>
              )}

              {isLast ? (
                <button
                  onClick={handleFinish}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal-900 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
                >
                  <CheckCircle2 className="h-4 w-4" /> 我懂了，開始使用
                </button>
              ) : (
                <button
                  onClick={() => setIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal-900 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
                >
                  下一步 <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
