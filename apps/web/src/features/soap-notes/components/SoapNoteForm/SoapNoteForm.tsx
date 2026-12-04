'use client';
import { schemas } from '@clinic/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { useCreateSoapNote, useUpdateSoapNote } from '../../api/useSoapNotes';

import type { JSX } from 'react';

const LABEL_CLASS = 'text-sm font-semibold text-ink';
const TEXTAREA_CLASS =
  'w-full py-2 px-3 border border-line rounded-sm text-sm font-[inherit] text-ink bg-surface resize-y focus:outline focus:outline-2 focus:outline-terra focus:outline-offset-0 focus:border-terra';
const ERROR_CLASS = 'text-xs text-status-alert';

interface SoapNoteFormProps {
  patientId: string;
  appointmentId?: string;
  existing?: schemas.SoapNoteResponse;
  onDone: () => void;
}

export function SoapNoteForm({
  patientId,
  appointmentId,
  existing,
  onDone,
}: SoapNoteFormProps): JSX.Element {
  const t = useTranslations('patients.profile.soap');
  const create = useCreateSoapNote(patientId);
  const update = useUpdateSoapNote(patientId);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<schemas.SoapNoteSections>({
    resolver: zodResolver(schemas.soapNoteSectionsSchema),
    defaultValues: {
      subjective: existing?.subjective ?? '',
      objective: existing?.objective ?? '',
      assessment: existing?.assessment ?? '',
      plan: existing?.plan ?? '',
    },
  });

  async function onValid(values: schemas.SoapNoteSections): Promise<void> {
    if (existing) {
      await update.mutateAsync({ id: existing.id, ...values });
    } else {
      await create.mutateAsync({ ...values, appointmentId });
    }
    onDone();
  }

  return (
    <form
      className="flex flex-col gap-4 p-4 bg-surface-2 border border-line rounded-md"
      onSubmit={handleSubmit(onValid)}
      data-testid="soap-note-form"
    >
      <div className="flex flex-col gap-1">
        <label className={LABEL_CLASS} htmlFor="soap-subjective">
          {t('sections.subjective')}
        </label>
        <textarea
          id="soap-subjective"
          className={TEXTAREA_CLASS}
          rows={3}
          data-testid="soap-subjective"
          {...register('subjective')}
        />
        {errors.subjective && (
          <p className={ERROR_CLASS} data-testid="soap-error-subjective">
            {errors.subjective.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className={LABEL_CLASS} htmlFor="soap-objective">
          {t('sections.objective')}
        </label>
        <textarea
          id="soap-objective"
          className={TEXTAREA_CLASS}
          rows={3}
          data-testid="soap-objective"
          {...register('objective')}
        />
        {errors.objective && (
          <p className={ERROR_CLASS} data-testid="soap-error-objective">
            {errors.objective.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className={LABEL_CLASS} htmlFor="soap-assessment">
          {t('sections.assessment')}
        </label>
        <textarea
          id="soap-assessment"
          className={TEXTAREA_CLASS}
          rows={3}
          data-testid="soap-assessment"
          {...register('assessment')}
        />
        {errors.assessment && (
          <p className={ERROR_CLASS} data-testid="soap-error-assessment">
            {errors.assessment.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className={LABEL_CLASS} htmlFor="soap-plan">
          {t('sections.plan')}
        </label>
        <textarea
          id="soap-plan"
          className={TEXTAREA_CLASS}
          rows={3}
          data-testid="soap-plan"
          {...register('plan')}
        />
        {errors.plan && (
          <p className={ERROR_CLASS} data-testid="soap-error-plan">
            {errors.plan.message}
          </p>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="py-2 px-4 bg-terra text-white border-none rounded-sm text-sm font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          disabled={isSubmitting}
          data-testid="soap-save"
        >
          {isSubmitting ? t('saving') : t('save')}
        </button>
        <button
          type="button"
          className="py-2 px-4 bg-transparent text-ink-2 border border-line rounded-sm text-sm cursor-pointer"
          onClick={onDone}
        >
          {t('cancel')}
        </button>
      </div>
    </form>
  );
}
