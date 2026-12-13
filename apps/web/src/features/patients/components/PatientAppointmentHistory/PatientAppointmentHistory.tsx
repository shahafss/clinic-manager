'use client';

import { schemas } from '@clinic/shared';
import { APPOINTMENT_STATUSES } from '@clinic/utils/appointment';
import { compareByIsoDesc } from '@clinic/utils/date';
import {
  EMPTY_APPOINTMENT_FILTER,
  filterAppointments,
  hasActiveFilter,
  isAppointmentStatusFilter,
  type AppointmentFilter,
} from '@clinic/utils/patient';
import { useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { Badge } from '@/components/ui/Badge/Badge';
import { Button } from '@/components/ui/Button/Button';
import { SelectField } from '@/components/ui/SelectField/SelectField';
import { TextField } from '@/components/ui/TextField/TextField';
import { useAppointmentList } from '@/features/appointments/api/useAppointments';
import { useSoapNoteList } from '@/features/soap-notes/api/useSoapNotes';

import { AppointmentRow } from './AppointmentRow';
import {
  APPOINTMENT_HISTORY_FROM,
  APPOINTMENT_HISTORY_TO,
} from '../../lib/appointmentHistoryWindow';
import { patientSectionDomId } from '../../lib/patientSections';
import { PatientSection } from '../PatientSection/PatientSection';

interface PatientAppointmentHistoryProps {
  patientId: string;
  /** The page's treatment types (passed down, not fetched); `undefined` while loading. */
  treatmentTypes: readonly schemas.TreatmentTypeResponse[] | undefined;
}

export function PatientAppointmentHistory({
  patientId,
  treatmentTypes,
}: PatientAppointmentHistoryProps): JSX.Element {
  const t = useTranslations('patients.profile.history');
  const tStatus = useTranslations('patients.record.status');

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<AppointmentFilter>(EMPTY_APPOINTMENT_FILTER);

  const { data: appointments, isPending } = useAppointmentList({
    from: APPOINTMENT_HISTORY_FROM,
    to: APPOINTMENT_HISTORY_TO,
    patientId,
  });
  const { data: soapNotes = [] } = useSoapNoteList(patientId);

  const sorted = appointments
    ? [...appointments].sort((a, b) => compareByIsoDesc(a.startsAt, b.startsAt))
    : [];

  const filtered = filterAppointments(sorted, filter);

  function toggleRow(id: string): void {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function setFilterField<K extends keyof AppointmentFilter>(
    key: K,
    value: AppointmentFilter[K],
  ): void {
    setFilter((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <PatientSection
      id={patientSectionDomId('appointments')}
      title={t('title')}
      data-testid="patient-appointment-history"
      badge={
        isPending ? null : (
          <Badge tone="neutral" size="sm">
            {sorted.length}
          </Badge>
        )
      }
      actions={
        <div className="w-[190px] max-[640px]:w-[150px]">
          <SelectField
            id="appointment-history-status"
            label={t('filterStatus')}
            hideLabel
            value={filter.status}
            onChange={(event) => {
              const { value } = event.target;
              if (isAppointmentStatusFilter(value)) setFilterField('status', value);
            }}
          >
            <option value="ALL">{t('filterAll')}</option>
            {APPOINTMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {tStatus(status)}
              </option>
            ))}
          </SelectField>
        </div>
      }
    >
      <div className="mb-[12px] flex flex-wrap items-end gap-[12px] border-0 border-b border-solid border-pc-hair pb-[14px]">
        <TextField
          id="appointment-history-from"
          type="date"
          label={t('filterFrom')}
          value={filter.from}
          onChange={(event) => setFilterField('from', event.target.value)}
        />
        <TextField
          id="appointment-history-to"
          type="date"
          label={t('filterTo')}
          value={filter.to}
          onChange={(event) => setFilterField('to', event.target.value)}
        />
        {hasActiveFilter(filter) && (
          <Button variant="quiet" onClick={() => setFilter(EMPTY_APPOINTMENT_FILTER)}>
            {t('filterClear')}
          </Button>
        )}
      </div>

      <div className="flex max-h-[384px] flex-col overflow-y-auto pe-[4px] [scrollbar-width:thin]">
        {isPending ? (
          <p className="m-0 py-[24px] text-center text-[14px] text-pc-quiet">{t('loading')}</p>
        ) : filtered.length === 0 ? (
          <p className="m-0 py-[24px] text-center text-[14px] text-pc-quiet">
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
              treatmentTypes={treatmentTypes}
            />
          ))
        )}
      </div>
    </PatientSection>
  );
}
