import Link from 'next/link';

import { PatientSearch } from '@/features/patients/components/PatientSearch/PatientSearch';
import { PatientTable } from '@/features/patients/components/PatientTable/PatientTable';

import styles from './page.module.css';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Patients' };

export default function PatientsPage(): JSX.Element {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Patients</h1>
        <Link href="/dashboard/patients/new" className={styles.newButton} data-cy="new-patient">
          New patient
        </Link>
      </header>
      <PatientSearch />
      <PatientTable />
    </main>
  );
}
