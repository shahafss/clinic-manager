'use client';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { isAppRoute } from '@clinic/utils/marketing';

import { Link, usePathname } from '@/i18n/routing';
import type { AppNavItem } from '@/components/AppHeader/appNavItems';

import type { JSX } from 'react';

interface AppNavLinkProps {
  readonly item: AppNavItem;
}

export function AppNavLink({ item }: AppNavLinkProps): JSX.Element {
  const t = useTranslations('dashboard');
  const pathname = usePathname();
  const isCurrent = isAppRoute(pathname, [item.segment]);

  return (
    <Link
      href={item.href}
      className={clsx(
        'flex h-full items-center self-stretch whitespace-nowrap border-0 border-b-2 border-solid text-[15px] no-underline transition-colors duration-150',
        isCurrent
          ? 'border-pc-teal font-semibold text-pc-teal-ink'
          : 'border-transparent font-medium text-pc-nav hover:border-pc-line active:border-pc-line',
      )}
      aria-current={isCurrent ? 'page' : undefined}
      data-testid={`appnav-${item.segment}`}
      data-header-ring="inset"
    >
      {t(item.labelKey)}
    </Link>
  );
}
