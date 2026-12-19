'use client';

import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { Badge } from '@/components/ui/Badge/Badge';
import { ComingSoon } from '@/components/ui/ComingSoon/ComingSoon';

import { DashboardCard } from './DashboardCard';

/** Monthly revenue is not built yet: a "coming soon" tile that reads no data. */
export function RevenueTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const tSoon = useTranslations('comingSoon');

  return (
    <DashboardCard
      title={t('revenue.monthly')}
      data-testid="revenue-tile"
      titleExtra={<Badge tone="soon">{tSoon('badge')}</Badge>}
    >
      <ComingSoon layout="section" icon="receipt" body={t('revenue.soon')} />
    </DashboardCard>
  );
}
