'use client';
import { useTranslations } from 'next-intl';

import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { Link } from '@/i18n/routing';

import type { JSX } from 'react';

const LINK_CLASSES = 'text-pc-footer-text no-underline hover:underline hover:underline-offset-4';

/** Footer account actions: sign in and sign up for guests (also while loading), dashboard when signed in. */
export function FooterAccountLinks(): JSX.Element {
  const tHeader = useTranslations('header');
  const tFooter = useTranslations('marketing.footer');
  const { data: user } = useCurrentUser();

  if (user) {
    return (
      <Link href="/dashboard" className={LINK_CLASSES} data-testid="footer-dashboard">
        {tFooter('dashboard')}
      </Link>
    );
  }

  return (
    <>
      <Link href="/login" className={LINK_CLASSES} data-testid="footer-signin">
        {tHeader('guest.signIn')}
      </Link>
      <Link href="/signup" className={LINK_CLASSES} data-testid="footer-signup">
        {tHeader('guest.openAccount')}
      </Link>
    </>
  );
}
