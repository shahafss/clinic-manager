'use client';

import { schemas } from '@clinic/shared';
import { compareByIsoDesc, daysFromNowIso, epochIso, isoToLocalDate } from '@clinic/utils/date';
import { useState } from 'react';

import { useAppointmentList } from '@/features/appointments/api/useAppointments';
import { SoapNoteForm } from '@/features/soap-notes/components/SoapNoteForm/SoapNoteForm';
import { SoapNoteItem } from '@/features/soap-notes/components/SoapNoteItem/SoapNoteItem';
import { useSoapNoteList } from '@/features/soap-notes/api/useSoapNotes';

import styles from './PatientAppointmentHistory.module.css';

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
  const [addingNote, setAddingNote] = useState(false);
  const linkedNote = soapNotes.find((n) => n.appointmentId === appointment.id);

  const date = isoToLocalDate(appointment.startsAt);

  return (
    <div className={styles.row} data-testid="appointment-history-row">
      <div className={styles.rowHeader}>
        <span className={styles.date}>{date}</span>
        <span className={styles.status} data-cy={`status-${appointment.status}`}>
          {appointment.status}
        </span>
        {!linkedNote && !addingNote && (
          <button
            type="button"
            className={styles.addNoteButton}
            data-testid="add-soap-note"
            onClick={() => setAddingNote(true)}
          >
            Add SOAP Note
          </button>
        )}
      </div>

      {addingNote && (
        <div className={styles.form}>
          <SoapNoteForm
            patientId={patientId}
            appointmentId={appointment.id}
            onDone={() => setAddingNote(false)}
          />
        </div>
      )}

      {linkedNote && !addingNote && (
        <div className={styles.note}>
          <SoapNoteItem note={linkedNote} patientId={patientId} />
        </div>
      )}
    </div>
  );
}

export function PatientAppointmentHistory({
  patientId,
}: PatientAppointmentHistoryProps): JSX.Element {
  const { data: appointments, isPending: apptPending } = useAppointmentList({
    from: HISTORY_FROM,
    to: HISTORY_TO,
    patientId,
  });
  const { data: soapNotes = [] } = useSoapNoteList(patientId);

  if (apptPending) return <p className={styles.state}>Loading history…</p>;

  const sorted = appointments
    ? [...appointments].sort((a, b) => compareByIsoDesc(a.startsAt, b.startsAt))
    : [];

  return (
    <section className={styles.section} data-testid="patient-appointment-history">
      <h2 className={styles.title}>Appointment History</h2>
      {sorted.length === 0 ? (
        <p className={styles.empty}>No appointments yet.</p>
      ) : (
        <div className={styles.rows}>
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
