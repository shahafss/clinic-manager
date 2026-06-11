'use client';

import { useState } from 'react';

import clsx from 'clsx';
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
    <header
      className="sticky top-0 z-50 flex items-center gap-7 h-[var(--header-height)] box-border px-10 bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] backdrop-saturate-150 backdrop-blur-[14px] [-webkit-backdrop-filter:saturate(150%)_blur(14px)] border-b border-line max-[900px]:px-5 max-[900px]:gap-[14px]"
      data-testid="site-header"
    >
      {/* Brand — Heartwood dashboard mark (terra leaf + wordmark) */}
      <div className="inline-flex items-center shrink-0" data-testid="logo-slot">
        <Link
          href="/"
          className="inline-flex items-center gap-[11px] no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2 focus-visible:rounded-[12px]"
          data-testid="logo"
          aria-label={`${tDash('brand')} — home`}
        >
          <span
            className="w-[36px] h-[36px] rounded-[11px] bg-terra text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Icon name="leaf" size={20} stroke={1.8} aria-hidden />
          </span>
          <span className="text-[19px] font-bold text-ink whitespace-nowrap font-display">
            {tDash('brand')}
          </span>
        </Link>
      </div>

      {/* Primary nav (desktop) — hidden at ≤900px */}
      {isAuthenticated ? (
        <nav className="min-w-0 max-[900px]:hidden" aria-label={tDash('nav.dashboard')}>
          <ul className="flex gap-1 list-none m-0 p-0">
            {APP_NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={clsx(
                      'flex items-center gap-2 py-[9px] px-[14px] border-0 rounded-pill text-base font-medium no-underline whitespace-nowrap transition-[background,color] duration-[180ms] ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2',
                      active
                        ? 'bg-ink text-white font-bold hover:bg-ink'
                        : 'bg-transparent text-ink-2 hover:bg-surface-2',
                    )}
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
        <nav className="min-w-0 max-[900px]:hidden" aria-label={tHeader('nav.label')}>
          <ul className="flex gap-1 list-none m-0 p-0">
            {marketingLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center gap-2 py-[9px] px-[14px] border-0 rounded-pill text-base font-medium bg-transparent text-ink-2 no-underline whitespace-nowrap hover:bg-surface-2 transition-[background,color] duration-[180ms] ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2"
                >
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Right cluster — RTL-safe trailing alignment via ms-auto */}
      <div className="ms-auto flex items-center gap-4 min-w-0">
        {isAuthenticated && (
          <>
            <div className="flex items-center min-w-0 max-[900px]:hidden">
              <GlobalPatientSearch />
            </div>
            <button
              type="button"
              className="relative w-[42px] h-[42px] rounded-full border border-line bg-surface text-ink-2 flex items-center justify-center shrink-0 cm-lift focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2 max-[900px]:hidden"
              aria-label={tDash('bell')}
            >
              <Icon name="bell" size={18} aria-hidden />
              {/* RTL-safe indicator dot: top-[9px] end-[10px] */}
              <span
                className="absolute top-[9px] end-[10px] w-2 h-2 rounded-full bg-terra border-2 border-surface"
                aria-hidden="true"
              />
            </button>
          </>
        )}

        <div className="flex items-center max-[900px]:hidden">
          <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} />
        </div>

        {!isLoading && !isAuthenticated && (
          <Link href="/login" data-testid="signin-cta" className="no-underline max-[900px]:hidden">
            <Button variant="secondary">{tHeader('signIn')}</Button>
          </Link>
        )}

        {isAuthenticated && user && <UserMenu email={user.email} />}
      </div>

      {/* Mobile hamburger — hidden on desktop, visible at ≤900px */}
      <button
        type="button"
        className="hidden w-[42px] h-[42px] rounded-full border border-line bg-surface text-ink items-center justify-center shrink-0 max-[900px]:flex focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2"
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
