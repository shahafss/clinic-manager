'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useDeletePatient, usePatient } from '@/features/patients/api/usePatients';

import styles from './PatientProfile.module.css';

/** Read-only patient profile with personal details and an appointment-history slot. */
export function PatientProfile({ patientId }: { patientId: string }): JSX.Element {
  const router = useRouter();
  const { data: patient, isPending, isError } = usePatient(patientId);
  const deletePatient = useDeletePatient();

  if (isPending) return <p className={styles.state}>Loading patient…</p>;
  if (isError || !patient) return <p className={styles.state}>Patient not found.</p>;

  async function handleDelete(): Promise<void> {
    const confirmed = window.confirm(
      'Delete this patient? Their record will be removed from the directory.',
    );
    if (!confirmed) return;
    await deletePatient.mutateAsync(patientId);
    router.push('/dashboard/patients');
  }

  return (
    <article className={styles.profile} data-cy="patient-profile">
      <header className={styles.header}>
        <h1 className={styles.name}>{patient.fullName}</h1>
        <div className={styles.actions}>
          <Link
            href={`/dashboard/patients/${patient.id}?edit=1`}
            className={styles.editButton}
            data-cy="edit-patient"
          >
            Edit
          </Link>
          <button
            type="button"
            className={styles.deleteButton}
            onClick={handleDelete}
            disabled={deletePatient.isPending}
            data-cy="delete-patient"
          >
            Delete
          </button>
        </div>
      </header>

      <dl className={styles.details}>
        <div className={styles.detail}>
          <dt className={styles.term}>Phone</dt>
          <dd className={styles.value}>{patient.phoneE164}</dd>
        </div>
        <div className={styles.detail}>
          <dt className={styles.term}>Email</dt>
          <dd className={styles.value}>{patient.email ?? '—'}</dd>
        </div>
        <div className={styles.detail}>
          <dt className={styles.term}>Main complaint</dt>
          <dd className={styles.value}>{patient.mainComplaint ?? '—'}</dd>
        </div>
        <div className={styles.detail}>
          <dt className={styles.term}>Notes</dt>
          <dd className={styles.value}>{patient.notes ?? '—'}</dd>
        </div>
      </dl>

      <section className={styles.history}>
        <h2 className={styles.sectionTitle}>Appointment history</h2>
        <p className={styles.placeholder}>
          Appointment history will appear here once scheduling is available.
        </p>
      </section>
    </article>
  );
}
