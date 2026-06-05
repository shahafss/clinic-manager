'use client';

import { useMemo } from 'react';
import { useTranslations, useFormatter } from 'next-intl';

import { initials, minutesBetween } from '@clinic/utils/dashboard';
import { compareByIsoAsc, isoToDate } from '@clinic/utils/date';

import { useRouter } from '@/i18n/routing';
import { useDashboardAgenda } from '../hooks/useDashboardAgenda';
import { AgendaTileSkeleton } from '../skeletons/AgendaTileSkeleton';
import { SectionHead } from './SectionHead';
import { AgendaRow } from './AgendaRow';
import type { AgendaRowVM } from './AgendaRow';
import styles from './AgendaTile.module.css';

export function AgendaTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();
  const router = useRouter();

  const { data, isPending, isError, refetch } = useDashboardAgenda();

  const rows: AgendaRowVM[] = useMemo(() => {
    if (!data?.items) return [];

    return data.items
      .filter((item) => item.status !== 'CANCELLED' && item.status !== 'NO_SHOW')
      .sort((a, b) => compareByIsoAsc(a.startsAt, b.startsAt))
      .map((item) => ({
        id: item.id,
        time: format.dateTime(isoToDate(item.startsAt), {
          hour: 'numeric',
          minute: '2-digit',
        }),
        durationMinutes: minutesBetween(item.startsAt, item.endsAt),
        patientName: `${item.patient.firstName} ${item.patient.lastName}`,
        patientInitials: initials(item.patient.firstName, item.patient.lastName),
        treatmentLabel: item.treatmentType.name,
        accentColor: item.treatmentType.color,
        status: item.status,
      }));
  }, [data?.items, format]);

  if (isPending) {
    return <AgendaTileSkeleton />;
  }

  return (
    <section
      className={`${styles.tile} cm-rise`}
      aria-label={t('agenda.title')}
      data-testid="agenda-tile"
    >
      <SectionHead
        titleKey="agenda.title"
        subKey="agenda.subtitle"
        icon="calendar"
        actionKey="agenda.viewCalendar"
        onAction={() => router.push('/calendar')}
      />

      {isError && (
        <div className={styles.error} role="alert" data-testid="agenda-error">
          <p>{t('agenda.errorRetry')}</p>
          <button
            type="button"
            className={styles.retryBtn}
            data-testid="agenda-retry"
            onClick={() => refetch()}
          >
            {t('retry')}
          </button>
        </div>
      )}

      {!isError && rows.length === 0 && (
        <p className={styles.empty} data-testid="agenda-empty">
          {t('agenda.empty')}
        </p>
      )}

      {!isError && rows.length > 0 && (
        <ul className={`${styles.list} cm-scroll`} aria-label={t('agenda.title')}>
          {rows.map((vm) => (
            <AgendaRow key={vm.id} vm={vm} />
          ))}
        </ul>
      )}
    </section>
  );
}
