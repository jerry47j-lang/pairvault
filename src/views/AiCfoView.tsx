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
        '你好，我是你們的 **質感理財 AI 財務長** ✨\n點下方一鍵提問，立即產出不指責伴侶的溫柔月報與現金流健檢。',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll smoothly whenever messages update (Fixes QA Bug #2!)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const sendQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMsg = { id: `u_${Date.now()}`, role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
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
    showToast('💌 已複製月報與方舟連結！');
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 animate-fade-in">
      <div className="ark-glass flex h-[600px] flex-col overflow-hidden rounded-[28px] lg:col-span-8">
        <div className="flex items-center justify-between border-b border-slate-200/50 px-5 py-3.5 dark:border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400/15 text-amber-600 dark:text-gold-300">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                質感理財 AI 財務長
              </div>
              <div className="text-[11px] text-slate-400">
                {state.aiSettings.provider === 'local_smart'
                  ? '🟢 本機隱私引擎'
                  : `✨ ${state.aiSettings.provider.toUpperCase()} BYOK`}
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('settings')}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200/70 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-gold-400 dark:border-white/10 dark:text-slate-300"
          >
            <KeyRound className="h-3.5 w-3.5" /> BYOK 金鑰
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
                    ? 'ark-gold-btn font-bold'
                    : 'border border-slate-200/60 bg-slate-50 text-slate-800 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-100'
                }`}
              >
                {m.role === 'assistant' ? <RichText text={m.content} /> : m.content}
              </div>
              {m.role === 'assistant' && m.id !== 'welcome' && (
                <button
                  onClick={() => handleCopyReport(m.content)}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-gold-400"
                >
                  <Copy className="h-3 w-3" /> 複製分享給伴侶
                </button>
              )}
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-400">
              <Sparkles className="h-3.5 w-3.5 animate-spin text-gold-400" /> 分析中...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-200/50 p-4 dark:border-white/[0.06]">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendQuestion(q)}
                className="rounded-full border border-slate-200/80 bg-white px-3 py-1 text-[11px] font-bold text-slate-600 transition hover:border-gold-400 hover:text-amber-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:text-gold-300"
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
              placeholder="問問財務長..."
              className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-gold-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
            <button
              onClick={() => sendQuestion(input)}
              disabled={loading}
              className="ark-gold-btn inline-flex items-center justify-center rounded-2xl px-4 py-2.5 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Right Compact Side Card */}
      <div className="space-y-4 lg:col-span-4">
        <div className="ark-glass rounded-[28px] p-5">
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
            為什麼用 BYOK？
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-slate-500 dark:text-slate-300">
            <li>• <strong className="text-slate-900 dark:text-white">零訂閱費</strong>：開源免費，不綁年費。</li>
            <li>• <strong className="text-slate-900 dark:text-white">隱私直連</strong>：資料不經第三方中轉。</li>
            <li>• <strong className="text-slate-900 dark:text-white">免金鑰可用</strong>：內建本機智慧運算。</li>
          </ul>
        </div>

        <div className="ark-black-card rounded-[28px] p-5 text-white">
          <div className="text-[11px] font-bold tracking-widest text-gold-300">ARK · 質感理財</div>
          <h4 className="mt-1 text-base font-extrabold">一起下載方舟</h4>
          <p className="mt-1 text-xs text-slate-400">
            把質感理財帶進日常，與伴侶一起航向財務自由。
          </p>
          <a
            href={SHARE_ARK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ark-gold-btn mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold"
          >
            前往下載方舟 <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
