'use client';

import { schemas } from '@clinic/shared';
import { compareByIsoDesc, daysFromNowIso, epochIso, isoToLocalDate } from '@clinic/utils/date';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useAppointmentList } from '@/features/appointments/api/useAppointments';
import { SoapNoteForm } from '@/features/soap-notes/components/SoapNoteForm/SoapNoteForm';
import { SoapNoteItem } from '@/features/soap-notes/components/SoapNoteItem/SoapNoteItem';
import { useSoapNoteList } from '@/features/soap-notes/api/useSoapNotes';

// Computed once at module load so the React Query key never changes between renders.
// epochIso() is always "1970-01-01T00:00:00.000Z"; daysFromNowIso(365) only needs
// day-level precision — both are stable for the lifetime of a page visit.
const HISTORY_FROM = epochIso();
const HISTORY_TO = daysFromNowIso(365);

interface PatientAppointmentHistoryProps {
  patientId: string;
}

function AppointmentRow({
  appointment,
  patientId,
  soapNotes,
}: {
  appointment: schemas.AppointmentResponse;
  patientId: string;
  soapNotes: schemas.SoapNoteResponse[];
}): JSX.Element {
  const t = useTranslations('patients.profile');
  const tStatus = useTranslations('appointments.status');
  const [addingNote, setAddingNote] = useState(false);
  const linkedNote = soapNotes.find((n) => n.appointmentId === appointment.id);

  const date = isoToLocalDate(appointment.startsAt);

  return (
    <div
      className="border border-line rounded-md overflow-hidden"
      data-testid="appointment-history-row"
    >
      <div className="flex items-center gap-3 p-3 bg-surface-2">
        <span className="text-sm text-ink font-medium whitespace-nowrap">{date}</span>
        <span
          className="text-xs py-1 px-2 rounded-sm bg-line text-ink-2 whitespace-nowrap"
          data-cy={`status-${appointment.status}`}
        >
          {tStatus(appointment.status)}
        </span>
        {!linkedNote && !addingNote && (
          <button
            type="button"
            className="ms-auto py-1 px-3 bg-transparent border border-terra rounded-sm text-xs text-terra cursor-pointer"
            data-testid="add-soap-note"
            onClick={() => setAddingNote(true)}
          >
            {t('history.addSoapNote')}
          </button>
        )}
      </div>

      {addingNote && (
        <div className="p-3 border-t border-line">
          <SoapNoteForm
            patientId={patientId}
            appointmentId={appointment.id}
            onDone={() => setAddingNote(false)}
          />
        </div>
      )}

      {linkedNote && !addingNote && (
        <div className="p-3 border-t border-line">
          <SoapNoteItem note={linkedNote} patientId={patientId} />
        </div>
      )}
    </div>
  );
}

export function PatientAppointmentHistory({
  patientId,
}: PatientAppointmentHistoryProps): JSX.Element {
  const t = useTranslations('patients.profile.history');
  const { data: appointments, isPending: apptPending } = useAppointmentList({
    from: HISTORY_FROM,
    to: HISTORY_TO,
    patientId,
  });
  const { data: soapNotes = [] } = useSoapNoteList(patientId);

  if (apptPending) return <p className="text-sm text-ink-2">{t('loading')}</p>;

  const sorted = appointments
    ? [...appointments].sort((a, b) => compareByIsoDesc(a.startsAt, b.startsAt))
    : [];

  return (
    <section className="flex flex-col gap-4" data-testid="patient-appointment-history">
      <h2 className="text-lg font-semibold text-ink">{t('title')}</h2>
      {sorted.length === 0 ? (
        <p className="text-sm text-ink-2">{t('empty')}</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((appt) => (
            <AppointmentRow
              key={appt.id}
              appointment={appt}
              patientId={patientId}
              soapNotes={soapNotes}
            />
          ))}
        </div>
      )}
    </section>
  );
}
