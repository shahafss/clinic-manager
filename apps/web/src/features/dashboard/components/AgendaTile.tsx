'use client';

import { nextAgendaItemId, todayAgendaRows } from '@clinic/utils/dashboard';
import { useNow, useTranslations } from 'next-intl';
import { useMemo, type JSX } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink/ButtonLink';
import { useIsMobile } from '@/lib/useIsMobile';
import { useMounted } from '@/lib/useMounted';

import { useDashboardAgenda } from '../hooks/useDashboardAgenda';
import { AgendaTileSkeleton } from '../skeletons/AgendaTileSkeleton';
import { AgendaRow } from './AgendaRow';
import { DashboardCard } from './DashboardCard';
import { TileError } from './TileError';

export function AgendaTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const now = useNow({ updateInterval: 60_000 });
  const mounted = useMounted();
  const isMobile = useIsMobile();
  const { data, isPending, isError, refetch } = useDashboardAgenda();

  const rows = useMemo(() => todayAgendaRows(data?.items ?? []), [data?.items]);
  const nextId = mounted ? nextAgendaItemId(rows, now) : null;

  if (isPending) {
    return <AgendaTileSkeleton />;
  }

  return (
    <DashboardCard
      title={t('agenda.title')}
      data-testid="agenda-tile"
      aside={
        <ButtonLink href="/calendar" variant="quiet" size="sm">
          {t('agenda.viewCalendar')}
        </ButtonLink>
      }
    >
      {isError ? (
        <TileError
          message={t('agenda.errorRetry')}
          retryLabel={t('retry')}
          onRetry={() => refetch()}
          errorTestId="agenda-error"
          retryTestId="agenda-retry"
        />
      ) : rows.length === 0 ? (
        <p className="m-0 text-[14px] text-pc-quiet" data-testid="agenda-empty">
          {t('agenda.empty')}
        </p>
      ) : (
        <ul
          aria-label={t('agenda.title')}
          className="m-0 max-h-[420px] list-none overflow-y-auto p-0"
        >
          {rows.map((item) => (
            <AgendaRow key={item.id} item={item} isNext={item.id === nextId} isMobile={isMobile} />
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
