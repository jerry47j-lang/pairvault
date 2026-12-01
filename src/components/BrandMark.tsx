import React from 'react';

interface BrandMarkProps {
  className?: string;
}

/**
 * Architectural minimalist brand mark for 質感理財 (PairVault):
 * A serene modern roofline over two balanced vertical pockets (Self & Home).
 * Crisp vector SVG — zero hearts, zero neon clutter.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'h-9 w-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-label="質感理財"
  >
    <rect width="64" height="64" rx="16" className="fill-charcoal-900 dark:fill-mist-100" />
    <path
      d="M17 31.5L32 19L47 31.5"
      className="stroke-mist-50 dark:stroke-charcoal-900"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M23 30.5V44.5H41V30.5"
      className="stroke-mist-50 dark:stroke-charcoal-900"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M32 30.5V44.5"
      stroke="#7C9486"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);
