'use client';

import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/routing';
import { Wordmark } from '@/features/marketing/components/Wordmark/Wordmark';

import type { JSX } from 'react';

interface HeaderBrandProps {
  readonly href: string;
  readonly compactOnPhone?: boolean;
  readonly onClick?: () => void;
}

export function HeaderBrand({
  href,
  compactOnPhone = false,
  onClick,
}: HeaderBrandProps): JSX.Element {
  const tHeader = useTranslations('header');
  const tMarketing = useTranslations('marketing');

  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center no-underline"
      data-testid="logo"
      aria-label={tHeader('guest.homeAria', { brand: tMarketing('wordmark') })}
      onClick={onClick}
    >
      <Wordmark tone="light" compactOnPhone={compactOnPhone} />
    </Link>
  );
}
