'use client';

import { useTranslations } from 'next-intl';

import { useDeletePatient, usePatient } from '@/features/patients/api/usePatients';
import { Link, useRouter } from '@/i18n/routing';

import styles from './PatientProfile.module.css';

/** Read-only patient profile with personal details and an appointment-history slot. */
export function PatientProfile({ patientId }: { patientId: string }): JSX.Element {
  const router = useRouter();
  const t = useTranslations('patients.profile');
  const { data: patient, isPending, isError } = usePatient(patientId);
  const deletePatient = useDeletePatient();

  if (isPending) return <p className={styles.state}>{t('loading')}</p>;
  if (isError || !patient) return <p className={styles.state}>{t('notFound')}</p>;

  async function handleDelete(): Promise<void> {
    const confirmed = window.confirm(t('deleteConfirm'));
    if (!confirmed) return;
    await deletePatient.mutateAsync(patientId);
    router.push('/patients');
  }

  return (
    <article className={styles.profile} data-cy="patient-profile">
      <header className={styles.header}>
        <h1 className={styles.name}>{patient.fullName}</h1>
        <div className={styles.actions}>
          <Link
            href={`/patients/${patient.id}?edit=1`}
            className={styles.editButton}
            data-cy="edit-patient"
          >
            {t('edit')}
          </Link>
          <button
            type="button"
            className={styles.deleteButton}
            onClick={handleDelete}
            disabled={deletePatient.isPending}
            data-cy="delete-patient"
          >
            {t('delete')}
          </button>
        </div>
      </header>

      <dl className={styles.details}>
        <div className={styles.detail}>
          <dt className={styles.term}>{t('details.phone')}</dt>
          <dd className={styles.value}>{patient.phoneE164}</dd>
        </div>
        <div className={styles.detail}>
          <dt className={styles.term}>{t('details.email')}</dt>
          <dd className={styles.value}>{patient.email ?? '—'}</dd>
        </div>
        <div className={styles.detail}>
          <dt className={styles.term}>{t('details.mainComplaint')}</dt>
          <dd className={styles.value}>{patient.mainComplaint ?? '—'}</dd>
        </div>
        <div className={styles.detail}>
          <dt className={styles.term}>{t('details.notes')}</dt>
          <dd className={styles.value}>{patient.notes ?? '—'}</dd>
        </div>
      </dl>
    </article>
  );
}
