'use client';

import { schemas } from '@clinic/shared';
import { todayIsoDate } from '@clinic/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';

import {
  useCreatePatient,
  usePatient,
  useUpdatePatient,
} from '@/features/patients/api/usePatients';
import { useRouter } from '@/i18n/routing';

type PatientFormValues = schemas.CreatePatientInput;

const INPUT_CLASS =
  'w-full py-2 px-3 font-[inherit] text-base text-ink bg-surface border border-line rounded-md transition-colors duration-fast focus:outline-none focus:border-terra';

const EMPTY_FORM: PatientFormValues = {
  fullName: '',
  phone: '',
  email: '',
  mainComplaint: '',
  notes: '',
  dateOfBirth: undefined,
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
            dateOfBirth: existing.data.dateOfBirth ?? undefined,
          },
        }
      : {}),
  });

  if (mode === 'edit' && existing.isPending) {
    return <p className="p-6 text-ink-2">{t('loading')}</p>;
  }

  async function onSubmit(values: PatientFormValues): Promise<void> {
    setGlobalError(null);
    const sanitized: PatientFormValues = {
      ...values,
      dateOfBirth: values.dateOfBirth === '' ? undefined : values.dateOfBirth,
    };
    try {
      if (mode === 'create') {
        const patient = await createPatient.mutateAsync(sanitized);
        if (onCreated) {
          onCreated(patient);
        } else {
          router.push('/patients');
        }
      } else {
        await updatePatient.mutateAsync(sanitized);
        router.push(`/patients/${patientId ?? ''}`);
      }
    } catch {
      setGlobalError(t('errors.generic'));
    }
  }

  return (
    <form
      className={clsx(
        'flex flex-col gap-4',
        !compact && 'max-w-[32rem] p-6 bg-surface border border-line rounded-lg shadow-sm',
      )}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {globalError && (
        <p className="p-3 text-sm text-status-alert bg-surface-2 border border-status-alert rounded-md">
          {globalError}
        </p>
      )}

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-ink" htmlFor="fullName">
          {t('fullName')}
        </label>
        <input
          id="fullName"
          className={clsx(INPUT_CLASS, errors.fullName && 'border-status-alert')}
          {...register('fullName')}
        />
        {errors.fullName && (
          <span className="text-sm text-status-alert">{errors.fullName.message}</span>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-ink" htmlFor="phone">
          {t('phone')}
        </label>
        <input
          id="phone"
          className={clsx(INPUT_CLASS, errors.phone && 'border-status-alert')}
          {...register('phone')}
        />
        {errors.phone && <span className="text-sm text-status-alert">{errors.phone.message}</span>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-ink" htmlFor="email">
          {t('email')}
        </label>
        <input
          id="email"
          type="email"
          className={clsx(INPUT_CLASS, errors.email && 'border-status-alert')}
          {...register('email')}
        />
        {errors.email && <span className="text-sm text-status-alert">{errors.email.message}</span>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-ink" htmlFor="mainComplaint">
          {t('mainComplaint')}
        </label>
        <textarea
          id="mainComplaint"
          rows={2}
          className={clsx(INPUT_CLASS, errors.mainComplaint && 'border-status-alert')}
          {...register('mainComplaint')}
        />
        {errors.mainComplaint && (
          <span className="text-sm text-status-alert">{errors.mainComplaint.message}</span>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-ink" htmlFor="notes">
          {t('notes')}
        </label>
        <textarea
          id="notes"
          rows={4}
          className={clsx(INPUT_CLASS, errors.notes && 'border-status-alert')}
          {...register('notes')}
        />
        {errors.notes && <span className="text-sm text-status-alert">{errors.notes.message}</span>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-ink" htmlFor="dateOfBirth">
          {t('dateOfBirth')}
        </label>
        <input
          id="dateOfBirth"
          type="date"
          max={todayIsoDate()}
          className={clsx(INPUT_CLASS, errors.dateOfBirth && 'border-status-alert')}
          {...register('dateOfBirth')}
        />
        {errors.dateOfBirth && (
          <span className="text-sm text-status-alert">{errors.dateOfBirth.message}</span>
        )}
      </div>

      <div className="flex gap-3 justify-end">
        {onCancel && (
          <button
            type="button"
            className="py-3 px-4 text-base text-ink bg-transparent border border-line rounded-md cursor-pointer transition-colors duration-fast hover:bg-surface-3"
            onClick={onCancel}
          >
            {tCommon('cancel')}
          </button>
        )}
        <button
          type="submit"
          className="py-3 px-4 text-base font-semibold text-surface bg-terra border border-transparent rounded-md cursor-pointer transition-colors duration-fast enabled:hover:bg-terra-700 disabled:opacity-60 disabled:cursor-not-allowed"
          disabled={isSubmitting}
          data-cy="patient-form-submit"
        >
          {isSubmitting ? t('submitting') : mode === 'create' ? t('submitCreate') : t('submitEdit')}
        </button>
      </div>
    </form>
  );
}
