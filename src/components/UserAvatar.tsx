import React from 'react';
import { PartnerId } from '../types/finance';

interface UserAvatarProps {
  id: PartnerId;
  name: string;
  size?: 'xs' | 'sm' | 'md';
}

/** Refined monochrome/sage monogram avatar replacing childish emojis */
export const UserAvatar: React.FC<UserAvatarProps> = ({ id, name, size = 'sm' }) => {
  const trimmed = name.trim();
  const initial = !trimmed
    ? id === 'me'
      ? '我'
      : '伴'
    : /^[A-Za-z0-9]/.test(trimmed)
    ? trimmed[0].toUpperCase()
    : trimmed.slice(-1);
  const dims =
    size === 'xs'
      ? 'h-5 w-5 text-[10px]'
      : size === 'md'
      ? 'h-8 w-8 text-xs'
      : 'h-6 w-6 text-[11px]';

  const tone =
    id === 'me'
      ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
      : 'bg-sage-600 text-white dark:bg-sage-500';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${dims} ${tone}`}
    >
      {initial}
    </span>
  );
};
