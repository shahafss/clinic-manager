import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import type { JSX } from 'react';

interface WordmarkProps {
  readonly tone: 'light' | 'onPlum';
  /** Smaller mark and text below `sm` (phone header). */
  readonly compactOnPhone?: boolean;
}

/**
 * Product wordmark: round mark with the people glyph + the translated name.
 * No hooks besides `useTranslations`, so it works in server and client trees.
 */
export function Wordmark({ tone, compactOnPhone = false }: WordmarkProps): JSX.Element {
  const t = useTranslations('marketing');
  const onPlum = tone === 'onPlum';

  return (
    <span
      className={clsx(
        'inline-flex items-center font-pc font-medium leading-none tracking-[-0.01em]',
        compactOnPhone
          ? 'gap-[8px] text-[23px] sm:gap-[9px] sm:text-[28px]'
          : 'gap-[9px] text-[28px]',
        onPlum ? 'text-white' : 'text-pc-teal',
      )}
    >
      <span
        aria-hidden="true"
        className={clsx(
          'grid place-items-center rounded-full',
          compactOnPhone ? 'h-[26px] w-[26px] sm:h-[30px] sm:w-[30px]' : 'h-[30px] w-[30px]',
          onPlum ? 'bg-white text-pc-plum' : 'bg-pc-teal text-white',
        )}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          <circle cx="9" cy="8.5" r="3.5" />
          <path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 5.2a3.5 3.5 0 010 6.6M18.5 14.8c1.7.8 2.7 2.5 3 5.2" />
        </svg>
      </span>
      {t('wordmark')}
    </span>
  );
}
