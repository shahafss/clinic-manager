'use client';

import { useEffect, useRef } from 'react';

import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/routing';
import { type Locale } from '@clinic/shared';
import { Button } from '@clinic/ui';

import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { Logo } from '@/components/Logo/Logo';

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
      className="p-0 border-0 bg-transparent m-0 inset-0 w-screen max-w-[100vw] h-screen max-h-screen overflow-hidden backdrop:bg-[rgb(31_42_51/0.32)] backdrop:backdrop-blur-sm"
      data-testid="mobile-nav-drawer"
      aria-label={tHeader('mobile.openMenu')}
      onClick={(event) => {
        // Native <dialog> click-on-backdrop closes the drawer.
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      {/* Panel — slides in from logical end; end-0 is right in LTR, left in RTL */}
      <div
        className="fixed top-0 end-0 h-screen w-[min(20rem,90vw)] bg-surface border-s border-line shadow-lg flex flex-col py-5 px-5 gap-5 animate-cm-drawer-in motion-reduce:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Head */}
        <header className="flex items-center justify-between pb-3 border-b border-line">
          <Logo />
          <button
            type="button"
            className="w-10 h-10 border-0 bg-transparent text-ink rounded-pill cursor-pointer inline-flex items-center justify-center transition-colors duration-fast hover:bg-surface-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2"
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
        <nav className="flex flex-col gap-1" aria-label={tHeader('nav.labelMobile')}>
          {navLinks.map(({ href, label }, index) => (
            <Link
              key={href}
              href={href}
              className="grid grid-cols-[2.25rem_1fr] items-center gap-3 py-3 px-1 font-display text-[1.375rem] tracking-[-0.015em] text-ink border-b border-line last:border-b-0 no-underline"
              onClick={onClose}
            >
              <span className="font-display text-[0.6875rem] tracking-[0.1em] text-ink-3 font-medium text-start">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <footer className="mt-auto flex flex-col gap-3">
          <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} />
          {!isAuthenticated && (
            <Link href="/login" className="block no-underline" onClick={onClose}>
              <Button variant="secondary">{tHeader('signIn')}</Button>
            </Link>
          )}
          {isAuthenticated && (
            <Link href="/dashboard" className="block no-underline" onClick={onClose}>
              <Button variant="primary">{tHeader('cta.openDashboard')}</Button>
            </Link>
          )}
          <span className="text-[0.75rem] text-ink-3 text-center tracking-widest uppercase">
            {tCommon('close')}
          </span>
        </footer>
      </div>
    </dialog>
  );
}
