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

interface TreatmentTypeMobileRowProps {
  readonly type: schemas.TreatmentTypeResponse;
  readonly isToggling: boolean;
  readonly onToggle: (type: schemas.TreatmentTypeResponse, next: boolean) => void;
  readonly onEdit: (type: schemas.TreatmentTypeResponse, opener: HTMLElement) => void;
}

/** One treatment type on a phone (up to 640px): square, name over the line, switch, edit. */
export function TreatmentTypeMobileRow({
  type,
  isToggling,
  onToggle,
  onEdit,
}: TreatmentTypeMobileRowProps): JSX.Element {
  const t = useTranslations('treatmentTypes.row');

  return (
    <li
      data-testid="treatment-type-row"
      data-active={type.isActive ? 'true' : 'false'}
      className="flex items-center gap-[12px] border-0 border-t border-solid border-pc-hair px-[14px] py-[12px] first:border-t-0"
    >
      <TreatmentSquare colorHex={type.colorHex} inactive={!type.isActive} />
      <div className="min-w-0 flex-1">
        <span
          title={type.name}
          className={clsx(
            'block min-w-0 text-[15px] font-medium',
            type.isActive ? 'text-pc-plum' : 'text-pc-quiet',
          )}
        >
          <bdi className="block w-fit max-w-full truncate">{type.name}</bdi>
        </span>
        <span className="block min-w-0 text-[13px] text-pc-quiet">
          <span className="whitespace-nowrap">
            {t('durationMinutes', { count: type.defaultDurationMin })}
          </span>
          {' · '}
          <span className="whitespace-nowrap">{formatPriceCents(type.defaultPriceCents)}</span>
          {type.isActive ? null : (
            <>
              {' · '}
              <span className="whitespace-nowrap">{t('inactive')}</span>
            </>
          )}
        </span>
      </div>
      <Switch
        data-testid="treatment-type-switch"
        aria-label={t(type.isActive ? 'deactivateAriaLabel' : 'activateAriaLabel', {
          name: type.name,
        })}
        checked={type.isActive}
        disabled={isToggling}
        onChange={(next) => onToggle(type, next)}
      />
      <Button
        variant="quiet"
        iconOnly
        data-testid="treatment-type-edit"
        aria-label={t('editAriaLabel', { name: type.name })}
        onClick={(event) => onEdit(type, event.currentTarget)}
      >
        <Icon name="pencil" size={18} />
      </Button>
    </li>
  );
}
