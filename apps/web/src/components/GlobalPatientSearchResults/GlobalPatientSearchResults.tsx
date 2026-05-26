'use client';

import { schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';

import { useRouter } from '@/i18n/routing';

import styles from './GlobalPatientSearchResults.module.css';

interface GlobalPatientSearchResultsProps {
  results: schemas.PatientResponse[];
  activeIndex: number;
  listboxId: string;
  onSelect: (id: string) => void;
}

export function GlobalPatientSearchResults({
  results,
  activeIndex,
  listboxId,
  onSelect,
}: GlobalPatientSearchResultsProps): JSX.Element {
  const t = useTranslations('header.search');
  const router = useRouter();

  function handleClick(id: string): void {
    onSelect(id);
    router.push(`/patients/${id}`);
  }

  return (
    <ul role="listbox" id={listboxId} className={styles.listbox} aria-label={t('resultsLabel')}>
      {results.map((patient, i) => (
        <li
          key={patient.id}
          role="option"
          aria-selected={i === activeIndex}
          className={`${styles.option} ${i === activeIndex ? styles.active : ''}`}
          data-testid="global-patient-search-result"
          onMouseDown={(e) => {
            e.preventDefault();
            handleClick(patient.id);
          }}
        >
          <span className={styles.name}>{patient.fullName}</span>
          <span className={styles.phone}>{patient.phoneE164}</span>
        </li>
      ))}
    </ul>
  );
}
