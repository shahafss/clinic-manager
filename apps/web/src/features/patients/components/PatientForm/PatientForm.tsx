'use client';

import { schemas } from '@clinic/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  useCreatePatient,
  usePatient,
  useUpdatePatient,
} from '@/features/patients/api/usePatients';
import { useRouter } from '@/i18n/routing';

import styles from './PatientForm.module.css';

type PatientFormValues = schemas.CreatePatientInput;

const EMPTY_FORM: PatientFormValues = {
  fullName: '',
  phone: '',
  email: '',
  mainComplaint: '',
  notes: '',
};

interface PatientFormProps {
  mode: 'create' | 'edit';
  patientId?: string;
  onCreated?: (patient: schemas.PatientResponse) => void;
  onCancel?: () => void;
  /** Removes the standalone card styling (border/shadow/padding) when embedded inside a modal. */
  compact?: boolean;
}

/** Create / edit form for a patient — validated by the shared Zod contract. */
export function PatientForm({
  mode,
  patientId,
  onCreated,
  onCancel,
  compact = false,
}: PatientFormProps): JSX.Element {
  const router = useRouter();
  const t = useTranslations('patients.form');
  const tCommon = useTranslations('common');
  const [globalError, setGlobalError] = useState<string | null>(null);

  const existing = usePatient(mode === 'edit' ? (patientId ?? '') : '');
  const createPatient = useCreatePatient();
  const updatePatient = useUpdatePatient(patientId ?? '');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(schemas.createPatientSchema),
    defaultValues: EMPTY_FORM,
    ...(existing.data
      ? {
          values: {
            fullName: existing.data.fullName,
            phone: existing.data.phoneE164,
            email: existing.data.email ?? '',
            mainComplaint: existing.data.mainComplaint ?? '',
            notes: existing.data.notes ?? '',
          },
        }
      : {}),
  });

  if (mode === 'edit' && existing.isPending) {
    return <p className={styles.state}>{t('loading')}</p>;
  }

  async function onSubmit(values: PatientFormValues): Promise<void> {
    setGlobalError(null);
    try {
      if (mode === 'create') {
        const patient = await createPatient.mutateAsync(values);
        if (onCreated) {
          onCreated(patient);
        } else {
          router.push('/patients');
        }
      } else {
        await updatePatient.mutateAsync(values);
        router.push(`/patients/${patientId ?? ''}`);
      }
    } catch {
      setGlobalError(t('errors.generic'));
    }
  }

  return (
    <form
      className={clsx(styles.form, compact && styles.formCompact)}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {globalError && <p className={styles.globalError}>{globalError}</p>}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="fullName">
          {t('fullName')}
        </label>
        <input
          id="fullName"
          className={clsx(styles.input, errors.fullName && styles.inputError)}
          {...register('fullName')}
        />
        {errors.fullName && <span className={styles.error}>{errors.fullName.message}</span>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="phone">
          {t('phone')}
        </label>
        <input
          id="phone"
          className={clsx(styles.input, errors.phone && styles.inputError)}
          {...register('phone')}
        />
        {errors.phone && <span className={styles.error}>{errors.phone.message}</span>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="email">
          {t('email')}
        </label>
        <input
          id="email"
          type="email"
          className={clsx(styles.input, errors.email && styles.inputError)}
          {...register('email')}
        />
        {errors.email && <span className={styles.error}>{errors.email.message}</span>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="mainComplaint">
          {t('mainComplaint')}
        </label>
        <textarea
          id="mainComplaint"
          rows={2}
          className={clsx(styles.input, errors.mainComplaint && styles.inputError)}
          {...register('mainComplaint')}
        />
        {errors.mainComplaint && (
          <span className={styles.error}>{errors.mainComplaint.message}</span>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="notes">
          {t('notes')}
        </label>
        <textarea
          id="notes"
          rows={4}
          className={clsx(styles.input, errors.notes && styles.inputError)}
          {...register('notes')}
        />
        {errors.notes && <span className={styles.error}>{errors.notes.message}</span>}
      </div>

      <div className={styles.actions}>
        {onCancel && (
          <button type="button" className={styles.cancel} onClick={onCancel}>
            {tCommon('cancel')}
          </button>
        )}
        <button
          type="submit"
          className={styles.submit}
          disabled={isSubmitting}
          data-cy="patient-form-submit"
        >
          {isSubmitting ? t('submitting') : mode === 'create' ? t('submitCreate') : t('submitEdit')}
        </button>
      </div>
    </form>
  );
}
