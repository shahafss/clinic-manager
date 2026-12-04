'use client';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/routing';
import type { IconName } from '../atoms/Icon';
import { Icon } from '../atoms/Icon';

import type { JSX } from 'react';

interface QuickActionButtonProps {
  icon: IconName;
  /** i18n key relative to the 'dashboard' namespace. */
  labelKey: string;
  /** Locale-agnostic href for navigation actions (renders an <a>). */
  href?: string;
  /** Click handler for in-page actions (renders a <button>). Takes precedence over href. */
  onClick?: () => void;
  primary?: boolean;
  /** Optional test hook. */
  testId?: string;
}

export function QuickActionButton({
  icon,
  labelKey,
  href,
  onClick,
  primary = false,
  testId,
}: QuickActionButtonProps): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;

  const className = clsx(
    'cm-lift inline-flex items-center gap-2 text-sm font-semibold rounded-pill py-3 px-5 no-underline whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline focus-visible:outline-terra focus-visible:outline-offset-2',
    primary
      ? 'bg-terra text-white border-none [box-shadow:0_6px_18px_color-mix(in_srgb,var(--terra)_34%,transparent)]'
      : 'bg-white/70 text-clay border border-clay/30 py-3 px-[18px]',
  );

  const inner = (
    <>
      <Icon name={icon} size={17} stroke={2.1} aria-hidden />
      <span>{t(labelKey)}</span>
    </>
  );

  // In-page action → real <button>; navigation action → <Link>.
  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} data-testid={testId}>
        {inner}
      </button>
    );
  }

  return (
    <Link href={href ?? '#'} className={className} data-testid={testId}>
      {inner}
    </Link>
  );
}
