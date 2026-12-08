'use client';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { type Locale } from '@clinic/shared';

import { isAppRoute } from '@clinic/utils/marketing';

import { Link, usePathname } from '@/i18n/routing';
import { HOME_PATH } from '@/lib/routes';
import { useSignOut } from '@/features/auth/api/useSignOut';
import { APP_NAV_ITEMS } from '@/components/AppHeader/appNavItems';
import { HeaderBrand } from '@/components/AppHeader/HeaderBrand';
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';

import type { JSX } from 'react';

interface DrawerAppContentProps {
  readonly email: string;
  readonly currentLocale: Locale;
  readonly onClose: () => void;
}

/** Signed-in content of the drawer panel: six links, language switch, email, sign out. */
export function DrawerAppContent({
  email,
  currentLocale,
  onClose,
}: DrawerAppContentProps): JSX.Element {
  const tHeader = useTranslations('header');
  const tDash = useTranslations('dashboard');
  const tLang = useTranslations('languageSwitcher');
  const pathname = usePathname();
  const signOut = useSignOut();

  return (
    <>
      <div className="flex items-center justify-between">
        <HeaderBrand href={HOME_PATH} onClick={onClose} />
        <Button
          variant="quiet"
          iconOnly
          data-testid="mobile-nav-drawer-close"
          aria-label={tHeader('mobile.closeMenu')}
          onClick={onClose}
        >
          <Icon name="x" size={22} />
        </Button>
      </div>

      <nav className="flex flex-col gap-[4px]" aria-label={tHeader('nav.labelMobile')}>
        {APP_NAV_ITEMS.map((item) => {
          const isCurrent = isAppRoute(pathname, [item.segment]);
          return (
            <Link
              key={item.segment}
              href={item.href}
              className={clsx(
                'flex h-[48px] items-center gap-[12px] rounded-pc-md px-[12px] text-[16px] no-underline transition-colors duration-150',
                isCurrent
                  ? 'bg-pc-teal-soft font-semibold text-pc-teal-ink'
                  : 'font-medium text-pc-nav hover:bg-pc-fill active:bg-pc-fill',
              )}
              aria-current={isCurrent ? 'page' : undefined}
              data-testid={`drawernav-${item.segment}`}
              onClick={onClose}
            >
              <Icon name={item.icon} size={20} />
              {tDash(item.labelKey)}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-[12px]">
        <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} />
        <div
          className="truncate text-[13px] text-pc-quiet"
          dir="ltr"
          title={email}
          data-testid="drawer-account-email"
        >
          {email}
        </div>
        <Button
          variant="secondary"
          fullWidth
          data-testid="drawer-signout"
          onClick={() => {
            onClose();
            void signOut();
          }}
        >
          {tHeader('menu.signOut')}
        </Button>
      </div>
    </>
  );
}
