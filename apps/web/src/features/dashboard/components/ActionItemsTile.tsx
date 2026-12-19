'use client';

import { attentionItems } from '@clinic/utils/dashboard';
import { useNow, useTranslations } from 'next-intl';
import { useMemo, useRef, type JSX } from 'react';

import { Badge } from '@/components/ui/Badge/Badge';
import { useMounted } from '@/lib/useMounted';

import { DASHBOARD_LIST_CLASSES } from '../dashboardRowClasses';
import { useActionItems } from '../hooks/useActionItems';
import { ListTileSkeleton } from '../skeletons/ListTileSkeleton';
import { AttentionRow } from './AttentionRow';
import { DashboardAppointmentDialogs } from './DashboardAppointmentDialogs';
import { DashboardCard } from './DashboardCard';
import { TileError } from './TileError';

export function ActionItemsTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const now = useNow({ updateInterval: 60_000 });
  const mounted = useMounted();
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const { data, dataUpdatedAt, isPending, isError, refetch } = useActionItems();

  const items = useMemo(() => attentionItems(data?.items ?? []), [data?.items]);

  if (isPending) {
    return <ListTileSkeleton title={t('attention.title')} data-testid="action-items-skeleton" />;
  }

  return (
    <DashboardAppointmentDialogs titleRef={titleRef} listUpdatedAt={dataUpdatedAt}>
      {({ open, loadingAppointmentId }) => (
        <DashboardCard
          title={t('attention.title')}
          data-testid="action-items-tile"
          titleRef={titleRef}
          titleTabIndex={-1}
          titleExtra={
            !isError && items.length > 0 ? <Badge tone="warn">{items.length}</Badge> : null
          }
        >
          {isError ? (
            <TileError
              message={t('attention.errorRetry')}
              retryLabel={t('retry')}
              onRetry={() => refetch()}
            />
          ) : items.length === 0 ? (
            <p className="m-0 text-[14px] text-pc-quiet" data-testid="action-items-empty">
              {t('attention.empty')}
            </p>
          ) : (
            <ul aria-label={t('attention.title')} className={DASHBOARD_LIST_CLASSES}>
              {items.map((item) => (
                <AttentionRow
                  key={`${item.type}-${item.appointmentId}`}
                  item={item}
                  now={mounted ? now : null}
                  isOpening={loadingAppointmentId === item.appointmentId}
                  onOpen={open}
                />
              ))}
            </ul>
          )}
        </DashboardCard>
      )}
    </DashboardAppointmentDialogs>
  );
}
