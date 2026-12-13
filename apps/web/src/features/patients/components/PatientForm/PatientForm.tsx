'use client';

import { schemas } from '@clinic/shared';
import { normalizeOptionalDate, todayIsoDate } from '@clinic/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';

import { useToast } from '@/components/Toast/ToastProvider';
import { Button } from '@/components/ui/Button/Button';
import { ButtonLink } from '@/components/ui/ButtonLink/ButtonLink';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { Panel } from '@/components/ui/Panel/Panel';
import { TextAreaField } from '@/components/ui/TextAreaField/TextAreaField';
import { TextField } from '@/components/ui/TextField/TextField';
import { useCreatePatient } from '@/features/patients/api/usePatients';
import { useRouter } from '@/i18n/routing';

type PatientFormValues = schemas.CreatePatientInput;

const EMPTY_FORM: PatientFormValues = {
  fullName: '',
  phone: '',
  email: '',
  mainComplaint: '',
  notes: '',
  dateOfBirth: undefined,
};

/** Create form for a patient — validated by the shared Zod contract. */
export function PatientForm(): JSX.Element {
  const router = useRouter();
  const t = useTranslations('patients');
  const tc = useTranslations('common');
  const { addToast } = useToast();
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

  async function onSubmit(values: PatientFormValues): Promise<void> {
    setGlobalError(null);
    const sanitized: PatientFormValues = {
      ...values,
      dateOfBirth: normalizeOptionalDate(values.dateOfBirth),
    };
    try {
      await createPatient.mutateAsync(sanitized);
      addToast(t('new.saved'), 'success');
      router.push('/patients');
    } catch {
      setGlobalError(t('form.errors.generic'));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Panel>
        <div className="grid gap-[16px] px-[18px] pb-[18px] pt-[20px]">
          {globalError && <InlineMessage kind="error">{globalError}</InlineMessage>}

          <div className="grid grid-cols-2 gap-[16px] max-[640px]:grid-cols-1">
            <TextField
              id="fullName"
              label={t('fields.fullName')}
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <TextField
              id="phone"
              type="tel"
              label={t('fields.phone')}
              error={errors.phone?.message}
              {...register('phone')}
            />
          </div>

          <div className="grid grid-cols-2 gap-[16px] max-[640px]:grid-cols-1">
            <TextField
              id="email"
              type="email"
              label={t('fields.email')}
              hint={t('fields.optional')}
              error={errors.email?.message}
              {...register('email')}
            />
            <TextField
              id="dateOfBirth"
              type="date"
              max={todayIsoDate()}
              label={t('fields.dateOfBirth')}
              hint={t('fields.optional')}
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth')}
            />
          </div>

          <TextAreaField
            id="mainComplaint"
            rows={2}
            label={t('fields.reason')}
            hint={t('fields.optional')}
            error={errors.mainComplaint?.message}
            {...register('mainComplaint')}
          />

          <TextAreaField
            id="notes"
            rows={4}
            label={t('fields.notes')}
            hint={t('fields.optional')}
            error={errors.notes?.message}
            {...register('notes')}
          />
        </div>

        <footer className="flex justify-end gap-[10px] rounded-b-pc-xl border-0 border-t border-solid border-pc-hair bg-white px-[18px] py-[14px] max-[640px]:sticky max-[640px]:rounded-none max-[640px]:bottom-[var(--pc-keyboard-inset,0px)] max-[640px]:px-[16px] max-[640px]:py-[12px]">
          <ButtonLink
            href="/patients"
            variant="secondary"
            className="max-[640px]:flex-1"
            data-cy="patient-form-cancel"
          >
            {tc('cancel')}
          </ButtonLink>
          <Button
            type="submit"
            loading={isSubmitting}
            className="max-[640px]:flex-1"
            data-cy="patient-form-submit"
          >
            {t('new.save')}
          </Button>
        </footer>
      </Panel>
    </form>
  );
}
