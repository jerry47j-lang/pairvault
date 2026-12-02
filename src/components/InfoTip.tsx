import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle, X } from 'lucide-react';

interface InfoTipProps {
  title?: string;
  text: string;
  align?: 'left' | 'right' | 'center';
}

/**
 * Portal-based "?" contextual helper sheet.
 * Renders at document.body (z-[80]) as a clean Bottom Sheet on mobile & centered mini-card on desktop,
 * guaranteeing it is 100% NEVER clipped or covered by overflow-hidden cards.
 */
export const InfoTip: React.FC<InfoTipProps> = ({ title, text }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={title ? `了解「${title}」` : '查看說明'}
        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition ${
          open
            ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
            : 'text-charcoal-400 hover:bg-mist-200/80 hover:text-charcoal-900 dark:text-slate-400 dark:hover:bg-charcoal-800 dark:hover:text-white'
        }`}
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>

      {open &&
        createPortal(
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[80] flex items-end justify-center bg-charcoal-950/45 p-3 backdrop-blur-sm sm:items-center sm:p-4 animate-fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[28px] border border-mist-200 bg-white p-5 text-left shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-slide-up sm:animate-pop"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-mist-300 dark:bg-charcoal-700 sm:hidden" />
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-extrabold text-charcoal-900 dark:text-white">
                  {title || '說明'}
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="關閉說明"
                  className="rounded-full bg-mist-100 p-1 text-charcoal-500 hover:bg-mist-200 hover:text-charcoal-900 dark:bg-charcoal-800 dark:text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-charcoal-600 dark:text-slate-300">
                {text}
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-4 w-full rounded-2xl bg-charcoal-900 py-2.5 text-xs font-extrabold text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900"
              >
                我知道了
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
