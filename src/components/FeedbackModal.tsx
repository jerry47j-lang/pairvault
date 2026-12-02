import React, { useState } from 'react';
import { CheckCircle2, Copy, Mail, MessageSquare, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { playPebblePop, playSaveChime } from '../utils/soundFx';

const FEEDBACK_EMAIL = 'jerry47j@gmail.com';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${FEEDBACK_EMAIL}`;

type FeedbackTag = '遇到問題' | '許願功能' | '使用心得';

const TAGS: { id: FeedbackTag; label: string; placeholder: string }[] = [
  {
    id: '遇到問題',
    label: '遇到問題',
    placeholder: '例如：某個金額欄位不好輸入、手機畫面跑版，或哪個按鈕點了沒反應...',
  },
  {
    id: '許願功能',
    label: '許願功能',
    placeholder: '例如：希望多一個功能、想要某種分類或報表，任何想法都可以寫...',
  },
  {
    id: '使用心得',
    label: '使用心得',
    placeholder: '用起來哪裡最喜歡、哪裡覺得可以更順手？一句話就很棒！',
  },
];

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ open, onClose }) => {
  const { state, showToast } = useApp();
  const [tag, setTag] = useState<FeedbackTag>('遇到問題');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  if (!open) return null;

  const activeTagObj = TAGS.find((t) => t.id === tag) ?? TAGS[0];

  const buildPlainText = () =>
    `【質感理財 · PairVault 用戶回饋】\n類型：${tag}\n內容：${message.trim()}\n聯絡方式：${
      contact.trim() || '未填寫'
    }\n模式：${state.household.isSoloMode ? '個人模式' : '家庭/伴侶模式'}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || submitting) return;
    setSubmitting(true);
    setFallbackMode(false);

    try {
      const res = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `[質感理財回饋] ${tag} - ${message.trim().slice(0, 24)}`,
          _captcha: 'false',
          類型: tag,
          回饋內容: message.trim(),
          聯絡方式: contact.trim() || '未提供',
          使用模式: state.household.isSoloMode ? '個人空間' : '雙人/家庭空間',
          裝置資訊: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 120) : '',
        }),
      });

      if (res.ok) {
        playSaveChime();
        setSubmitted(true);
        showToast('已送出回饋，感謝你的建議！');
      } else {
        setFallbackMode(true);
      }
    } catch {
      setFallbackMode(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyFallback = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainText());
      playSaveChime();
      showToast('已複製回饋內容');
    } catch {
      showToast('請直接點下方開啟信箱寄送');
    }
  };

  const handleReset = () => {
    setMessage('');
    setContact('');
    setSubmitted(false);
    setFallbackMode(false);
  };

  const mailtoHref = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(
    `[質感理財回饋] ${tag}`
  )}&body=${encodeURIComponent(buildPlainText())}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/55 p-4 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[30px] border border-mist-200 bg-white shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-mist-200 px-6 py-4 dark:border-charcoal-800">
          <div className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900 dark:text-white">
            <MessageSquare className="h-4 w-4 text-sage-600" />
            意見回饋專區
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-charcoal-500 hover:bg-mist-100 dark:hover:bg-charcoal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="py-5 text-center animate-fade-in">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-100 text-sage-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-extrabold text-charcoal-900 dark:text-white">
                收到了，非常感謝你！
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-charcoal-500 dark:text-slate-400">
                你的訊息已直接送到開發者信箱，我們會親自看每一則建議，讓「質感理財」越用越順手。
              </p>
              <div className="mt-5 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl border border-mist-200 bg-mist-50 px-4 py-2 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
                >
                  再寫一則
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-charcoal-900 px-5 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                >
                  回到 App
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
                遇到卡卡的地方，或有想要的功能？花 10 秒留一句話，會直接寄給開發者本人。
              </p>

              {/* Step 1: Tag selector */}
              <div className="grid grid-cols-3 gap-2">
                {TAGS.map((t, idx) => {
                  const active = tag === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        playPebblePop(idx);
                        setTag(t.id);
                      }}
                      className={`rounded-2xl border py-2.5 text-xs font-extrabold transition ${
                        active
                          ? 'border-charcoal-900 bg-charcoal-900 text-white dark:border-white dark:bg-white dark:text-charcoal-900'
                          : 'border-mist-200 bg-mist-50 text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-300'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Step 2: One-sentence input */}
              <div>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  required
                  placeholder={activeTagObj.placeholder}
                  className="w-full resize-none rounded-2xl border border-mist-200 bg-mist-50 p-3.5 text-xs leading-relaxed text-charcoal-900 outline-none focus:border-charcoal-900 focus:bg-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white dark:focus:border-white"
                />
              </div>

              <div>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="想收到回覆可留 Email 或稱呼（完全選填）"
                  className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-xs text-charcoal-900 outline-none focus:border-charcoal-900 focus:bg-white dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
                />
              </div>

              {fallbackMode && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-[11px] leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <div className="font-bold">目前網路或直寄服務暫時忙碌，你可以改用下方方式傳給我們：</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1 rounded-lg bg-charcoal-900 px-3 py-1.5 text-[11px] font-extrabold text-white dark:bg-white dark:text-charcoal-900"
                    >
                      <Mail className="h-3 w-3" /> 用信箱寄出
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyFallback}
                      className="inline-flex items-center gap-1 rounded-lg border border-mist-300 bg-white px-3 py-1.5 text-[11px] font-bold text-charcoal-800"
                    >
                      <Copy className="h-3 w-3" /> 複製內容
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={!message.trim() || submitting}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-charcoal-900 py-3.5 text-sm font-extrabold text-white transition hover:bg-charcoal-800 disabled:opacity-40 dark:bg-white dark:text-charcoal-900"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? '傳送中...' : '送出回饋'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
