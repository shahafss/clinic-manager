'use client';

import { mixSegments } from '@clinic/utils/dashboard';
import { useFormatter, useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { TintSwatch } from '@/components/ui/TintSwatch/TintSwatch';

import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import { TreatmentMixTileSkeleton } from '../skeletons/TreatmentMixTileSkeleton';
import { DashboardCard } from './DashboardCard';
import { TileError } from './TileError';
import { TreatmentMixBar } from './TreatmentMixBar';

export function TreatmentMixTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();
  const { data, isPending, isError, refetch } = useDashboardMetrics();

  if (isPending) {
    return <TreatmentMixTileSkeleton />;
  }

  const segments = mixSegments(data?.treatmentMix ?? []);

  return (
    <DashboardCard
      title={t('treatmentMix.title')}
      data-testid="treatment-mix-tile"
      titleExtra={<span className="text-[13.5px] text-pc-quiet">{t('treatmentMix.sub')}</span>}
    >
      {isError || !data ? (
        <TileError message={t('errorRetry')} retryLabel={t('retry')} onRetry={() => refetch()} />
      ) : segments.length === 0 ? (
        <p className="m-0 text-[14px] text-pc-quiet">{t('treatmentMix.empty')}</p>
      ) : (
        <>
          <TreatmentMixBar segments={segments} />
          <ul className="m-0 grid list-none grid-cols-2 gap-x-[14px] gap-y-[8px] p-0 text-[14px] max-[640px]:grid-cols-1">
            {segments.map((segment) => (
              <li key={segment.name} className="flex items-center gap-[8px]">
                <TintSwatch colorHex={segment.color} size={14} />
                <bdi title={segment.name} className="min-w-0 truncate">
                  {segment.name}
                </bdi>
                <span className="ms-auto font-medium tabular-nums text-pc-plum">
                  {format.number(segment.count)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </DashboardCard>
  );
}
