'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@clinic/ui';

import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { Link } from '@/i18n/routing';

export function HeroCta(): JSX.Element {
  const t = useTranslations('marketing.hero');
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return <Button disabled>{t('cta')}</Button>;
  }

  if (user) {
    return (
      <Link href="/dashboard">
        <Button>{t('dashboard')}</Button>
      </Link>
    );
  }

  return (
    <Link href="/login">
      <Button>{t('cta')}</Button>
    </Link>
  );
}
