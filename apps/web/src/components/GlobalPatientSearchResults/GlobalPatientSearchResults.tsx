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
      className="absolute end-0 top-[calc(100%+4px)] z-[100] min-w-[300px] m-0 max-h-[320px] list-none overflow-y-auto rounded-pc-lg bg-white p-[6px] font-pc shadow-pc-pop"
      aria-label={t('resultsLabel')}
    >
      {results.map((patient, i) => (
        <li
          key={patient.id}
          role="option"
          aria-selected={i === activeIndex}
          className={clsx(
            'flex min-w-0 cursor-pointer flex-col rounded-[7px] px-[10px] py-[8px]',
            i === activeIndex
              ? 'bg-pc-fill shadow-[inset_0_0_0_2px_var(--pc-teal)]'
              : 'hover:bg-pc-fill',
          )}
          data-testid="global-patient-search-result"
          onMouseDown={(e) => {
            e.preventDefault();
            handleClick(patient.id);
          }}
        >
          <span className="min-w-0 truncate text-[14px] font-medium text-pc-body">
            {patient.fullName}
          </span>
          <bdi dir="ltr" className="self-start text-[12.5px] text-pc-quiet">
            {patient.phoneE164}
          </bdi>
        </li>
      ))}
    </ul>
  );
}
