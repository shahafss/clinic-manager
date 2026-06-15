'use client';

import { type schemas } from '@clinic/shared';
import { formatDurationMin, formatPriceCents } from '@clinic/utils/treatment-type';
import { useTranslations } from 'next-intl';

import { PencilIcon } from '@/components/ui/icons/PencilIcon';
import { colorNameFromHex } from '@/features/treatment-types/constants';
import { TreatmentTypeSwitch } from '@/features/treatment-types/components/TreatmentTypeSwitch/TreatmentTypeSwitch';

interface TreatmentTypeRowProps {
  treatmentType: schemas.TreatmentTypeResponse;
  onEdit: (tt: schemas.TreatmentTypeResponse) => void;
  onToggleStatus: (id: string, isActive: boolean) => void;
  isTogglingStatus: boolean;
}

export function TreatmentTypeRow({
  treatmentType: tt,
  onEdit,
  onToggleStatus,
  isTogglingStatus,
}: TreatmentTypeRowProps): JSX.Element {
  const t = useTranslations('treatmentTypes.row');
  const dim = !tt.isActive;
  const colorName = colorNameFromHex(tt.colorHex);
  const duration = formatDurationMin(tt.defaultDurationMin);
  const price = formatPriceCents(tt.defaultPriceCents);

  const swatch = (
    <div
      className={`w-[30px] h-[30px] rounded-[9px] flex-shrink-0 flex items-center justify-center ${dim ? 'opacity-60' : ''}`}
      style={{ background: `color-mix(in srgb, ${tt.colorHex} 18%, white)` }}
    >
      <div className="w-3 h-3 rounded-[4px]" style={{ background: tt.colorHex }} />
    </div>
  );

  const editButton = (
    <button
      type="button"
      onClick={() => onEdit(tt)}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-line rounded-md text-sm font-semibold text-ink-2 bg-surface cursor-pointer transition-colors duration-fast hover:bg-surface-2 hover:text-ink"
    >
      <PencilIcon size={14} />
      {t('editButton')}
    </button>
  );

  const switchAriaLabel = tt.isActive
    ? t('deactivateAriaLabel', { name: tt.name })
    : t('activateAriaLabel', { name: tt.name });

  return (
    <div className="rounded-md transition-colors duration-fast hover:bg-surface-2">
      {/* Mobile card */}
      <div className="sm:hidden flex items-start gap-3 px-4 py-3.5">
        {swatch}
        <div className="flex-1 min-w-0">
          <div className={`text-md font-bold leading-snug ${dim ? 'text-ink-2' : 'text-ink'}`}>
            {tt.name}
          </div>
          <div className="text-2xs text-ink-3 mt-0.5">
            {colorName} · {t('calendarColor')}
          </div>
          <div className="text-xs text-ink-2 mt-1">
            {duration}
            {tt.defaultPriceCents != null && ` · ${price}`}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <TreatmentTypeSwitch
            checked={tt.isActive}
            onChange={(next) => onToggleStatus(tt.id, next)}
            aria-label={switchAriaLabel}
            disabled={isTogglingStatus}
          />
          {editButton}
        </div>
      </div>

      {/* Desktop grid row */}
      <div className="hidden sm:grid sm:grid-cols-[minmax(0,1fr)_90px_104px_140px_auto] sm:items-center sm:gap-3 sm:px-4 sm:py-3.5">
        {/* Name + color label */}
        <div className="flex items-center gap-3 min-w-0">
          {swatch}
          <div className="flex-1 min-w-0">
            <div className={`text-md font-bold truncate ${dim ? 'text-ink-2' : 'text-ink'}`}>
              {tt.name}
            </div>
            <div className="text-2xs text-ink-3 mt-0.5 truncate">
              {colorName} · {t('calendarColor')}
            </div>
          </div>
        </div>

        {/* Duration */}
        <div className={`cm-num text-md font-semibold ${dim ? 'text-ink-3' : 'text-ink-2'}`}>
          {duration}
        </div>

        {/* Price */}
        <div className={`cm-num text-md font-bold ${dim ? 'text-ink-3' : 'text-ink'}`}>{price}</div>

        {/* Status switch */}
        <div className="flex items-center gap-2.5">
          <TreatmentTypeSwitch
            checked={tt.isActive}
            onChange={(next) => onToggleStatus(tt.id, next)}
            aria-label={switchAriaLabel}
            disabled={isTogglingStatus}
          />
          <span className={`text-sm font-semibold ${tt.isActive ? 'text-sage' : 'text-ink-3'}`}>
            {tt.isActive ? t('active') : t('inactive')}
          </span>
        </div>

        {/* Actions */}
        <div className="flex justify-end">{editButton}</div>
      </div>
    </div>
  );
}
