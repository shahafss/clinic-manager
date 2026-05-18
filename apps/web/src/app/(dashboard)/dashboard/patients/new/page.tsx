import Link from 'next/link';

import { PatientForm } from '@/features/patients/components/PatientForm/PatientForm';

import styles from './page.module.css';

export const metadata = { title: 'New patient' };

export default function NewPatientPage(): JSX.Element {
  return (
    <main className={styles.page}>
      <Link href="/dashboard/patients" className={styles.back}>
        ← Back to patients
      </Link>
      <PatientForm mode="create" />
    </main>
  );
}
