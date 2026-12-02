import React from 'react';
import { Home, Zap, CreditCard, Sparkles } from 'lucide-react';

interface ServiceBadgeProps {
  name: string;
  className?: string;
}

/**
 * Renders crisp, authentic brand SVG marks for popular everyday subscriptions
 * (Netflix, Spotify, iCloud+, YouTube, Disney+, Telecom) and refined monochrome
 * architectural icons for utilities/rent — completely replacing raw emojis.
 */
export const ServiceBadge: React.FC<ServiceBadgeProps> = ({ name, className = 'h-10 w-10' }) => {
  const lower = name.toLowerCase();

  if (lower.includes('netflix')) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-[#141414] shadow-sm ${className}`}
        aria-label="Netflix"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path d="M6.5 3h3.2l4.6 12.6V3h3.2v18h-3.1L9.7 8.4V21H6.5V3z" fill="#E50914" />
        </svg>
      </div>
    );
  }

  if (lower.includes('spotify')) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-[#191414] shadow-sm ${className}`}
        aria-label="Spotify"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#1DB954" />
          <path
            d="M7.8 9.9c2.7-.8 6.1-.6 8.5.7M8.5 12.8c2.2-.6 4.9-.4 6.9.6M9.2 15.5c1.7-.4 3.8-.3 5.4.5"
            stroke="#191414"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (lower.includes('youtube')) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-[#FF0000] shadow-sm ${className}`}
        aria-label="YouTube"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path d="M10 8.5l6 3.5-6 3.5v-7z" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  if (lower.includes('icloud') || lower.includes('apple')) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-[#EBF3FE] text-[#2563EB] dark:bg-[#1E293B] dark:text-[#60A5FA] ${className}`}
        aria-label="iCloud+"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
          <path d="M7.5 18h9.2a4.3 4.3 0 0 0 .8-8.5A5.8 5.8 0 0 0 6.3 8.1 4.5 4.5 0 0 0 7.5 18z" />
        </svg>
      </div>
    );
  }

  if (lower.includes('中華電信') || lower.includes('電信') || lower.includes('光世代') || lower.includes('網路') || lower.includes('wifi')) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl border border-mist-200 bg-mist-100 text-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200 ${className}`}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
          <path d="M10.5 5.5h3" />
          <circle cx="12" cy="18" r="0.8" fill="currentColor" />
        </svg>
      </div>
    );
  }

  if (lower.includes('房租') || lower.includes('房貸') || lower.includes('管理費')) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 ${className}`}
      >
        <Home className="h-4 w-4" />
      </div>
    );
  }

  if (lower.includes('電費') || lower.includes('水費') || lower.includes('台電')) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-mist-100 text-charcoal-800 dark:bg-charcoal-800 dark:text-slate-200 ${className}`}
      >
        <Zap className="h-4 w-4" />
      </div>
    );
  }

  if (lower.includes('google') || lower.includes('ai') || lower.includes('chatgpt')) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-mist-100 text-charcoal-800 dark:bg-charcoal-800 dark:text-slate-200 ${className}`}
      >
        <Sparkles className="h-4 w-4" />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-2xl bg-mist-100 text-charcoal-700 dark:bg-charcoal-800 dark:text-slate-200 ${className}`}
    >
      <CreditCard className="h-4 w-4" />
    </div>
  );
};
