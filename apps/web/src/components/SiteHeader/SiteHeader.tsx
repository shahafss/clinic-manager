'use client';

import Link from 'next/link';

import { Button } from '@clinic/ui';

import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { GlobalPatientSearch } from '@/components/GlobalPatientSearch/GlobalPatientSearch';
import { Logo } from '@/components/Logo/Logo';
import { UserMenu } from '@/components/UserMenu/UserMenu';

import styles from './SiteHeader.module.css';

const NAV_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#about', label: 'About' },
] as const;

export function SiteHeader(): JSX.Element {
  const { data: user, isLoading } = useCurrentUser();

  return (
    <header className={styles.root} data-testid="site-header">
      <div className={styles.inner}>
        <Logo />

        <nav className={styles.nav} aria-label="Main navigation">
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className={styles.navLink}>
              {label}
            </Link>
          ))}
        </nav>

        {!isLoading && user && <GlobalPatientSearch />}

        <div className={styles.actions}>
          {!isLoading && !user && (
            <Link href="/login">
              <Button variant="secondary">Sign in</Button>
            </Link>
          )}
          {!isLoading && user && <UserMenu email={user.email} />}
        </div>
      </div>
    </header>
  );
}
