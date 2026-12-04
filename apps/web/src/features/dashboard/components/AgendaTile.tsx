'use client';

import { useMemo, type JSX } from 'react';
import { useTranslations, useFormatter } from 'next-intl';

import { initials, minutesBetween } from '@clinic/utils/dashboard';
import { compareByIsoAsc, isoToDate } from '@clinic/utils/date';

import { useRouter } from '@/i18n/routing';
import { useDashboardAgenda } from '../hooks/useDashboardAgenda';
import { AgendaTileSkeleton } from '../skeletons/AgendaTileSkeleton';
import { SectionHead } from './SectionHead';
import { AgendaRow } from './AgendaRow';
import type { AgendaRowVM } from './AgendaRow';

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
      className="cm-rise bg-surface rounded-lg p-7 shadow-sm flex flex-col min-h-0"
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
        <div
          className="flex flex-col items-center gap-[10px] py-6 text-center"
          role="alert"
          data-testid="agenda-error"
        >
          <p className="m-0 text-ink-2 text-base">{t('agenda.errorRetry')}</p>
          <button
            type="button"
            className="text-sm font-semibold text-terra bg-terra-soft border-none rounded-pill py-[6px] px-4 cursor-pointer transition-colors duration-[150ms] ease-linear hover:bg-[color-mix(in_srgb,var(--terra)_18%,white)] focus-visible:outline-2 focus-visible:outline focus-visible:outline-terra focus-visible:outline-offset-2"
            data-testid="agenda-retry"
            onClick={() => refetch()}
          >
            {t('retry')}
          </button>
        </div>
      )}

      {!isError && rows.length === 0 && (
        <p className="text-ink-3 text-base text-center py-8 m-0" data-testid="agenda-empty">
          {t('agenda.empty')}
        </p>
      )}

      {!isError && rows.length > 0 && (
        <ul
          className="cm-scroll flex-1 overflow-y-auto max-h-[420px] p-0 m-0 list-none"
          aria-label={t('agenda.title')}
        >
          {rows.map((vm) => (
            <AgendaRow key={vm.id} vm={vm} />
          ))}
        </ul>
      )}
    </section>
  );
}
