'use client';

import { useTranslations } from 'next-intl';

import { type Locale } from '@clinic/shared';

import { HOME_PATH } from '@/lib/routes';
import { APP_NAV_ITEMS } from '@/components/AppHeader/appNavItems';
import { AppNavLink } from '@/components/AppHeader/AppNavLink';
import { HeaderBrand } from '@/components/AppHeader/HeaderBrand';
import { HeaderMenuButton } from '@/components/AppHeader/HeaderMenuButton';
import { GlobalPatientSearch } from '@/components/GlobalPatientSearch/GlobalPatientSearch';
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { UserMenu } from '@/components/UserMenu/UserMenu';
import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';

import type { JSX } from 'react';

interface AppHeaderItemsProps {
  readonly email: string;
  readonly currentLocale: Locale;
  readonly isMenuOpen: boolean;
  readonly onOpenMenu: () => void;
}

/**
 * Signed-in header items, rendered inside the shared `<header data-testid="site-header">`.
 * Full-width row; only the search shrinks, nothing is clipped or truncated.
 */
export function AppHeaderItems({
  email,
  currentLocale,
  isMenuOpen,
  onOpenMenu,
}: AppHeaderItemsProps): JSX.Element {
  const tDash = useTranslations('dashboard');
  const tHeader = useTranslations('header');
  const tLang = useTranslations('languageSwitcher');

  return (
    <div
      className="pc-ui flex h-full w-full items-center gap-[10px] px-[16px] sm:px-[24px] xl:gap-[14px] min-[1440px]:gap-[22px] min-[1440px]:px-[40px]"
      data-testid="app-header-items"
    >
      <div className="inline-flex shrink-0 items-center" data-testid="logo-slot">
        <HeaderBrand href={HOME_PATH} compactOnPhone />
      </div>

      <nav
        className="hidden shrink-0 self-stretch xl:flex min-[1440px]:ms-[18px]"
        aria-label={tHeader('nav.label')}
      >
        <ul className="m-0 flex list-none gap-[16px] p-0 min-[1440px]:gap-[24px]">
          {APP_NAV_ITEMS.map((item) => (
            <li key={item.segment} className="flex">
              <AppNavLink item={item} />
            </li>
          ))}
        </ul>
      </nav>

      <div className="ms-auto flex items-center gap-[10px]">
        <div className="flex min-w-[160px] flex-[0_1_230px] max-[900px]:hidden">
          <GlobalPatientSearch />
        </div>
        <div className="relative shrink-0 max-[900px]:hidden">
          <Button variant="quiet" iconOnly aria-label={tDash('bell')} data-testid="header-bell">
            <Icon name="bell" size={18} />
          </Button>
          <span
            className="pointer-events-none absolute end-[9px] top-[9px] h-[8px] w-[8px] rounded-full border-2 border-solid border-white bg-pc-crimson box-content"
            aria-hidden="true"
          />
        </div>
        <div className="shrink-0 max-[900px]:hidden">
          <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} />
        </div>
        <div className="shrink-0">
          <UserMenu email={email} />
        </div>
      </div>

      <HeaderMenuButton onClick={onOpenMenu} isOpen={isMenuOpen} className="xl:hidden" />
    </div>
  );
}
