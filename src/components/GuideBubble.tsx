import React from 'react';
import { X } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface GuideBubbleProps {
  message: React.ReactNode;
  subtext?: string;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}

/**
 * Soft Japanese Editorial Speech Bubble ("溫柔小管家對話氣泡")
 * Refined stone-gray rounded bubble with subtle speech tail and BrandMark avatar.
 * Warm, approachable, zero cartoonish clutter.
 */
export const GuideBubble: React.FC<GuideBubbleProps> = ({
  message,
  subtext,
  onDismiss,
  dismissLabel,
  className = '',
}) => {
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-mist-200 bg-white shadow-sm dark:border-charcoal-700 dark:bg-charcoal-800">
        <BrandMark className="h-6 w-6" />
      </div>

      <div className="relative flex-1 rounded-2xl rounded-tl-md border border-mist-200 bg-mist-50/95 px-4 py-3 text-left shadow-sm dark:border-charcoal-700 dark:bg-charcoal-800/90">
        <div className="flex items-start justify-between gap-2">
          <div className="text-xs leading-relaxed text-charcoal-800 dark:text-slate-100">
            {message}
          </div>
          {onDismiss && !dismissLabel && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="關閉提示"
              className="shrink-0 rounded-full p-0.5 text-charcoal-400 hover:bg-mist-200/70 hover:text-charcoal-900 dark:hover:bg-charcoal-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {subtext && (
          <p className="mt-1 text-[11px] leading-relaxed text-charcoal-500 dark:text-slate-400">
            {subtext}
          </p>
        )}

        {onDismiss && dismissLabel && (
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-xl bg-charcoal-900 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
            >
              {dismissLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
