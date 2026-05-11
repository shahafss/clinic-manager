import { Button } from '@clinic/ui';
import Link from 'next/link';

import styles from './page.module.css';

export default function HomePage(): JSX.Element {
  return (
    <main className={styles.main} data-testid="marketing-home">
      <span className={styles.eyebrow}>Clinic Manager</span>
      <h1 className={styles.title}>Run your clinic without the spreadsheets.</h1>
      <p className={styles.subtitle}>
        Appointments, patient records, WhatsApp reminders, and invoicing — in one place.
      </p>
      <div className={styles['cta-row']}>
        <Link href="/signup">
          <Button>Start free trial</Button>
        </Link>
        <Link href="/pricing">
          <Button variant="secondary">See pricing</Button>
        </Link>
      </div>
    </main>
  );
}
