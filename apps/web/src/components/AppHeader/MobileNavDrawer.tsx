'use client';

import { useEffect, useRef, type JSX } from 'react';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/routing';
import { type Locale } from '@clinic/shared';
import { Button } from '@clinic/ui';

import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher';
import { Logo } from '@/components/Logo/Logo';
import { Wordmark } from '@/features/marketing/components/Wordmark/Wordmark';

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
  const tMarketing = useTranslations('marketing');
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

  const navLinks = [
    { href: '/dashboard', label: tDash('nav.dashboard') },
    { href: '/calendar', label: tDash('nav.calendar') },
    { href: '/patients', label: tDash('nav.patients') },
    { href: '/treatment-types', label: tDash('nav.treatmentTypes') },
  ] as const;

  const guestLinks = [
    { href: '/#top', label: tHeader('guest.home') },
    { href: '/#features', label: tHeader('guest.features') },
    { href: '/#security', label: tHeader('guest.security') },
    { href: '/#faq', label: tHeader('guest.faq') },
  ] as const;

  return (
    <dialog
      ref={dialogRef}
      className="p-0 border-0 bg-transparent m-0 inset-0 w-screen max-w-[100vw] h-screen max-h-screen overflow-hidden backdrop:bg-[rgb(31_42_51/0.32)] backdrop:backdrop-blur-sm"
      data-testid="mobile-nav-drawer"
      data-guest={isAuthenticated ? undefined : ''}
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
        className={clsx(
          'fixed top-0 end-0 h-screen w-[min(20rem,90vw)] border-s shadow-lg flex flex-col py-5 px-5 gap-5 animate-cm-drawer-in motion-reduce:animate-none',
          isAuthenticated
            ? 'bg-surface border-line'
            : 'bg-white border-0 border-s border-solid border-pc-hair font-pc',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Head */}
        <header
          className={clsx(
            'flex items-center justify-between pb-3 border-b',
            isAuthenticated ? 'border-line' : 'border-0 border-b border-solid border-pc-hair',
          )}
        >
          {isAuthenticated ? (
            <Logo />
          ) : (
            <Link
              href="/#top"
              className="inline-flex items-center no-underline"
              aria-label={tHeader('guest.homeAria', { brand: tMarketing('wordmark') })}
              onClick={onClose}
            >
              <Wordmark tone="light" />
            </Link>
          )}
          <button
            type="button"
            className={clsx(
              'w-10 h-10 border-0 bg-transparent rounded-pill cursor-pointer inline-flex items-center justify-center transition-colors duration-fast',
              isAuthenticated
                ? 'text-ink hover:bg-surface-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2'
                : 'text-pc-teal-ink hover:bg-pc-ice',
            )}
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
          {isAuthenticated
            ? navLinks.map(({ href, label }, index) => (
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
              ))
            : guestLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="block py-3 px-1 text-[18px] text-pc-teal-ink border-0 border-b border-solid border-pc-hair last:border-b-0 no-underline"
                  onClick={onClose}
                >
                  {label}
                </Link>
              ))}
        </nav>

        {/* Footer */}
        <footer className="mt-auto flex flex-col gap-3">
          {isAuthenticated ? (
            <>
              <LanguageSwitcher currentLocale={currentLocale} label={tLang('label')} />
              <Link href="/dashboard" className="block no-underline" onClick={onClose}>
                <Button variant="primary">{tHeader('cta.openDashboard')}</Button>
              </Link>
              <span className="text-[0.75rem] text-ink-3 text-center tracking-widest uppercase">
                {tCommon('close')}
              </span>
            </>
          ) : (
            <>
              <LanguageSwitcher
                currentLocale={currentLocale}
                label={tLang('label')}
                tone="marketing"
                testId="drawer-language-switcher"
              />
              <Link
                href="/login"
                className="block py-3 text-center text-[16px] text-pc-teal-ink no-underline"
                onClick={onClose}
              >
                {tHeader('guest.signIn')}
              </Link>
              <Link
                href="/signup"
                className="flex h-[46px] items-center justify-center rounded-[6px] bg-pc-crimson text-[16px] font-medium text-white no-underline transition-colors duration-base hover:bg-pc-crimson-hover"
                onClick={onClose}
              >
                {tHeader('guest.openAccount')}
              </Link>
            </>
          )}
        </footer>
      </div>
    </dialog>
  );
}
