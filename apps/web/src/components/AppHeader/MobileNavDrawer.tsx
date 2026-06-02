'use client';

import { useEffect, useRef } from 'react';

import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/routing';
import { type Locale } from '@clinic/shared';
import { Button } from '@clinic/ui';

import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { Logo } from '@/components/Logo/Logo';

import styles from './MobileNavDrawer.module.css';

export interface MobileNavDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly currentLocale: Locale;
  readonly isAuthenticated: boolean;
}

export function MobileNavDrawer({
  open,
  onClose,
  currentLocale,
  isAuthenticated,
}: MobileNavDrawerProps): JSX.Element {
  const tHeader = useTranslations('header');
  const tDash = useTranslations('dashboard');
  const tLang = useTranslations('languageSwitcher');
  const tCommon = useTranslations('common');
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }

    const handleCancel = (event: Event): void => {
      event.preventDefault();
      onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [open, onClose]);

  const navLinks = isAuthenticated
    ? ([
        { href: '/dashboard', label: tDash('nav.dashboard') },
        { href: '/calendar', label: tDash('nav.calendar') },
        { href: '/patients', label: tDash('nav.patients') },
        { href: '/treatment-types', label: tDash('nav.treatmentTypes') },
      ] as const)
    : ([
        { href: '/#features', label: tHeader('nav.features') },
        { href: '/#about', label: tHeader('nav.about') },
      ] as const);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      data-testid="mobile-nav-drawer"
      aria-label={tHeader('mobile.openMenu')}
      onClick={(event) => {
        // Native <dialog> click-on-backdrop closes the drawer.
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <header className={styles.head}>
          <Logo />
          <button
            type="button"
            className={styles.closeBtn}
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

        <nav className={styles.nav} aria-label={tHeader('nav.labelMobile')}>
          {navLinks.map(({ href, label }, index) => (
            <Link key={href} href={href} className={styles.navLink} onClick={onClose}>
              <span className={styles.navIndex}>{String(index + 1).padStart(2, '0')}</span>
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <footer className={styles.foot}>
          <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} />
          {!isAuthenticated && (
            <Link href="/login" className={styles.footCta} onClick={onClose}>
              <Button variant="secondary">{tHeader('signIn')}</Button>
            </Link>
          )}
          {isAuthenticated && (
            <Link href="/dashboard" className={styles.footCta} onClick={onClose}>
              <Button variant="primary">{tHeader('cta.openDashboard')}</Button>
            </Link>
          )}
          <span className={styles.footHint}>{tCommon('close')}</span>
        </footer>
      </div>
    </dialog>
  );
}
