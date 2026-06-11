'use client';

import { schemas } from '@clinic/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

export interface TreatmentTypeFormProps {
  onSubmit: (data: schemas.CreateTreatmentTypeInput) => void;
  isLoading?: boolean;
}

const inputCls =
  'w-full py-2 px-3 border border-line rounded-md text-base text-ink bg-canvas focus:outline-none focus:ring-2 focus:ring-terra focus:ring-offset-0';

export function TreatmentTypeForm({ onSubmit, isLoading = false }: TreatmentTypeFormProps) {
  const t = useTranslations('treatmentTypes.form');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<schemas.CreateTreatmentTypeInput>({
    resolver: zodResolver(schemas.createTreatmentTypeSchema),
    defaultValues: {
      colorHex: '#3B82F6',
      defaultDurationMin: 60,
    },
  });

  function handleValid(data: schemas.CreateTreatmentTypeInput) {
    onSubmit(data);
    reset();
  }

  return (
    <form
      className="flex flex-col gap-4 max-w-[28rem]"
      onSubmit={handleSubmit(handleValid)}
      data-cy="treatment-type-form"
    >
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-ink" htmlFor="tt-name">
          {t('name')}
        </label>
        <input
          id="tt-name"
          className={inputCls}
          {...register('name')}
          placeholder={t('namePlaceholder')}
        />
        {errors.name && <span className="text-sm text-[#dc2626]">{errors.name.message}</span>}
      </div>

      <div className="flex gap-4">
        <div className="flex flex-col gap-1 flex-1">
          <label className="text-sm font-medium text-ink" htmlFor="tt-duration">
            {t('duration')}
          </label>
          <input
            id="tt-duration"
            className={inputCls}
            type="number"
            min={1}
            {...register('defaultDurationMin', { valueAsNumber: true })}
          />
          {errors.defaultDurationMin && (
            <span className="text-sm text-[#dc2626]">{errors.defaultDurationMin.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-1 flex-1">
          <label className="text-sm font-medium text-ink" htmlFor="tt-color">
            {t('color')}
          </label>
          <input
            id="tt-color"
            className="h-10 w-12 p-1 border border-line rounded-md bg-canvas cursor-pointer"
            type="color"
            {...register('colorHex')}
          />
          {errors.colorHex && (
            <span className="text-sm text-[#dc2626]">{errors.colorHex.message}</span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-ink" htmlFor="tt-price">
          {t('price')}
        </label>
        <input
          id="tt-price"
          className={inputCls}
          type="number"
          min={0}
          step={1}
          placeholder={t('pricePlaceholder')}
          {...register('defaultPriceCents', {
            setValueAs: (v: string) => (v === '' ? null : Math.round(Number(v) * 100)),
          })}
        />
        {errors.defaultPriceCents && (
          <span className="text-sm text-[#dc2626]">{errors.defaultPriceCents.message}</span>
        )}
      </div>

      <button
        type="submit"
        className="self-start py-2 px-4 bg-terra text-white border-none rounded-md text-base font-medium cursor-pointer transition-colors duration-fast hover:bg-terra-700 disabled:opacity-60 disabled:cursor-not-allowed"
        disabled={isLoading}
        data-cy="treatment-type-form-submit"
      >
        {isLoading ? t('saving') : t('submit')}
      </button>
    </form>
  );
}
