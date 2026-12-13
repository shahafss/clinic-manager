'use client';
import { schemas } from '@clinic/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useId } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button/Button';
import { TextAreaField } from '@/components/ui/TextAreaField/TextAreaField';

import { useCreateSoapNote, useUpdateSoapNote } from '../../api/useSoapNotes';

import type { JSX } from 'react';

const SECTIONS = ['subjective', 'objective', 'assessment', 'plan'] as const;

interface SoapNoteFormProps {
  patientId: string;
  appointmentId?: string;
  existing?: schemas.SoapNoteResponse;
  onDone: () => void;
  /** Focus the Subjective field after mounting (the quick "new note" action). */
  autoFocusFirst?: boolean;
}

export function SoapNoteForm({
  patientId,
  appointmentId,
  existing,
  onDone,
  autoFocusFirst = false,
}: SoapNoteFormProps): JSX.Element {
  const t = useTranslations('patients.profile.soap');
  const create = useCreateSoapNote(patientId);
  const update = useUpdateSoapNote(patientId);
  const idPrefix = useId();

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

  useEffect(() => {
    // preventScroll: the section jump's smooth scroll must not be interrupted.
    if (autoFocusFirst)
      document.getElementById(`${idPrefix}-subjective`)?.focus({ preventScroll: true });
  }, [autoFocusFirst, idPrefix]);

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
      className="flex flex-col gap-[14px] rounded-pc-lg bg-pc-fill p-[14px]"
      onSubmit={handleSubmit(onValid)}
      data-testid="soap-note-form"
    >
      {SECTIONS.map((section) => (
        <TextAreaField
          key={section}
          id={`${idPrefix}-${section}`}
          label={t(`sections.${section}`)}
          rows={3}
          error={errors[section]?.message}
          errorAttrs={{ 'data-testid': `soap-error-${section}` }}
          data-testid={`soap-${section}`}
          {...register(section)}
        />
      ))}

      <div className="flex gap-[10px] max-[640px]:[&>*]:flex-1">
        <Button type="submit" loading={isSubmitting} data-testid="soap-save">
          {isSubmitting ? t('saving') : t('save')}
        </Button>
        <Button variant="secondary" onClick={onDone}>
          {t('cancel')}
        </Button>
      </div>
    </form>
  );
}
