'use client';

import { schemas } from '@clinic/shared';
import { compareByIsoDesc, daysFromNowIso, epochIso } from '@clinic/utils/date';
import { useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { CalendarIcon } from '@/components/ui/icons/CalendarIcon';
import { useAppointmentList } from '@/features/appointments/api/useAppointments';
import { useSoapNoteList } from '@/features/soap-notes/api/useSoapNotes';

import { AppointmentRow } from './AppointmentRow';
import { CountBadge } from '../_shared/CountBadge';
import { SectionIcon } from '../_shared/SectionIcon';
import { SectionTitle } from '../_shared/SectionTitle';

const HISTORY_FROM = epochIso();
const HISTORY_TO = daysFromNowIso(365);

const ALL_STATUSES: schemas.AppointmentStatus[] = [
  'SCHEDULED',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
];

interface FilterState {
  status: schemas.AppointmentStatus | 'ALL';
  from: string;
  to: string;
}

interface PatientAppointmentHistoryProps {
  patientId: string;
}

export function PatientAppointmentHistory({
  patientId,
}: PatientAppointmentHistoryProps): JSX.Element {
  const t = useTranslations('patients.profile.history');
  const tStatus = useTranslations('appointments.status');

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<FilterState>({ status: 'ALL', from: '', to: '' });

  const { data: appointments, isPending } = useAppointmentList({
    from: HISTORY_FROM,
    to: HISTORY_TO,
    patientId,
  });
  const { data: soapNotes = [] } = useSoapNoteList(patientId);

  if (isPending) return <p className="text-sm text-ink-2">{t('loading')}</p>;

  const sorted = appointments
    ? [...appointments].sort((a, b) => compareByIsoDesc(a.startsAt, b.startsAt))
    : [];

  const filtered = sorted.filter((a) => {
    if (filter.status !== 'ALL' && a.status !== filter.status) return false;
    const dateStr = a.startsAt.slice(0, 10);
    if (filter.from && dateStr < filter.from) return false;
    if (filter.to && dateStr > filter.to) return false;
    return true;
  });

  const hasFilter = filter.status !== 'ALL' || Boolean(filter.from) || Boolean(filter.to);

  function toggleRow(id: string): void {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function setFilterField<K extends keyof FilterState>(key: K, value: FilterState[K]): void {
    setFilter((prev) => ({ ...prev, [key]: value }));
  }

  const ctrlClass =
    'py-1.5 px-2.5 rounded-md border border-line bg-surface text-sm text-ink outline-none cursor-pointer focus:border-terra';

  return (
    <section
      className="flex flex-col gap-0 bg-surface border border-line rounded-lg shadow-sm p-6"
      data-testid="patient-appointment-history"
    >
      {/* Section header */}
      <div className="flex items-center gap-2.5 mb-4">
        <SectionIcon>
          <CalendarIcon size={17} />
        </SectionIcon>
        <SectionTitle>{t('title')}</SectionTitle>
        <CountBadge n={sorted.length} />
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2.5 pb-3.5 border-b border-line mb-3.5">
        <select
          value={filter.status}
          onChange={(e) => setFilterField('status', e.target.value as FilterState['status'])}
          className={ctrlClass}
        >
          <option value="ALL">{t('filterAll')}</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {tStatus(s)}
            </option>
          ))}
        </select>
        <span className="text-xs font-semibold text-ink-3">{t('filterFrom')}</span>
        <input
          type="date"
          value={filter.from}
          onChange={(e) => setFilterField('from', e.target.value)}
          className={ctrlClass}
        />
        <span className="text-xs font-semibold text-ink-3">{t('filterTo')}</span>
        <input
          type="date"
          value={filter.to}
          onChange={(e) => setFilterField('to', e.target.value)}
          className={ctrlClass}
        />
        {hasFilter && (
          <button
            type="button"
            className="text-sm font-semibold text-terra bg-transparent border-none cursor-pointer py-1 px-2 rounded-sm hover:bg-terra-soft"
            onClick={() => setFilter({ status: 'ALL', from: '', to: '' })}
          >
            {t('filterClear')}
          </button>
        )}
      </div>

      {/* Appointment list */}
      <div className="max-h-96 overflow-y-auto flex flex-col gap-2 [scrollbar-width:thin]">
        {filtered.length === 0 ? (
          <p className="text-sm text-ink-3 text-center py-6 m-0">
            {sorted.length === 0 ? t('empty') : t('noResults')}
          </p>
        ) : (
          filtered.map((appt) => (
            <AppointmentRow
              key={appt.id}
              appt={appt}
              linkedNote={soapNotes.find((n) => n.appointmentId === appt.id)}
              patientId={patientId}
              expanded={!!expanded[appt.id]}
              onToggle={toggleRow}
            />
          ))
        )}
      </div>
    </section>
  );
}
