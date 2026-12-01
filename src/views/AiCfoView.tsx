import React, { useEffect, useRef, useState } from 'react';
import { Bot, Copy, ExternalLink, KeyRound, Send, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { askAiCfo } from '../utils/aiCfo';
import { SHARE_ARK_URL } from '../data/demoData';
import { RichText } from '../components/RichText';

interface ChatMsg {
  id: string;
  role: 'assistant' | 'user';
  content: string;
}

const QUICK_PROMPTS = [
  '產生 12 月伴侶溫柔財務月報',
  '這個月我們哪裡花最多？',
  '檢查有沒有漲價訂閱',
  '幾年後存到 1,000 萬？',
];

export const AiCfoView: React.FC = () => {
  const { state, setActiveTab, showToast } = useApp();
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        '你好，我是你的 **質感理財 AI 理財師** 🌿\n點下方一鍵提問，馬上產生溫和客觀的本月回顧與省錢小建議。',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const sendQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, role: 'user', content: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const reply = await askAiCfo(trimmed, state);
      setMessages((prev) => [
        ...prev,
        { id: `a_${Date.now()}`, role: 'assistant', content: reply },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyReport = async (text: string) => {
    const plain = text.replace(/\*\*/g, '');
    const shareable = `${plain}\n\n— PairVault 質感理財｜一起下載方舟：${SHARE_ARK_URL}`;
    try {
      await navigator.clipboard.writeText(shareable);
    } catch {
      // ignore
    }
    showToast('💌 已複製月報與方舟連結');
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 animate-fade-in">
      <div className="home-card flex h-[590px] flex-col overflow-hidden rounded-[28px] lg:col-span-8">
        <div className="flex items-center justify-between border-b border-mist-200 px-5 py-3.5 dark:border-charcoal-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mist-100 text-charcoal-800 dark:bg-charcoal-800 dark:text-white">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                AI 溫柔理財師
              </div>
              <div className="text-[11px] text-charcoal-500">
                {state.aiSettings.provider === 'local_smart'
                  ? '本機隱私計算（免金鑰直接用）'
                  : `${state.aiSettings.provider.toUpperCase()} 自訂金鑰`}
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('settings')}
            className="inline-flex items-center gap-1 rounded-xl border border-mist-200 bg-mist-50 px-3 py-1.5 text-xs font-bold text-charcoal-700 hover:bg-mist-100 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
          >
            <KeyRound className="h-3.5 w-3.5" /> 進階金鑰
          </button>
        </div>

        <div className="flex-1 space-y-3.5 overflow-y-auto p-5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm ${
                  m.role === 'user'
                    ? 'bg-charcoal-900 font-semibold text-white dark:bg-white dark:text-charcoal-900'
                    : 'border border-mist-200 bg-mist-50 text-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-100'
                }`}
              >
                {m.role === 'assistant' ? <RichText text={m.content} /> : m.content}
              </div>
              {m.role === 'assistant' && m.id !== 'welcome' && (
                <button
                  onClick={() => handleCopyReport(m.content)}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-charcoal-500 hover:text-charcoal-900 dark:text-slate-400"
                >
                  <Copy className="h-3 w-3" /> 複製分享給家人 / 伴侶
                </button>
              )}
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-mist-100 px-4 py-2.5 text-xs font-semibold text-charcoal-600 dark:bg-charcoal-800 dark:text-slate-300">
              <Sparkles className="h-3.5 w-3.5 animate-spin" /> 整理中...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-mist-200 p-4 dark:border-charcoal-800">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendQuestion(q)}
                className="rounded-full border border-mist-200 bg-mist-50 px-3 py-1 text-[11px] font-bold text-charcoal-700 transition hover:border-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendQuestion(input)}
              placeholder="輸入任何財務問題..."
              className="flex-1 rounded-2xl border border-mist-200 bg-mist-50 px-4 py-2.5 text-sm text-charcoal-900 outline-none focus:border-charcoal-700 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            />
            <button
              onClick={() => sendQuestion(input)}
              disabled={loading}
              className="inline-flex items-center justify-center rounded-2xl bg-charcoal-900 px-4 py-2.5 text-white hover:bg-charcoal-800 disabled:opacity-50 dark:bg-white dark:text-charcoal-900"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4 lg:col-span-4">
        <div className="home-card rounded-[28px] p-5">
          <h4 className="text-sm font-extrabold text-charcoal-900 dark:text-white">
            安心隱私說明
          </h4>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
            <li>• 免月費訂閱、不推銷金融商品。</li>
            <li>• 預設全部計算在瀏覽器本機完成，資料不外流。</li>
            <li>• 進階用戶可到設定填入自己的 Gemini / OpenAI 金鑰。</li>
          </ul>
        </div>

        <div className="charcoal-card rounded-[28px] p-5">
          <div className="text-[11px] font-bold tracking-widest text-mist-300">質感理財</div>
          <h4 className="mt-1 text-base font-extrabold text-white">一起下載方舟</h4>
          <p className="mt-1 text-xs text-slate-300">
            把舒適、簡單的理財方式分享給在意的人。
          </p>
          <a
            href={SHARE_ARK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-xs font-extrabold text-charcoal-900 hover:bg-mist-100"
          >
            前往下載方舟 <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
