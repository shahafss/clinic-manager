'use client';

import { schemas } from '@clinic/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import styles from './TreatmentTypeForm.module.css';

export interface TreatmentTypeFormProps {
  onSubmit: (data: schemas.CreateTreatmentTypeInput) => void;
  isLoading?: boolean;
}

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
      className={styles.form}
      onSubmit={handleSubmit(handleValid)}
      data-cy="treatment-type-form"
    >
      <div className={styles.field}>
        <label className={styles.label} htmlFor="tt-name">
          {t('name')}
        </label>
        <input
          id="tt-name"
          className={styles.input}
          {...register('name')}
          placeholder={t('namePlaceholder')}
        />
        {errors.name && <span className={styles.error}>{errors.name.message}</span>}
      </div>

      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="tt-duration">
            {t('duration')}
          </label>
          <input
            id="tt-duration"
            className={styles.input}
            type="number"
            min={1}
            {...register('defaultDurationMin', { valueAsNumber: true })}
          />
          {errors.defaultDurationMin && (
            <span className={styles.error}>{errors.defaultDurationMin.message}</span>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="tt-color">
            {t('color')}
          </label>
          <input
            id="tt-color"
            className={styles.colorInput}
            type="color"
            {...register('colorHex')}
          />
          {errors.colorHex && <span className={styles.error}>{errors.colorHex.message}</span>}
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="tt-price">
          {t('price')}
        </label>
        <input
          id="tt-price"
          className={styles.input}
          type="number"
          min={0}
          step={1}
          placeholder={t('pricePlaceholder')}
          {...register('defaultPriceCents', {
            setValueAs: (v: string) => (v === '' ? null : Math.round(Number(v) * 100)),
          })}
        />
        {errors.defaultPriceCents && (
          <span className={styles.error}>{errors.defaultPriceCents.message}</span>
        )}
      </div>

      <button
        type="submit"
        className={styles.submitBtn}
        disabled={isLoading}
        data-cy="treatment-type-form-submit"
      >
        {isLoading ? t('saving') : t('submit')}
      </button>
    </form>
  );
}
