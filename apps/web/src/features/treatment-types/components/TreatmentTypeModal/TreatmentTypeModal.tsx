'use client';

import { type schemas } from '@clinic/shared';
import {
  addMinToTime,
  formatDurationMin,
  formatPriceCents,
  parsePriceToCents,
} from '@clinic/utils/treatment-type';
import { useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { CheckIcon } from '@/components/ui/icons/CheckIcon';
import { CloseIcon } from '@/components/ui/icons/CloseIcon';
import {
  useCreateTreatmentType,
  useUpdateTreatmentType,
} from '@/features/calendar/api/useTreatmentTypes';
import { TREATMENT_TYPE_PALETTE } from '@/features/treatment-types/constants';
import { TreatmentTypeColorPicker } from '@/features/treatment-types/components/TreatmentTypeColorPicker/TreatmentTypeColorPicker';
import { AdornedInput } from '@/features/treatment-types/primitives/AdornedInput/AdornedInput';
import { Button } from '@/features/treatment-types/primitives/Button/Button';
import { Field } from '@/features/treatment-types/primitives/Field/Field';
import { ModalShell } from '@/features/treatment-types/primitives/ModalShell/ModalShell';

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

  return (
    <ModalShell onClose={onClose}>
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
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          onClick={onClose}
          aria-label={t('closeAriaLabel')}
        >
          <CloseIcon size={18} />
        </Button>
      </div>

      {/* Body */}
      <div className="px-7 pb-1 flex flex-col gap-6">
        {/* Treatment name */}
        <Field label={t('nameLabel')} required error={tried ? errs.name : null}>
          <AdornedInput
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('namePlaceholder')}
            invalid={tried && Boolean(errs.name)}
          />
        </Field>

        {/* Duration + Price */}
        <div className="grid grid-cols-2 gap-4">
          <Field label={t('durationLabel')} required error={tried ? errs.duration : null}>
            <AdornedInput
              type="text"
              inputMode="numeric"
              value={duration}
              onChange={(e) => setDuration(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="45"
              suffix={t('durationSuffix')}
              invalid={tried && Boolean(errs.duration)}
            />
          </Field>

          <Field label={t('priceLabel')} error={tried ? errs.price : null}>
            <AdornedInput
              type="text"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ''))}
              placeholder="320"
              prefix={t('pricePrefix')}
              invalid={tried && Boolean(errs.price)}
            />
          </Field>
        </div>

        {/* Color picker */}
        <Field label={t('colorLabel')}>
          <TreatmentTypeColorPicker value={color} onChange={setColor} />
        </Field>

        {/* Live calendar preview */}
        <Field label={t('previewLabel')}>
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
        </Field>

        {apiError && <p className="text-sm text-terra">{apiError}</p>}
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 bg-surface flex items-center justify-between gap-3 px-7 py-6 mt-5 border-t border-line">
        <span className="text-2xs text-ink-3">
          {mode === 'edit' ? t('editFooterNote') : t('addFooterNote')}
        </span>
        <div className="flex gap-2.5">
          <Button variant="secondary" size="md" onClick={onClose} disabled={isPending}>
            {t('cancelButton')}
          </Button>
          <Button variant="primary" size="md" onClick={handleSubmit} disabled={isPending}>
            <CheckIcon size={15} strokeWidth={2.5} />
            {isPending ? t('savingButton') : mode === 'edit' ? t('saveButton') : t('createButton')}
          </Button>
        </div>
      </div>
    </ModalShell>
  );
}
