'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/routing';

import { type Locale } from '@clinic/shared';
import { Button } from '@clinic/ui';

import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { GlobalPatientSearch } from '@/components/GlobalPatientSearch/GlobalPatientSearch';
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { Logo } from '@/components/Logo/Logo';
import { UserMenu } from '@/components/UserMenu/UserMenu';

import styles from './SiteHeader.module.css';

export function SiteHeader(): JSX.Element {
  const { data: user, isLoading } = useCurrentUser();
  const t = useTranslations('header');
  const tLang = useTranslations('languageSwitcher');
  const currentLocale = useLocale() as Locale;

  const navLinks = [
    { href: '/#features', label: t('nav.features') },
    { href: '/#about', label: t('nav.about') },
  ] as const;

  return (
    <header className={styles.root} data-testid="site-header">
      <div className={styles.inner}>
        <Logo />

        <nav className={styles.nav} aria-label="Main navigation">
          {navLinks.map(({ href, label }) => (
            <Link key={href} href={href} className={styles.navLink}>
              {label}
            </Link>
          ))}
        </nav>

        {!isLoading && user && <GlobalPatientSearch />}

        <div className={styles.actions}>
          <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} />
          {!isLoading && !user && (
            <Link href="/login">
              <Button variant="secondary">{t('signIn')}</Button>
            </Link>
          )}
          {!isLoading && user && <UserMenu email={user.email} />}
        </div>
      </div>
    </header>
  );
}
