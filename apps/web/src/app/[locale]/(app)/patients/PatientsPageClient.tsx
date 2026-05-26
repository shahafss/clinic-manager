'use client';

import { useTranslations } from 'next-intl';

import { PatientSearch } from '@/features/patients/components/PatientSearch/PatientSearch';
import { PatientTable } from '@/features/patients/components/PatientTable/PatientTable';
import { Link } from '@/i18n/routing';

import styles from './PatientsPageClient.module.css';

export function PatientsPageClient(): JSX.Element {
  const t = useTranslations('patients.list');

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('title')}</h1>
        <Link href="/patients/new" className={styles.newButton} data-cy="new-patient">
          {t('add')}
        </Link>
      </header>
      <PatientSearch />
      <PatientTable />
    </main>
  );
}
