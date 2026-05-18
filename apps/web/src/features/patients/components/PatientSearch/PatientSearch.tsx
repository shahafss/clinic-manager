'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ChangeEvent } from 'react';

import styles from './PatientSearch.module.css';

/** Search box for the patient directory — keeps the query term in the URL. */
export function PatientSearch(): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const params = new URLSearchParams(searchParams.toString());
    const value = event.target.value.trim();
    if (value) {
      params.set('q', value);
    } else {
      params.delete('q');
    }
    params.delete('page');
    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname);
  }

  return (
    <div className={styles.search}>
      <input
        type="search"
        className={styles.input}
        placeholder="Search by name or phone…"
        aria-label="Search patients"
        data-cy="patient-search"
        defaultValue={searchParams.get('q') ?? ''}
        onChange={handleChange}
      />
    </div>
  );
}
