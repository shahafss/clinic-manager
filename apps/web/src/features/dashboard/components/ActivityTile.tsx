'use client';

import { activityWhen } from '@clinic/utils/dashboard';
import { isoToDate } from '@clinic/utils/date';
import { useFormatter, useNow, useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { Icon } from '@/components/ui/Icon/Icon';
import { useMounted } from '@/lib/useMounted';

import { DASHBOARD_ROW_CLASSES } from '../dashboardRowClasses';
import { useDashboardActivity } from '../hooks/useDashboardActivity';
import { ActivityTileSkeleton } from '../skeletons/ActivityTileSkeleton';
import { DashboardCard } from './DashboardCard';
import { TileError } from './TileError';

export function ActivityTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const mounted = useMounted();
  const { data, isPending, isError, refetch } = useDashboardActivity(10);

  if (isPending) {
    return <ActivityTileSkeleton />;
  }

  const items = data?.items ?? [];

  return (
    <DashboardCard title={t('activity.title')} data-testid="activity-tile">
      {isError ? (
        <TileError
          message={t('activity.errorRetry')}
          retryLabel={t('retry')}
          onRetry={() => refetch()}
          errorTestId="activity-error"
          retryTestId="activity-retry"
        />
      ) : items.length === 0 ? (
        <p className="m-0 text-[14px] text-pc-quiet" data-testid="activity-empty">
          {t('activity.empty')}
        </p>
      ) : (
        <ul
          aria-label={t('activity.title')}
          className="m-0 max-h-[340px] list-none overflow-y-auto p-0"
        >
          {items.map((item) => {
            const occurredAt = isoToDate(item.occurredAt);
            return (
              <li
                key={`${item.type}-${item.id}`}
                className={`${DASHBOARD_ROW_CLASSES} !items-start`}
              >
                <Icon
                  name={item.type === 'patient_added' ? 'user' : 'note'}
                  size={18}
                  aria-hidden="true"
                  className="mt-[2px] shrink-0 text-pc-quiet"
                />
                <span className="min-w-0 flex-1 break-words">
                  <bdi className="font-medium text-pc-plum">{item.patientName}</bdi>
                  {' · '}
                  {item.type === 'patient_added'
                    ? t('activity.patientAdded')
                    : t('activity.soapNote')}
                </span>
                <span className="mt-[1px] shrink-0 whitespace-nowrap text-[13.5px] tabular-nums text-pc-quiet">
                  {mounted && activityWhen(item.occurredAt, now) === 'time'
                    ? format.dateTime(occurredAt, { hour: '2-digit', minute: '2-digit' })
                    : format.dateTime(occurredAt, { day: 'numeric', month: 'short' })}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
