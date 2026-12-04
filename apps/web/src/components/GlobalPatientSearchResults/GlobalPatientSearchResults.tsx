'use client';
import clsx from 'clsx';
import { schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';

import { useRouter } from '@/i18n/routing';

import type { JSX } from 'react';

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
    <ul
      role="listbox"
      id={listboxId}
      className="absolute top-[calc(100%+4px)] inset-x-0 z-overlay list-none py-1 m-0 bg-surface border border-line rounded-md shadow-md max-h-80 overflow-y-auto"
      aria-label={t('resultsLabel')}
    >
      {results.map((patient, i) => (
        <li
          key={patient.id}
          role="option"
          aria-selected={i === activeIndex}
          className={clsx(
            'flex items-center gap-3 py-2 px-3 cursor-pointer',
            i === activeIndex ? 'bg-surface-3' : 'hover:bg-surface-3',
          )}
          data-testid="global-patient-search-result"
          onMouseDown={(e) => {
            e.preventDefault();
            handleClick(patient.id);
          }}
        >
          <span className="text-sm text-ink font-medium">{patient.fullName}</span>
          <span className="text-xs text-ink-2 ms-auto">{patient.phoneE164}</span>
        </li>
      ))}
    </ul>
  );
}
