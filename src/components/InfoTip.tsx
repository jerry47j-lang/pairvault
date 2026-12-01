import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface InfoTipProps {
  title?: string;
  text: string;
  align?: 'left' | 'right' | 'center';
}

/**
 * Lightweight, tap-anywhere "?" contextual helper popover.
 * Eliminates guessing & learning friction right where the user is looking.
 */
export const InfoTip: React.FC<InfoTipProps> = ({ title, text, align = 'left' }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const alignClass =
    align === 'right'
      ? 'right-0'
      : align === 'center'
      ? 'left-1/2 -translate-x-1/2'
      : 'left-0';

  return (
    <div ref={wrapRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label={title ? `了解「${title}」` : '查看說明'}
        className={`inline-flex h-5 w-5 items-center justify-center rounded-full transition ${
          open
            ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
            : 'text-charcoal-400 hover:bg-mist-200/80 hover:text-charcoal-900 dark:text-slate-400 dark:hover:bg-charcoal-800 dark:hover:text-white'
        }`}
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute top-7 z-40 w-64 max-w-[82vw] rounded-2xl border border-mist-200 bg-white p-3.5 text-left shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-pop ${alignClass}`}
        >
          <div className="flex items-start justify-between gap-2">
            {title && (
              <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
                {title}
              </div>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="關閉說明"
              className="ml-auto rounded-full p-0.5 text-charcoal-400 hover:bg-mist-100 hover:text-charcoal-900 dark:hover:bg-charcoal-800"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-charcoal-600 dark:text-slate-300">
            {text}
          </p>
        </div>
      )}
    </div>
  );
};
