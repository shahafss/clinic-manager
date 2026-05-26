'use client';

import { schemas } from '@clinic/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { useCreateSoapNote, useUpdateSoapNote } from '../../api/useSoapNotes';

import styles from './SoapNoteForm.module.css';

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
    <form className={styles.form} onSubmit={handleSubmit(onValid)} data-testid="soap-note-form">
      <div className={styles.field}>
        <label className={styles.label} htmlFor="soap-subjective">
          {t('sections.subjective')}
        </label>
        <textarea
          id="soap-subjective"
          className={styles.textarea}
          rows={3}
          data-testid="soap-subjective"
          {...register('subjective')}
        />
        {errors.subjective && (
          <p className={styles.error} data-testid="soap-error-subjective">
            {errors.subjective.message}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="soap-objective">
          {t('sections.objective')}
        </label>
        <textarea
          id="soap-objective"
          className={styles.textarea}
          rows={3}
          data-testid="soap-objective"
          {...register('objective')}
        />
        {errors.objective && (
          <p className={styles.error} data-testid="soap-error-objective">
            {errors.objective.message}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="soap-assessment">
          {t('sections.assessment')}
        </label>
        <textarea
          id="soap-assessment"
          className={styles.textarea}
          rows={3}
          data-testid="soap-assessment"
          {...register('assessment')}
        />
        {errors.assessment && (
          <p className={styles.error} data-testid="soap-error-assessment">
            {errors.assessment.message}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="soap-plan">
          {t('sections.plan')}
        </label>
        <textarea
          id="soap-plan"
          className={styles.textarea}
          rows={3}
          data-testid="soap-plan"
          {...register('plan')}
        />
        {errors.plan && (
          <p className={styles.error} data-testid="soap-error-plan">
            {errors.plan.message}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.saveButton}
          disabled={isSubmitting}
          data-testid="soap-save"
        >
          {isSubmitting ? t('saving') : t('save')}
        </button>
        <button type="button" className={styles.cancelButton} onClick={onDone}>
          {t('cancel')}
        </button>
      </div>
    </form>
  );
}
