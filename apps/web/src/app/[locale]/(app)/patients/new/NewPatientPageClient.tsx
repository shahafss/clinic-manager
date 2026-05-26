'use client';

import { useTranslations } from 'next-intl';

import { PatientForm } from '@/features/patients/components/PatientForm/PatientForm';
import { Link } from '@/i18n/routing';

import styles from './NewPatientPageClient.module.css';

export function NewPatientPageClient(): JSX.Element {
  const t = useTranslations('patients.form');

  return (
    <main className={styles.page}>
      <Link href="/patients" className={styles.back}>
        {t('back')}
      </Link>
      <PatientForm mode="create" />
    </main>
  );
}
