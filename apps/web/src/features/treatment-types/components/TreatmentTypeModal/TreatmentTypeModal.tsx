'use client';

import { type schemas } from '@clinic/shared';
import {
  addMinToTime,
  formatDurationMin,
  formatPriceCents,
  parsePriceToCents,
} from '@clinic/utils/treatment-type';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { CheckIcon } from '@/components/ui/icons/CheckIcon';
import { CloseIcon } from '@/components/ui/icons/CloseIcon';
import {
  useCreateTreatmentType,
  useUpdateTreatmentType,
} from '@/features/calendar/api/useTreatmentTypes';
import { TREATMENT_TYPE_PALETTE } from '@/features/treatment-types/constants';
import { TreatmentTypeColorPicker } from '@/features/treatment-types/components/TreatmentTypeColorPicker/TreatmentTypeColorPicker';

interface TreatmentTypeModalProps {
  mode: 'add' | 'edit';
  initial?: schemas.TreatmentTypeResponse;
  onClose: () => void;
}

export function TreatmentTypeModal({
  mode,
  initial,
  onClose,
}: TreatmentTypeModalProps): JSX.Element {
  const t = useTranslations('treatmentTypes.modal');

  const [name, setName] = useState(initial?.name ?? '');
  const [duration, setDuration] = useState(
    initial?.defaultDurationMin != null ? String(initial.defaultDurationMin) : '',
  );
  const [price, setPrice] = useState(
    initial?.defaultPriceCents != null ? String(Math.round(initial.defaultPriceCents / 100)) : '',
  );
  const [color, setColor] = useState(
    initial?.colorHex ?? TREATMENT_TYPE_PALETTE[0]?.hex ?? '#c97b5a',
  );
  const [tried, setTried] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const createMutation = useCreateTreatmentType();
  const updateMutation = useUpdateTreatmentType(initial?.id ?? '');
  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const errs = {
    name: name.trim() ? null : t('errorName'),
    duration:
      Number.isInteger(Number(duration)) && Number(duration) > 0 ? null : t('errorDuration'),
    price:
      !price.trim() || (Number.isFinite(Number(price)) && Number(price) >= 0)
        ? null
        : t('errorPrice'),
  };
  const isValid = !errs.name && !errs.duration && !errs.price;

  const handleSubmit = () => {
    setTried(true);
    if (!isValid) return;
    setApiError(null);

    const priceCents = parsePriceToCents(price);

    if (mode === 'add') {
      createMutation.mutate(
        {
          name: name.trim(),
          defaultDurationMin: Number(duration),
          colorHex: color,
          defaultPriceCents: priceCents,
        },
        { onSuccess: () => onClose(), onError: (err) => setApiError(err.message) },
      );
    } else {
      updateMutation.mutate(
        {
          name: name.trim(),
          defaultDurationMin: Number(duration),
          colorHex: color,
          defaultPriceCents: priceCents,
        },
        { onSuccess: () => onClose(), onError: (err) => setApiError(err.message) },
      );
    }
  };

  const previewEndTime = addMinToTime('09:30', Number(duration) || 0);
  const previewName = name.trim() || t('namePlaceholder');

  // Shared classes
  const labelClass = 'block text-sm font-semibold text-ink-2 mb-1.5';
  const errorClass = 'mt-1.5 text-2xs text-terra';
  // Adorned input wrapper (Duration / Price) — needs border-solid because it's a <div>
  const adornedWrapperBase =
    'flex items-center h-11 bg-surface border border-solid rounded-md overflow-hidden transition-[border-color,box-shadow] duration-fast';

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-modal flex items-center justify-center p-5 bg-[rgba(47,42,35,.46)] backdrop-blur-sm animate-cm-fade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Panel */}
      <div className="cm-scroll w-full max-w-[540px] max-h-[calc(100vh-40px)] overflow-y-auto bg-surface rounded-xl shadow-lg border border-line animate-tt-pop">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-7 pt-7 pb-4">
          <div>
            <div className="cm-kicker mb-1.5">
              {mode === 'edit' ? t('editKicker') : t('addKicker')}
            </div>
            <h2 className="font-display text-2xl font-bold text-ink leading-tight m-0">
              {mode === 'edit' ? (initial?.name ?? t('editKicker')) : t('addTitle')}
            </h2>
            <p className="text-sm text-ink-3 mt-1.5 m-0">{t('description')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('closeAriaLabel')}
            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-md text-ink-3 border-0 bg-transparent cursor-pointer transition-colors duration-fast hover:bg-surface-2 hover:text-ink"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-7 pb-1 flex flex-col gap-6">
          {/* Treatment name */}
          <div>
            <label className={labelClass}>
              {t('nameLabel')} <span className="text-terra">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('namePlaceholder')}
              className={[
                'w-full h-11 bg-surface border rounded-md px-3.5 text-md text-ink outline-none transition-[border-color,box-shadow] duration-fast',
                tried && errs.name
                  ? 'border-terra shadow-[0_0_0_3px_color-mix(in_srgb,var(--terra)_15%,transparent)]'
                  : 'border-line focus:border-terra focus:shadow-focus',
              ].join(' ')}
            />
            {tried && errs.name && <p className={errorClass}>{errs.name}</p>}
          </div>

          {/* Duration + Price */}
          <div className="grid grid-cols-2 gap-4">
            {/* Duration */}
            <div>
              <label className={labelClass}>
                {t('durationLabel')} <span className="text-terra">*</span>
              </label>
              <div
                className={[
                  adornedWrapperBase,
                  tried && errs.duration
                    ? 'border-terra shadow-[0_0_0_3px_color-mix(in_srgb,var(--terra)_15%,transparent)]'
                    : 'border-line focus-within:border-terra focus-within:shadow-focus',
                ].join(' ')}
              >
                <input
                  type="text"
                  inputMode="numeric"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="45"
                  className="flex-1 min-w-0 h-full border-0 outline-none bg-transparent px-3.5 text-md text-ink"
                />
                <span className="pe-3.5 text-base font-semibold text-ink-3">
                  {t('durationSuffix')}
                </span>
              </div>
              {tried && errs.duration && <p className={errorClass}>{errs.duration}</p>}
            </div>

            {/* Price */}
            <div>
              <label className={labelClass}>{t('priceLabel')}</label>
              <div
                className={[
                  adornedWrapperBase,
                  tried && errs.price
                    ? 'border-terra shadow-[0_0_0_3px_color-mix(in_srgb,var(--terra)_15%,transparent)]'
                    : 'border-line focus-within:border-terra focus-within:shadow-focus',
                ].join(' ')}
              >
                <span className="cm-num ps-3.5 pe-1 text-md font-bold text-ink-2">
                  {t('pricePrefix')}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder="320"
                  className="flex-1 min-w-0 h-full border-0 outline-none bg-transparent ps-1 pe-3.5 text-md text-ink"
                />
              </div>
              {tried && errs.price && <p className={errorClass}>{errs.price}</p>}
            </div>
          </div>

          {/* Color picker */}
          <div>
            <label className={labelClass}>{t('colorLabel')}</label>
            <TreatmentTypeColorPicker value={color} onChange={setColor} />
          </div>

          {/* Live calendar preview */}
          <div>
            <label className={labelClass}>{t('previewLabel')}</label>
            <div className="flex gap-3 items-stretch bg-surface-2 border border-line rounded-md p-3">
              <div
                className="flex-1 min-w-0 rounded-sm p-2.5"
                style={{
                  background: `color-mix(in srgb, ${color} 16%, white)`,
                  borderLeft: `4px solid ${color}`,
                }}
              >
                <div
                  className="cm-num text-xs font-bold"
                  style={{ color: `color-mix(in srgb, ${color} 70%, #3a2f25)` }}
                >
                  09:30 – {previewEndTime}
                </div>
                <div className="text-base font-bold text-ink mt-0.5 truncate">{previewName}</div>
                <div className="text-2xs text-ink-2 mt-0.5">{t('previewPerson')}</div>
              </div>
              <div className="w-[150px] flex-shrink-0 flex flex-col justify-center gap-1 ps-1">
                <div className="text-2xs text-ink-3">{t('previewSubLabel')}</div>
                <div className="cm-num text-sm text-ink-2 font-semibold">
                  {formatDurationMin(Number(duration) || 0)} ·{' '}
                  {formatPriceCents(parsePriceToCents(price))}
                </div>
              </div>
            </div>
          </div>

          {apiError && <p className="text-sm text-terra">{apiError}</p>}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-surface flex items-center justify-between gap-3 px-7 py-6 mt-5 border-t border-line">
          <span className="text-2xs text-ink-3">
            {mode === 'edit' ? t('editFooterNote') : t('addFooterNote')}
          </span>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 py-2 rounded-md border border-line bg-surface text-sm font-semibold text-ink-2 cursor-pointer transition-colors duration-fast hover:bg-surface-2 disabled:opacity-50"
            >
              {t('cancelButton')}
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border-0 bg-terra text-white text-sm font-semibold cursor-pointer transition-colors duration-fast hover:bg-terra-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <CheckIcon size={15} strokeWidth={2.5} />
              {isPending
                ? t('savingButton')
                : mode === 'edit'
                  ? t('saveButton')
                  : t('createButton')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
