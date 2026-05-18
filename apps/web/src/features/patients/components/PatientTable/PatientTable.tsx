'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { usePatientList } from '@/features/patients/api/usePatients';

import styles from './PatientTable.module.css';

const PAGE_SIZE = 20;

/** Paginated patient directory listing — driven by the `q`/`page` URL params. */
export function PatientTable(): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'));

  const { data, isPending, isError } = usePatientList({ q, page, pageSize: PAGE_SIZE });

  function goToPage(next: number): void {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(next));
    router.replace(`${pathname}?${params.toString()}`);
  }

  if (isPending) return <p className={styles.state}>Loading patients…</p>;
  if (isError) return <p className={styles.state}>Could not load patients.</p>;
  if (data.items.length === 0) return <p className={styles.state}>No patients found</p>;

  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <div className={styles.wrapper}>
      <div className={styles.head} aria-hidden="true">
        <span>Name</span>
        <span>Phone</span>
        <span>Email</span>
      </div>
      <ul className={styles.list}>
        {data.items.map((patient) => (
          <li key={patient.id}>
            <Link
              href={`/dashboard/patients/${patient.id}`}
              className={styles.row}
              data-cy="patient-row"
            >
              <span className={styles.name}>{patient.fullName}</span>
              <span className={styles.muted}>{patient.phoneE164}</span>
              <span className={styles.muted}>{patient.email ?? '—'}</span>
            </Link>
          </li>
        ))}
      </ul>
      {totalPages > 1 && (
        <div className={styles.pager}>
          <button
            type="button"
            className={styles.pagerButton}
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            Previous
          </button>
          <span className={styles.muted}>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className={styles.pagerButton}
            disabled={page >= totalPages}
            onClick={() => goToPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
