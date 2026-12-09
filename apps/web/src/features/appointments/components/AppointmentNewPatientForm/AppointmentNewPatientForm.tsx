'use client';

import { schemas } from '@clinic/shared';
import { normalizeOptionalDate, todayIsoDate } from '@clinic/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button/Button';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { TextAreaField } from '@/components/ui/TextAreaField/TextAreaField';
import { TextField } from '@/components/ui/TextField/TextField';
import { useCreatePatient } from '@/features/patients/api/usePatients';

type PatientFormValues = schemas.CreatePatientInput;

const EMPTY_FORM: PatientFormValues = {
  fullName: '',
  phone: '',
  email: '',
  mainComplaint: '',
  notes: '',
  dateOfBirth: undefined,
};

interface AppointmentNewPatientFormProps {
  readonly onCreated: (patient: schemas.PatientResponse) => void;
  readonly onCancel: () => void;
  /** False when the phone's top bar submits the form (`form="new-patient-form"`). */
  readonly showFooter?: boolean;
  /** Reports whether the create request is running (the phone's top-bar Save follows it). */
  readonly onSubmittingChange?: (submitting: boolean) => void;
}

/** The create-patient form inside the appointment dialog, in Plum & Crimson. */
export function AppointmentNewPatientForm({
  onCreated,
  onCancel,
  showFooter = true,
  onSubmittingChange,
}: AppointmentNewPatientFormProps): JSX.Element {
  const t = useTranslations('patients.form');
  const tCommon = useTranslations('common');
  const [globalError, setGlobalError] = useState<string | null>(null);
  const createPatient = useCreatePatient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(schemas.createPatientSchema),
    defaultValues: EMPTY_FORM,
  });

  useEffect(() => {
    onSubmittingChange?.(isSubmitting);
    return () => onSubmittingChange?.(false);
  }, [isSubmitting, onSubmittingChange]);

  async function onSubmit(values: PatientFormValues): Promise<void> {
    setGlobalError(null);
    const sanitized: PatientFormValues = {
      ...values,
      dateOfBirth: normalizeOptionalDate(values.dateOfBirth),
    };
    try {
      const patient = await createPatient.mutateAsync(sanitized);
      onCreated(patient);
    } catch {
      setGlobalError(t('errors.generic'));
    }
  }

  return (
    <form
      id="new-patient-form"
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="grid gap-[14px] overflow-y-auto px-[22px] pb-[20px] pt-[16px] max-[640px]:px-[16px] max-[640px]:pb-[16px]">
        {globalError ? <InlineMessage kind="error">{globalError}</InlineMessage> : null}

        <TextField
          id="fullName"
          autoFocus
          label={t('fullName')}
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <TextField
          id="phone"
          label={t('phone')}
          error={errors.phone?.message}
          {...register('phone')}
        />
        <TextField
          id="email"
          type="email"
          label={t('email')}
          error={errors.email?.message}
          {...register('email')}
        />
        <TextAreaField
          id="mainComplaint"
          label={t('mainComplaint')}
          rows={2}
          error={errors.mainComplaint?.message}
          {...register('mainComplaint')}
        />
        <TextAreaField
          id="notes"
          label={t('notes')}
          rows={3}
          error={errors.notes?.message}
          {...register('notes')}
        />
        <TextField
          id="dateOfBirth"
          type="date"
          label={t('dateOfBirth')}
          max={todayIsoDate()}
          error={errors.dateOfBirth?.message}
          {...register('dateOfBirth')}
        />
      </div>

      {showFooter ? (
        <footer className="flex justify-end gap-[10px] border-0 border-t border-solid border-pc-hair px-[22px] py-[14px]">
          <Button variant="secondary" onClick={onCancel}>
            {tCommon('cancel')}
          </Button>
          <Button type="submit" loading={isSubmitting} data-cy="patient-form-submit">
            {isSubmitting ? t('submitting') : t('submitCreate')}
          </Button>
        </footer>
      ) : null}
    </form>
  );
}
