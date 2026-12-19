'use client';
import type { schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';

import { Panel } from '@/components/ui/Panel/Panel';
import { TreatmentTypeTableRow } from '@/features/treatment-types/components/TreatmentTypeTableRow/TreatmentTypeTableRow';

import type { JSX } from 'react';

interface TreatmentTypeTableProps {
  readonly types: readonly schemas.TreatmentTypeResponse[];
  readonly isToggling: boolean;
  readonly onToggle: (type: schemas.TreatmentTypeResponse, next: boolean) => void;
  readonly onEdit: (type: schemas.TreatmentTypeResponse, opener: HTMLElement) => void;
}

const HEAD_CELL =
  'py-[11px] px-[12px] min-[768px]:px-[18px] text-[13px] font-medium text-pc-quiet text-start whitespace-nowrap';

/** The treatment types as a table (from 641px): name, duration, price, status, edit. */
export function TreatmentTypeTable({
  types,
  isToggling,
  onToggle,
  onEdit,
}: TreatmentTypeTableProps): JSX.Element {
  const t = useTranslations('treatmentTypes.table');

  return (
    <Panel data-testid="treatment-types-table" className="overflow-hidden">
      <table className="m-0 w-full border-collapse text-[14.5px]">
        <thead>
          <tr>
            <th scope="col" className={HEAD_CELL}>
              {t('treatment')}
            </th>
            <th scope="col" className={HEAD_CELL}>
              {t('duration')}
            </th>
            <th scope="col" className={HEAD_CELL}>
              {t('price')}
            </th>
            <th scope="col" className={HEAD_CELL}>
              {t('status')}
            </th>
            <th scope="col" className={HEAD_CELL}>
              <span className="sr-only">{t('actions')}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {types.map((type) => (
            <TreatmentTypeTableRow
              key={type.id}
              type={type}
              isToggling={isToggling}
              onToggle={onToggle}
              onEdit={onEdit}
            />
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
