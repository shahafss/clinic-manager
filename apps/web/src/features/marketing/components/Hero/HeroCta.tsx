'use client';

import Link from 'next/link';

import { Button } from '@clinic/ui';

import { useCurrentUser } from '@/features/auth/api/useCurrentUser';

import { HERO_CTA_LABEL } from '../../content';

export function HeroCta(): JSX.Element {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return <Button disabled>{HERO_CTA_LABEL}</Button>;
  }

  if (user) {
    return (
      <Link href="/dashboard">
        <Button>Go to Dashboard</Button>
      </Link>
    );
  }

  return (
    <Link href="/login">
      <Button>{HERO_CTA_LABEL}</Button>
    </Link>
  );
}
