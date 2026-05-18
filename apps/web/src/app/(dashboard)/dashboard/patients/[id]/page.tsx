import Link from 'next/link';

import { AttachmentUploader } from '@/features/patients/components/AttachmentUploader/AttachmentUploader';
import { PatientForm } from '@/features/patients/components/PatientForm/PatientForm';
import { PatientProfile } from '@/features/patients/components/PatientProfile/PatientProfile';

import styles from './page.module.css';

export const dynamic = 'force-dynamic';

interface PatientDetailPageProps {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function PatientDetailPage({
  params,
  searchParams,
}: PatientDetailPageProps): JSX.Element {
  const editing = searchParams.edit === '1';

  return (
    <main className={styles.page}>
      <Link href="/dashboard/patients" className={styles.back}>
        ← Back to patients
      </Link>
      {editing ? (
        <PatientForm mode="edit" patientId={params.id} />
      ) : (
        <>
          <PatientProfile patientId={params.id} />
          <AttachmentUploader patientId={params.id} />
        </>
      )}
    </main>
  );
}
