'use client';

import Link from 'next/link';
import { useState } from 'react';

import { AttachmentList } from '@/features/patients/components/AttachmentList/AttachmentList';
import { AttachmentUploader } from '@/features/patients/components/AttachmentUploader/AttachmentUploader';
import { PatientAppointmentHistory } from '@/features/patients/components/PatientAppointmentHistory/PatientAppointmentHistory';
import { PatientForm } from '@/features/patients/components/PatientForm/PatientForm';
import { PatientProfile } from '@/features/patients/components/PatientProfile/PatientProfile';
import { SoapNoteForm } from '@/features/soap-notes/components/SoapNoteForm/SoapNoteForm';
import { SoapNoteList } from '@/features/soap-notes/components/SoapNoteList/SoapNoteList';

import styles from './PatientDetailPageClient.module.css';

interface PatientDetailPageClientProps {
  readonly patientId: string;
  readonly editing: boolean;
}

export function PatientDetailPageClient({
  patientId,
  editing,
}: PatientDetailPageClientProps): JSX.Element {
  const [addingUnlinkedNote, setAddingUnlinkedNote] = useState(false);

  return (
    <main className={styles.page}>
      <Link href="/patients" className={styles.back}>
        ← Back to patients
      </Link>
      {editing ? (
        <PatientForm mode="edit" patientId={patientId} />
      ) : (
        <>
          <PatientProfile patientId={patientId} />

          <section className={styles.section} data-testid="attachments-section">
            <h2 className={styles.sectionTitle}>Attachments</h2>
            <AttachmentUploader patientId={patientId} />
            <AttachmentList patientId={patientId} />
          </section>

          <PatientAppointmentHistory patientId={patientId} />

          <section className={styles.section} data-testid="unlinked-notes-section">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>General Notes</h2>
              {!addingUnlinkedNote && (
                <button
                  type="button"
                  className={styles.addButton}
                  data-testid="add-unlinked-soap-note"
                  onClick={() => setAddingUnlinkedNote(true)}
                >
                  + Add Note
                </button>
              )}
            </div>
            {addingUnlinkedNote && (
              <SoapNoteForm patientId={patientId} onDone={() => setAddingUnlinkedNote(false)} />
            )}
            <SoapNoteList patientId={patientId} />
          </section>
        </>
      )}
    </main>
  );
}
