import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  PiggyBank,
  Sparkles,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * 5th-Grader-Friendly 3-Page Interactive Guide ("怎麼用")
 * One clear concept per page, concrete everyday examples, zero finance jargon!
 */
export const GuidedTourModal: React.FC = () => {
  const { tourOpen, setTourOpen, setCheckInModalOpen, reopenOnboarding } = useApp();
  const [page, setPage] = useState<0 | 1 | 2>(0);

  if (!tourOpen) return null;

  const handleClose = () => {
    setPage(0);
    setTourOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in"
      onClick={handleClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[32px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Stone-Paper Editorial Top Banner (Zero Muddy Dark Scrim!) */}
        <div className="relative border-b border-mist-200/80 bg-[#F6F5F1] px-6 pb-4 pt-5 dark:border-charcoal-800 dark:bg-charcoal-800">
          <button
            onClick={handleClose}
            aria-label="關閉教學"
            className="absolute right-4 top-4 rounded-full bg-white p-1.5 text-charcoal-700 shadow-sm hover:bg-mist-100 dark:bg-charcoal-900 dark:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex h-28 items-center justify-center">
            <img
              src={page === 0 ? './lineart-duo.png' : page === 1 ? './lineart-notebook.png' : './lineart-savings.png'}
              alt="新手教學"
              className="h-24 w-auto object-contain transition-all duration-300 dark:invert"
            />
          </div>
          <div className="mt-2">
            <div className="text-[11px] font-bold text-sage-600 dark:text-emerald-400">
              1 分鐘看懂怎麼用（第 {page + 1} / 3 頁）
            </div>
            <h3 className="mt-0.5 text-base font-extrabold text-charcoal-900 dark:text-white">
              {page === 0 && '「自己」和「我們家」差在哪？'}
              {page === 1 && '不用天天記帳，只要做 2 件事'}
              {page === 2 && '平常怎麼把小錢變成夢想？'}
            </h3>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* PAGE 1 */}
          {page === 0 && (
            <div className="space-y-3.5">
              <p className="text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
                畫面上方可以切換 <strong className="text-charcoal-900 dark:text-white">「自己」</strong> 和 <strong className="text-charcoal-900 dark:text-white">「我們家」</strong>，就像你同時有兩個分開的錢包：
              </p>

              <div className="rounded-2xl border border-mist-200 bg-mist-50 p-4 dark:border-charcoal-700 dark:bg-charcoal-800/70">
                <div className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900">
                    <User className="h-3.5 w-3.5" />
                  </span>
                  「自己」＝ 你的私人小錢包
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs text-charcoal-600 dark:text-slate-300">
                  <li>• <strong>放什麼</strong>：自己的薪水、私房錢、買衣服、喝咖啡</li>
                  <li>• <strong>有什麼好處</strong>：<strong>完全保密！</strong>另一半看不到，想買什麼都沒壓力。</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-sage-200 bg-sage-100/50 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                <div className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-sage-600 text-white">
                    <Home className="h-3.5 w-3.5" />
                  </span>
                  「我們家」＝ 兩個人一起用的公用存錢筒
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs text-charcoal-600 dark:text-slate-300">
                  <li>• <strong>放什麼</strong>：房租、水電、買菜、一起存的出國或買房錢</li>
                  <li>• <strong>有什麼好處</strong>：兩個人都看得到存款變多，不用每次吃飯都在算誰欠誰。</li>
                </ul>
              </div>

              <p className="rounded-xl bg-mist-100/80 px-3.5 py-2 text-[11px] text-charcoal-600 dark:bg-charcoal-800 dark:text-slate-300">
                💡 如果你目前是一個人用，只用 <strong>「自己」</strong> 就很夠用了，未來有伴侶或家人再一起用！
              </p>
            </div>
          )}

          {/* PAGE 2 */}
          {page === 1 && (
            <div className="space-y-3.5">
              <p className="text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
                很多記帳 App 讓人三天就放棄，是因為買瓶 25 元的水都要記。在這裡，你<strong>不需要天天記帳</strong>，只要做這兩件事：
              </p>

              <div className="rounded-2xl border border-mist-200 bg-mist-50 p-4 dark:border-charcoal-700 dark:bg-charcoal-800/70">
                <div className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                  <Wallet className="h-4 w-4 text-sage-600" />
                  第 1 件事：領薪水時「發薪日分配」
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
                  例如領到 <strong>50,000 元</strong>，先把 <strong>10,000 元</strong>放進夢想、<strong>15,000 元</strong>留給家用。
                  <br />
                  剩下的 <strong>25,000 元想吃什麼、買什麼都隨便花</strong>，完全不用記帳也沒罪惡感！
                </p>
              </div>

              <div className="rounded-2xl border border-mist-200 bg-mist-50 p-4 dark:border-charcoal-700 dark:bg-charcoal-800/70">
                <div className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
                  <Sparkles className="h-4 w-4 text-sage-600" />
                  第 2 件事：月底「更新目前餘額」
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
                  就像打開存錢筒數一下現在剩多少。只要瞄一眼網銀，把 App 裡的數字<strong>直接改成現在的真實餘額覆蓋過去</strong>就好，完全不會弄亂本月收入！
                </p>
              </div>
            </div>
          )}

          {/* PAGE 3 */}
          {page === 2 && (
            <div className="space-y-3.5">
              <p className="text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
                平常打開這個 App，不是為了檢討自己花太多，而是看著夢想越來越近：
              </p>

              <div className="space-y-2.5">
                <div className="rounded-2xl border border-mist-200 bg-mist-50 p-3.5 dark:border-charcoal-700 dark:bg-charcoal-800/70">
                  <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                    🧋 今天少買一杯飲料？點一下直接存進夢想
                  </div>
                  <p className="mt-1 text-xs text-charcoal-600 dark:text-slate-300">
                    在首頁「夢想存錢罐」下方，點一下「少喝一杯飲料 +$65」或「自己煮省一餐 +$150」，省下的小錢立刻變成夢想進度！
                  </p>
                </div>

                <div className="rounded-2xl border border-mist-200 bg-mist-50 p-3.5 dark:border-charcoal-700 dark:bg-charcoal-800/70">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-charcoal-900 dark:text-white">
                    <PiggyBank className="h-3.5 w-3.5 text-sage-600" /> 手邊不管剩 800 元還是 3,000 元都能存
                  </div>
                  <p className="mt-1 text-xs text-charcoal-600 dark:text-slate-300">
                    點夢想卡片上的<strong>「存錢進去」</strong>，想存多少自己打數字，沒有金額限制。
                  </p>
                </div>

                <div className="rounded-2xl border border-mist-200 bg-mist-50 p-3.5 dark:border-charcoal-700 dark:bg-charcoal-800/70">
                  <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                    🎉 存到 100% 達標後呢？
                  </div>
                  <p className="mt-1 text-xs text-charcoal-600 dark:text-slate-300">
                    你可以慶祝實現並收進「夢想回憶牆」，也可以直接轉成銀行正式存款繼續長大！
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step Dots */}
          <div className="mt-5 flex items-center justify-center gap-1.5">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                onClick={() => setPage(idx as 0 | 1 | 2)}
                aria-label={`第 ${idx + 1} 頁`}
                className={`h-2 rounded-full transition-all ${
                  page === idx
                    ? 'w-6 bg-charcoal-900 dark:bg-white'
                    : 'w-2 bg-mist-300 dark:bg-charcoal-700'
                }`}
              />
            ))}
          </div>

          {/* Navigation Buttons */}
          <div className="mt-4 flex items-center gap-2">
            {page > 0 && (
              <button
                onClick={() => setPage((p) => (p - 1) as 0 | 1 | 2)}
                className="inline-flex items-center justify-center gap-1 rounded-2xl border border-mist-200 bg-mist-50 px-4 py-3 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> 上一頁
              </button>
            )}

            {page < 2 ? (
              <button
                onClick={() => setPage((p) => (p + 1) as 0 | 1 | 2)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3 text-xs font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                下一頁 <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                onClick={handleClose}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3 text-xs font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                <CheckCircle2 className="h-4 w-4" /> 我懂了，開始使用！
              </button>
            )}
          </div>

          {page === 1 && (
            <button
              onClick={() => {
                handleClose();
                setCheckInModalOpen(true);
              }}
              className="mt-2.5 w-full text-center text-[11px] font-bold text-sage-600 hover:underline dark:text-emerald-400"
            >
              現在就試試「更新目前餘額」→
            </button>
          )}

          {page === 2 && (
            <button
              onClick={() => {
                handleClose();
                reopenOnboarding();
              }}
              className="mt-2.5 w-full text-center text-[11px] font-bold text-charcoal-500 underline hover:text-charcoal-900 dark:text-slate-400"
            >
              想重新體驗「邊聊邊設定」引導流程？點這裡 →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
