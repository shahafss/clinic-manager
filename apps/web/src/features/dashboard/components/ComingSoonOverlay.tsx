'use client';
import { useTranslations } from 'next-intl';

import { Icon } from '../atoms/Icon';

import type { JSX } from 'react';

/**
 * A sleek corner badge marking a tile as showing placeholder (not yet live)
 * data. Decorative + informational; does not trap focus or block the tile.
 */
export function ComingSoonOverlay(): JSX.Element {
  const t = useTranslations('dashboard');

  return (
    <span
      className="absolute top-[14px] end-[14px] z-[2] inline-flex items-center gap-[5px] text-2xs font-bold tracking-[0.03em] uppercase text-clay bg-[color-mix(in_srgb,var(--sand-soft)_80%,white)] border border-clay/[.22] py-1 px-[10px] rounded-pill shadow-sm pointer-events-none whitespace-nowrap"
      aria-label={t('comingSoon')}
    >
      <Icon name="clock" size={12} stroke={2} aria-hidden />
      {t('comingSoon')}
    </span>
  );
}
