'use client';

import { useTranslations } from 'next-intl';

import { type Locale } from '@clinic/shared';

import { Link } from '@/i18n/routing';
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { Wordmark } from '@/features/marketing/components/Wordmark/Wordmark';

import type { JSX } from 'react';

interface DrawerGuestContentProps {
  readonly currentLocale: Locale;
  readonly onClose: () => void;
}

const GUEST_LINKS = [
  { href: '/#top', key: 'home' },
  { href: '/#features', key: 'features' },
  { href: '/#security', key: 'security' },
  { href: '/#faq', key: 'faq' },
] as const;

/** Guest content of the drawer panel (014's markup, classes, hooks and texts, moved unchanged). */
export function DrawerGuestContent({
  currentLocale,
  onClose,
}: DrawerGuestContentProps): JSX.Element {
  const tHeader = useTranslations('header');
  const tLang = useTranslations('languageSwitcher');
  const tMarketing = useTranslations('marketing');

  return (
    <>
      {/* Head */}
      <header className="flex items-center justify-between pb-[10px] border-0 border-b border-solid border-pc-hair">
        <Link
          href="/#top"
          className="inline-flex items-center no-underline"
          aria-label={tHeader('guest.homeAria', { brand: tMarketing('wordmark') })}
          onClick={onClose}
        >
          <Wordmark tone="light" />
        </Link>
        <button
          type="button"
          className="w-[40px] h-[40px] border-0 bg-transparent rounded-full cursor-pointer inline-flex items-center justify-center transition-colors duration-150 text-pc-teal-ink hover:bg-pc-ice"
          data-testid="mobile-nav-drawer-close"
          aria-label={tHeader('mobile.closeMenu')}
          onClick={onClose}
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      {/* Nav */}
      <nav className="flex flex-col gap-[4px]" aria-label={tHeader('nav.labelMobile')}>
        {GUEST_LINKS.map(({ href, key }) => (
          <Link
            key={href}
            href={href}
            className="block py-[10px] px-[4px] text-[18px] text-pc-teal-ink border-0 border-b border-solid border-pc-hair last:border-b-0 no-underline"
            onClick={onClose}
          >
            {tHeader(`guest.${key}`)}
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <footer className="mt-auto flex flex-col gap-[10px]">
        <LanguageSwitcher
          currentLocale={currentLocale}
          label={tLang('label')}
          tone="marketing"
          testId="drawer-language-switcher"
        />
        <Link
          href="/login"
          className="block py-[10px] text-center text-[16px] text-pc-teal-ink no-underline"
          onClick={onClose}
        >
          {tHeader('guest.signIn')}
        </Link>
        <Link
          href="/signup"
          className="flex h-[46px] items-center justify-center rounded-[6px] bg-pc-crimson text-[16px] font-medium text-white no-underline transition-colors duration-[220ms] hover:bg-pc-crimson-hover"
          onClick={onClose}
        >
          {tHeader('guest.openAccount')}
        </Link>
      </footer>
    </>
  );
}
