'use client';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { Icon } from '@/components/ui/Icon/Icon';

import type { JSX } from 'react';

interface HeaderMenuButtonProps {
  readonly onClick: () => void;
  readonly isOpen: boolean;
  /** Breakpoint at which the button hides: `lg:hidden` (guest) or `xl:hidden` (signed in). */
  readonly className: string;
}

export function HeaderMenuButton({
  onClick,
  isOpen,
  className,
}: HeaderMenuButtonProps): JSX.Element {
  const t = useTranslations('header');

  return (
    <button
      type="button"
      className={clsx(
        'inline-flex h-[40px] w-[40px] shrink-0 sm:h-[44px] sm:w-[44px] cursor-pointer items-center justify-center rounded-full border border-solid border-pc-hair bg-white text-pc-teal-ink transition-colors duration-150 hover:bg-pc-fill active:bg-pc-fill-2 motion-reduce:transition-none',
        className,
      )}
      data-testid="mobile-menu-button"
      aria-label={t('mobile.openMenu')}
      aria-expanded={isOpen}
      onClick={onClick}
    >
      <Icon name="menu" size={22} stroke={1.7} aria-hidden />
    </button>
  );
}
