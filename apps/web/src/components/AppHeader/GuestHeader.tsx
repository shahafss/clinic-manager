'use client';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';

import { Link, usePathname } from '@/i18n/routing';
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { HeaderBrand } from '@/components/AppHeader/HeaderBrand';
import { HeaderMenuButton } from '@/components/AppHeader/HeaderMenuButton';

import type { JSX } from 'react';

interface GuestHeaderProps {
  readonly onOpenMenu: () => void;
  readonly isMenuOpen: boolean;
}

interface GuestNavItem {
  readonly key: 'home' | 'features' | 'security' | 'faq';
  readonly href: string;
}

const GUEST_NAV_ITEMS: readonly GuestNavItem[] = [
  { key: 'home', href: '/#top' },
  { key: 'features', href: '/#features' },
  { key: 'security', href: '/#security' },
  { key: 'faq', href: '/#faq' },
];

const NAV_LINK_CLASSES =
  'inline-flex items-center border-0 border-b-2 border-solid border-transparent pt-[28px] pb-[26px] text-[15.5px] text-pc-teal-ink no-underline transition-colors duration-[220ms] hover:border-pc-teal aria-[current=page]:border-pc-teal';

/**
 * Marketing header content for visitors who are not signed in. Rendered inside
 * the shared `<header data-testid="site-header">` owned by `AppHeader`.
 */
export function GuestHeader({ onOpenMenu, isMenuOpen }: GuestHeaderProps): JSX.Element {
  const tHeader = useTranslations('header');
  const tLang = useTranslations('languageSwitcher');
  const currentLocale = LocaleSchema.safeParse(useLocale()).data ?? DEFAULT_LOCALE;
  const pathname = usePathname();

  return (
    <div
      className="mx-auto flex h-full w-full max-w-[1240px] items-center gap-[10px] px-[16px] font-pc sm:gap-[30px] sm:px-[24px]"
      data-testid="guest-header"
    >
      <HeaderBrand href="/#top" compactOnPhone />

      <nav
        className="hidden min-w-0 self-stretch lg:ms-auto lg:flex"
        aria-label={tHeader('nav.label')}
      >
        <ul className="m-0 flex list-none gap-[30px] p-0">
          {GUEST_NAV_ITEMS.map(({ key, href }) => (
            <li key={key} className="flex">
              <Link
                href={href}
                className={NAV_LINK_CLASSES}
                aria-current={key === 'home' && pathname === '/' ? 'page' : undefined}
                data-testid={`guest-nav-${key}`}
                data-header-ring="inset"
              >
                {tHeader(`guest.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden items-center gap-[20px] self-stretch lg:flex">
        <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} tone="marketing" />
        <Link
          href="/login"
          className={clsx(NAV_LINK_CLASSES, 'self-stretch whitespace-nowrap')}
          data-testid="signin-cta"
          data-header-ring="inset"
        >
          {tHeader('guest.signIn')}
        </Link>
      </div>

      <div className="max-lg:ms-auto">
        <Link
          href="/signup"
          className="inline-flex h-[38px] items-center whitespace-nowrap rounded-[6px] bg-pc-crimson px-[14px] text-[14.5px] sm:h-[46px] sm:px-[22px] sm:text-[15.5px] font-medium text-white no-underline transition-colors duration-[220ms] hover:bg-pc-crimson-hover"
          data-testid="signup-cta"
        >
          {tHeader('guest.openAccount')}
        </Link>
      </div>

      <HeaderMenuButton onClick={onOpenMenu} isOpen={isMenuOpen} className="lg:hidden" />
    </div>
  );
}
