'use client';

import { type schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';

export interface TreatmentTypeListProps {
  treatmentTypes: schemas.TreatmentTypeResponse[];
  onDeactivate?: (id: string) => void;
}

export function TreatmentTypeList({ treatmentTypes, onDeactivate }: TreatmentTypeListProps) {
  const t = useTranslations('treatmentTypes.list');

  if (treatmentTypes.length === 0) {
    return <p className="text-base text-ink-2">{t('empty')}</p>;
  }

  return (
    <ul className="list-none m-0 p-0 flex flex-col gap-2" data-cy="treatment-type-list">
      {treatmentTypes.map((tt) => (
        <li
          key={tt.id}
          className="flex flex-wrap items-center gap-3 py-3 px-4 sm:flex-nowrap bg-surface border border-line rounded-md transition-colors duration-fast hover:bg-surface-2 max-sm:p-4"
          data-cy="treatment-type-row"
        >
          <span
            className="w-4 h-4 rounded-full flex-shrink-0"
            style={{ backgroundColor: tt.colorHex }}
            aria-hidden="true"
          />
          <div className="flex-1 flex flex-col gap-1">
            <span className="text-base font-medium text-ink">{tt.name}</span>
            <span className="text-sm text-ink-2">
              {tt.defaultDurationMin} {t('minutesUnit')}
              {tt.defaultPriceCents != null && ` · ₪${(tt.defaultPriceCents / 100).toFixed(0)}`}
            </span>
          </div>
          {!tt.isActive && (
            <span className="text-sm text-ink-2 border border-line rounded-sm py-1 px-2 max-sm:ms-auto">
              {t('inactive')}
            </span>
          )}
          {tt.isActive && onDeactivate && (
            <button
              type="button"
              className="text-sm text-[#dc2626] bg-transparent border border-[#dc2626] rounded-sm py-1 px-2 cursor-pointer transition-[background,color] duration-fast hover:bg-[#dc2626] hover:text-white max-sm:basis-full max-sm:min-h-[2.75rem] max-sm:text-base"
              onClick={() => onDeactivate(tt.id)}
              data-cy="treatment-type-deactivate"
            >
              {t('deactivate')}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
