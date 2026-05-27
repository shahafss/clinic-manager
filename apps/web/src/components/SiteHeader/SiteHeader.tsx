'use client';

import { useState } from 'react';

import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/routing';

import { type Locale } from '@clinic/shared';
import { Button } from '@clinic/ui';

import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { GlobalPatientSearch } from '@/components/GlobalPatientSearch/GlobalPatientSearch';
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { Logo } from '@/components/Logo/Logo';
import { MobileNavDrawer } from '@/components/SiteHeader/MobileNavDrawer';
import { UserMenu } from '@/components/UserMenu/UserMenu';

import styles from './SiteHeader.module.css';

export function SiteHeader(): JSX.Element {
  const { data: user, isLoading } = useCurrentUser();
  const t = useTranslations('header');
  const tLang = useTranslations('languageSwitcher');
  const currentLocale = useLocale() as Locale;
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navLinks = [
    { href: '/#features', label: t('nav.features') },
    { href: '/#about', label: t('nav.about') },
  ] as const;

  return (
    <header className={styles.root} data-testid="site-header">
      <div className={styles.inner}>
        <div className={styles.brand} data-testid="logo-slot">
          <Logo />
        </div>

        {!isLoading && user ? (
          <div className={styles.searchSlot}>
            <GlobalPatientSearch />
          </div>
        ) : (
          <form
            className={styles.searchPill}
            role="search"
            data-testid="site-header-search-pill"
            onSubmit={(e) => e.preventDefault()}
          >
            <svg
              className={styles.searchIcon}
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              className={styles.searchInput}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
            />
            <kbd className={styles.searchKbd}>⌘ K</kbd>
          </form>
        )}

        <nav className={styles.nav} aria-label={t('nav.label')}>
          {navLinks.map(({ href, label }) => (
            <Link key={href} href={href} className={styles.navLink}>
              {label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} />
          {!isLoading && !user && (
            <Link href="/login" data-testid="signin-cta">
              <Button variant="secondary">{t('signIn')}</Button>
            </Link>
          )}
          {!isLoading && user && <UserMenu email={user.email} />}
        </div>

        <button
          type="button"
          className={styles.mobileMenuButton}
          data-testid="mobile-menu-button"
          aria-label={t('mobile.openMenu')}
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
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
            <path d="M4 8h16M4 16h16" />
          </svg>
        </button>
      </div>

      <MobileNavDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentLocale={currentLocale}
        isAuthenticated={!isLoading && Boolean(user)}
      />
    </header>
  );
}
