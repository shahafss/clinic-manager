'use client';

import Link from 'next/link';

import { AttachmentUploader } from '@/features/patients/components/AttachmentUploader/AttachmentUploader';
import { PatientForm } from '@/features/patients/components/PatientForm/PatientForm';
import { PatientProfile } from '@/features/patients/components/PatientProfile/PatientProfile';

import styles from './PatientDetailPageClient.module.css';

interface PatientDetailPageClientProps {
  readonly patientId: string;
  readonly editing: boolean;
}

export function PatientDetailPageClient({
  patientId,
  editing,
}: PatientDetailPageClientProps): JSX.Element {
  return (
    <main className={styles.page}>
      <Link href="/dashboard/patients" className={styles.back}>
        ← Back to patients
      </Link>
      {editing ? (
        <PatientForm mode="edit" patientId={patientId} />
      ) : (
        <>
          <PatientProfile patientId={patientId} />
          <AttachmentUploader patientId={patientId} />
        </>
      )}
    </main>
  );
}
