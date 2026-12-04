'use client';
import { useTranslations } from 'next-intl';

import type { JSX } from 'react';

export type TreatmentTypeFilterValue = 'all' | 'active' | 'inactive';

interface FilterCounts {
  all: number;
  active: number;
  inactive: number;
}

interface TreatmentTypeFilterProps {
  value: TreatmentTypeFilterValue;
  onChange: (value: TreatmentTypeFilterValue) => void;
  counts: FilterCounts;
}

export function TreatmentTypeFilter({
  value,
  onChange,
  counts,
}: TreatmentTypeFilterProps): JSX.Element {
  const t = useTranslations('treatmentTypes.filter');

  const options: { id: TreatmentTypeFilterValue; label: string }[] = [
    { id: 'all', label: t('all') },
    { id: 'active', label: t('active') },
    { id: 'inactive', label: t('inactive') },
  ];

  return (
    <div className="inline-flex bg-surface-2 border border-line rounded-pill p-1 gap-0.5">
      {options.map((opt) => {
        const isOn = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={[
              'inline-flex items-center gap-1.5 px-4 py-1.5 rounded-pill text-sm font-semibold cursor-pointer border-0 transition-[background-color,color,box-shadow] duration-fast',
              isOn
                ? 'bg-surface text-ink shadow-sm'
                : 'bg-transparent text-ink-2 hover:bg-surface-3',
            ].join(' ')}
          >
            {opt.label}
            <span
              className={[
                'cm-num text-2xs font-bold px-1.5 py-px rounded-pill',
                isOn ? 'bg-terra-soft text-clay' : 'bg-surface-3 text-ink-3',
              ].join(' ')}
            >
              {counts[opt.id]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
