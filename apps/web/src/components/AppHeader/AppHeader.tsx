'use client';

import { useState } from 'react';

import { useLocale, useTranslations } from 'next-intl';

import { type Locale } from '@clinic/shared';
import { Button } from '@clinic/ui';

import { Link, usePathname } from '@/i18n/routing';
import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { GlobalPatientSearch } from '@/components/GlobalPatientSearch/GlobalPatientSearch';
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { UserMenu } from '@/components/UserMenu/UserMenu';
import { MobileNavDrawer } from '@/components/AppHeader/MobileNavDrawer';
import type { IconName } from '@/features/dashboard/atoms/Icon';
import { Icon } from '@/features/dashboard/atoms/Icon';

import styles from './AppHeader.module.css';

interface AppNavItem {
  href: string;
  labelKey: string;
  icon: IconName;
}

const APP_NAV_ITEMS: readonly AppNavItem[] = [
  { href: '/dashboard', labelKey: 'nav.dashboard', icon: 'grid' },
  { href: '/calendar', labelKey: 'nav.calendar', icon: 'calendar' },
  { href: '/patients', labelKey: 'nav.patients', icon: 'users' },
  { href: '/treatment-types', labelKey: 'nav.treatmentTypes', icon: 'leaf' },
];

/**
 * Global, auth-aware application header. Replaces the former `SiteHeader` and
 * the dashboard-scoped `DashboardTopNav`, providing one consistent chrome
 * across every route.
 *
 * - Authenticated: app nav (Dashboard/Calendar/Patients/Treatment Types) with
 *   active state, the functional `GlobalPatientSearch`, a notification bell,
 *   the language toggle, and the `UserMenu` avatar dropdown.
 * - Guest: marketing nav (Features/About), the language toggle, and a sign-in
 *   call to action.
 */
export function AppHeader(): JSX.Element {
  const { data: user, isLoading } = useCurrentUser();
  const tDash = useTranslations('dashboard');
  const tHeader = useTranslations('header');
  const tLang = useTranslations('languageSwitcher');
  const currentLocale = useLocale() as Locale;
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isAuthenticated = !isLoading && Boolean(user);

  const isActive = (href: string): boolean => pathname === href || pathname.startsWith(`${href}/`);

  const marketingLinks = [
    { href: '/#features', label: tHeader('nav.features') },
    { href: '/#about', label: tHeader('nav.about') },
  ] as const;

  return (
    <header className={styles.header} data-testid="site-header">
      {/* Brand — Heartwood dashboard mark (terra leaf + wordmark) */}
      <div className={styles.brand} data-testid="logo-slot">
        <Link
          href="/"
          className={styles.brandLink}
          data-testid="logo"
          aria-label={`${tDash('brand')} — home`}
        >
          <span className={styles.brandMark} aria-hidden="true">
            <Icon name="leaf" size={20} stroke={1.8} aria-hidden />
          </span>
          <span className={`${styles.brandName} display`}>{tDash('brand')}</span>
        </Link>
      </div>

      {/* Primary nav (desktop) */}
      {isAuthenticated ? (
        <nav className={styles.navList} aria-label={tDash('nav.dashboard')}>
          <ul className={styles.navUl}>
            {APP_NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
                    aria-current={active ? 'page' : undefined}
                    data-testid={`appnav-${item.href.slice(1)}`}
                  >
                    <Icon name={item.icon} size={17} stroke={active ? 2 : 1.7} aria-hidden />
                    <span>{tDash(item.labelKey)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : (
        <nav className={styles.navList} aria-label={tHeader('nav.label')}>
          <ul className={styles.navUl}>
            {marketingLinks.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={styles.navLink}>
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Right cluster */}
      <div className={styles.cluster}>
        {isAuthenticated && (
          <>
            <div className={styles.search}>
              <GlobalPatientSearch />
            </div>
            <button type="button" className={`${styles.bell} cm-lift`} aria-label={tDash('bell')}>
              <Icon name="bell" size={18} aria-hidden />
              <span className={styles.bellDot} aria-hidden="true" />
            </button>
          </>
        )}

        <div className={styles.langSlot}>
          <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} />
        </div>

        {!isLoading && !isAuthenticated && (
          <Link href="/login" data-testid="signin-cta" className={styles.signin}>
            <Button variant="secondary">{tHeader('signIn')}</Button>
          </Link>
        )}

        {isAuthenticated && user && <UserMenu email={user.email} />}
      </div>

      {/* Mobile hamburger */}
      <button
        type="button"
        className={styles.mobileMenuButton}
        data-testid="mobile-menu-button"
        aria-label={tHeader('mobile.openMenu')}
        aria-expanded={drawerOpen}
        onClick={() => setDrawerOpen(true)}
      >
        <Icon name="menu" size={22} aria-hidden />
      </button>

      <MobileNavDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentLocale={currentLocale}
        isAuthenticated={isAuthenticated}
      />
    </header>
  );
}
