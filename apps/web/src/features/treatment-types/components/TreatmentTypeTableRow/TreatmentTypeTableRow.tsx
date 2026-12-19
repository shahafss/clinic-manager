'use client';
import type { schemas } from '@clinic/shared';
import { formatPriceCents } from '@clinic/utils/treatment-type';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { Switch } from '@/components/ui/Switch/Switch';
import { TreatmentSquare } from '@/features/treatment-types/components/TreatmentSquare/TreatmentSquare';

import type { JSX } from 'react';

interface TreatmentTypeTableRowProps {
  readonly type: schemas.TreatmentTypeResponse;
  readonly isToggling: boolean;
  readonly onToggle: (type: schemas.TreatmentTypeResponse, next: boolean) => void;
  readonly onEdit: (type: schemas.TreatmentTypeResponse, opener: HTMLElement) => void;
}

const CELL = 'py-[12px] px-[12px] min-[768px]:px-[18px] align-middle';

/** One row of the treatment-types table (from 641px). */
export function TreatmentTypeTableRow({
  type,
  isToggling,
  onToggle,
  onEdit,
}: TreatmentTypeTableRowProps): JSX.Element {
  const t = useTranslations('treatmentTypes.row');

  return (
    <tr
      data-testid="treatment-type-row"
      data-active={type.isActive ? 'true' : 'false'}
      className={clsx(
        'border-0 border-t border-solid border-pc-hair transition-colors duration-150 hover:bg-pc-fill motion-reduce:transition-none',
        !type.isActive && 'text-pc-quiet',
      )}
    >
      <td className={clsx(CELL, 'w-full max-w-0')}>
        <div className="flex items-center gap-[12px]">
          <TreatmentSquare colorHex={type.colorHex} inactive={!type.isActive} />
          <span
            title={type.name}
            className={clsx('block min-w-0 flex-1 font-medium', type.isActive && 'text-pc-plum')}
          >
            <bdi className="block w-fit max-w-full truncate">{type.name}</bdi>
          </span>
        </div>
      </td>
      <td className={clsx(CELL, 'whitespace-nowrap')}>
        {t('durationMinutes', { count: type.defaultDurationMin })}
      </td>
      <td className={clsx(CELL, 'whitespace-nowrap tabular-nums')}>
        {formatPriceCents(type.defaultPriceCents)}
      </td>
      <td className={clsx(CELL, 'whitespace-nowrap')}>
        <div className="flex items-center gap-[10px]">
          <Switch
            data-testid="treatment-type-switch"
            aria-label={t(type.isActive ? 'deactivateAriaLabel' : 'activateAriaLabel', {
              name: type.name,
            })}
            checked={type.isActive}
            disabled={isToggling}
            onChange={(next) => onToggle(type, next)}
          />
          <span>{type.isActive ? t('active') : t('inactive')}</span>
        </div>
      </td>
      <td className={clsx(CELL, 'whitespace-nowrap text-end')}>
        <Button
          variant="secondary"
          size="sm"
          data-testid="treatment-type-edit"
          aria-label={t('editAriaLabel', { name: type.name })}
          onClick={(event) => onEdit(type, event.currentTarget)}
        >
          <Icon name="pencil" size={14} />
          {t('edit')}
        </Button>
      </td>
    </tr>
  );
}
