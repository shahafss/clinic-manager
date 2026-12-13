'use client';

import { schemas } from '@clinic/shared';
import { formatClock } from '@clinic/utils/calendar';
import { classifyAppointmentSaveError, type AppointmentSaveError } from '@clinic/utils/appointment';
import {
  datetimeLocalToIso,
  formatDateLong,
  isoToDate,
  joinDatetimeLocal,
  minutesBetween,
  splitDatetimeLocal,
  toDatetimeLocalValue,
} from '@clinic/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/Button/Button';
import { Checkbox } from '@/components/ui/Checkbox/Checkbox';
import { Dialog } from '@/components/ui/Dialog/Dialog';
import { ErrorTooltip } from '@/components/ui/ErrorTooltip/ErrorTooltip';
import { Icon } from '@/components/ui/Icon/Icon';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { SelectField } from '@/components/ui/SelectField/SelectField';
import { TextAreaField } from '@/components/ui/TextAreaField/TextAreaField';
import { TextField } from '@/components/ui/TextField/TextField';
import { TintSwatch } from '@/components/ui/TintSwatch/TintSwatch';
import { useTreatmentTypeList } from '@/features/calendar/api/useTreatmentTypes';
import { useIsMobile } from '@/lib/useIsMobile';

import { readApiError } from '../../lib/readApiError';
import { AppointmentNewPatientForm } from '../AppointmentNewPatientForm/AppointmentNewPatientForm';
import { PatientPicker } from '../PatientPicker/PatientPicker';

const modalFormSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  treatmentTypeId: z.string().min(1, 'Treatment type is required'),
  startDate: z.string().min(1, 'Start time is required'),
  startTime: z.string().min(1, 'Start time is required'),
  durationMin: z.number().int().positive('Duration must be a positive number'),
  notes: z.string().optional(),
  recurring: z.boolean().optional(),
});

type ModalFormValues = z.infer<typeof modalFormSchema>;

export interface AppointmentModalProps {
  mode: 'create' | 'edit';
  initialStartsAt?: string;
  /** Duration (minutes) seeded from a calendar grid selection in create mode. */
  initialDurationMin?: number;
  /** Seeds the patient in create mode (the patient page's quick action). */
  initialPatientId?: string;
  appointment?: schemas.AppointmentResponse;
  /** Resolves when saved; a rejection is shown inside the dialog. */
  onSubmit: (values: {
    patientId: string;
    treatmentTypeId: string;
    startsAt: string;
    durationMin: number;
    notes?: string;
    recurrence?: string;
  }) => Promise<void>;
  onClose: () => void;
  onDelete?: () => Promise<void>;
}

export function AppointmentModal({
  mode,
  initialStartsAt,
  initialDurationMin,
  initialPatientId,
  appointment,
  onSubmit,
  onClose,
  onDelete,
}: AppointmentModalProps): JSX.Element {
  const { data: treatmentTypes = [] } = useTreatmentTypeList();
  const locale = useLocale();
  const t = useTranslations('appointments');
  const tCommon = useTranslations('common');
  const tPatientForm = useTranslations('patients.form');
  const tPresets = useTranslations('treatmentTypes.presets');
  const isMobile = useIsMobile();
  const titleId = useId();
  const patientInputRef = useRef<HTMLInputElement>(null);

  // Preset translations for treatment type names stored in the DB.
  // Falls back to the raw DB name when no preset key matches.
  const translateTreatmentName = (name: string): string => {
    const key = name
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_')
      .replace(/[^a-z0-9_]/g, '');
    return tPresets.has(key) ? tPresets(key) : name;
  };

  const [view, setView] = useState<'appointment' | 'new-patient'>('appointment');
  const [saveError, setSaveError] = useState<AppointmentSaveError | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [patientSubmitting, setPatientSubmitting] = useState(false);

  const defaultDurationMin = appointment
    ? minutesBetween(appointment.startsAt, appointment.endsAt)
    : (initialDurationMin ?? treatmentTypes[0]?.defaultDurationMin ?? 60);

  const { date: defaultDate, time: defaultTime } = splitDatetimeLocal(
    appointment?.startsAt ? toDatetimeLocalValue(appointment.startsAt) : (initialStartsAt ?? ''),
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ModalFormValues>({
    resolver: zodResolver(modalFormSchema),
    defaultValues: {
      patientId: appointment?.patientId ?? initialPatientId ?? '',
      treatmentTypeId: appointment?.treatmentTypeId ?? '',
      startDate: defaultDate,
      startTime: defaultTime,
      durationMin: defaultDurationMin,
      notes: appointment?.notes ?? '',
      recurring: false,
    },
  });

  const selectedTreatmentTypeId = watch('treatmentTypeId');
  const selectedTreatmentType = treatmentTypes.find((tt) => tt.id === selectedTreatmentTypeId);

  useEffect(() => {
    if (selectedTreatmentType && mode === 'create') {
      setValue('durationMin', selectedTreatmentType.defaultDurationMin);
    }
  }, [selectedTreatmentType, mode, setValue]);

  // Any change to a field clears a message left by a refused save.
  useEffect(() => {
    const subscription = watch(() => setSaveError(null));
    return () => subscription.unsubscribe();
  }, [watch]);

  // Back from the new-patient view: the patient field is where the user left off.
  useEffect(() => {
    if (view === 'appointment') patientInputRef.current?.focus();
  }, [view]);

  function handlePatientCreated(patient: schemas.PatientResponse): void {
    setValue('patientId', patient.id);
    setView('appointment');
  }

  // In the new-patient view, Close and Escape return to the appointment.
  function handleClose(): void {
    if (view === 'new-patient') setView('appointment');
    else onClose();
  }

  async function onValid(values: ModalFormValues): Promise<void> {
    setSaveError(null);
    try {
      await onSubmit({
        patientId: values.patientId,
        treatmentTypeId: values.treatmentTypeId,
        startsAt: datetimeLocalToIso(joinDatetimeLocal(values.startDate, values.startTime)),
        durationMin: values.durationMin,
        ...(values.notes !== undefined && { notes: values.notes }),
        ...(values.recurring && { recurrence: 'RRULE:FREQ=WEEKLY;COUNT=12' }),
      });
    } catch (error) {
      setSaveError(classifyAppointmentSaveError(readApiError(error)));
    }
  }

  async function handleDelete(): Promise<void> {
    if (!onDelete) return;
    setSaveError(null);
    setIsDeleting(true);
    try {
      await onDelete();
    } catch {
      setSaveError({ kind: 'other' });
      setIsDeleting(false);
    }
  }

  const modalTitle =
    view === 'new-patient'
      ? t('newPatient')
      : mode === 'create'
        ? t('modal.title.create')
        : t('modal.title.edit');

  const closeButton = (
    <Button
      variant="quiet"
      iconOnly
      className={isMobile ? undefined : 'ms-auto !h-[34px] !w-[34px]'}
      onClick={handleClose}
      aria-label={t('modal.close')}
      data-cy="appointment-modal-close"
    >
      <Icon name="x" size={20} />
    </Button>
  );

  const deleteButton =
    mode === 'edit' && onDelete ? (
      <Button
        variant="secondary"
        fullWidth={isMobile}
        className={
          isMobile
            ? '!text-pc-crimson disabled:[&:not([aria-busy])]:!text-pc-quiet'
            : 'me-auto !text-pc-crimson disabled:[&:not([aria-busy])]:!text-pc-quiet'
        }
        loading={isDeleting}
        disabled={isSubmitting}
        onClick={() => void handleDelete()}
        data-cy="appointment-modal-delete"
      >
        {t('modal.delete')}
      </Button>
    ) : null;

  return (
    <Dialog
      variant={isMobile ? 'fullscreen' : 'center'}
      width="md"
      labelledBy={titleId}
      onClose={handleClose}
      initialFocusRef={patientInputRef}
      data-cy="appointment-modal"
    >
      <header
        className={clsx(
          'flex shrink-0 items-center',
          isMobile
            ? 'h-[60px] gap-[6px] border-0 border-b border-solid border-pc-hair ps-[14px] pe-[6px]'
            : 'gap-[10px] px-[22px] pt-[18px]',
        )}
      >
        {isMobile ? closeButton : null}
        <h2 id={titleId} className="m-0 text-[18px] font-semibold text-pc-plum">
          {modalTitle}
        </h2>
        {isMobile ? (
          <Button
            type="submit"
            form={view === 'new-patient' ? 'new-patient-form' : 'appointment-form'}
            className="ms-auto"
            loading={view === 'new-patient' ? patientSubmitting : isSubmitting}
            disabled={view === 'appointment' && isDeleting}
            data-cy={view === 'new-patient' ? 'patient-form-submit' : 'appointment-modal-submit'}
          >
            {view === 'new-patient'
              ? patientSubmitting
                ? tPatientForm('submitting')
                : tPatientForm('submitCreate')
              : mode === 'create'
                ? t('submit.create')
                : t('submit.edit')}
          </Button>
        ) : (
          closeButton
        )}
      </header>

      {view === 'new-patient' ? (
        <div data-cy="patient-creation-view" className="flex min-h-0 flex-1 flex-col">
          <AppointmentNewPatientForm
            onCreated={handlePatientCreated}
            onCancel={() => setView('appointment')}
            showFooter={!isMobile}
            onSubmittingChange={setPatientSubmitting}
          />
        </div>
      ) : (
        <form
          id="appointment-form"
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={handleSubmit(onValid)}
          noValidate
        >
          <div className="grid gap-[14px] overflow-y-auto px-[22px] pb-[20px] pt-[16px] max-[640px]:px-[16px] max-[640px]:pb-[16px]">
            <div className="flex flex-col gap-[6px] font-pc">
              <label htmlFor="patientId" className="text-[13.5px] font-medium text-pc-plum">
                {t('field.patient')}
              </label>
              <div className="relative">
                <PatientPicker
                  inputRef={patientInputRef}
                  invalid={Boolean(errors.patientId)}
                  {...(errors.patientId && { describedBy: 'patientId-error' })}
                  value={watch('patientId')}
                  onChange={(id) => setValue('patientId', id)}
                  onRequestNewPatient={() => setView('new-patient')}
                />
                {errors.patientId ? (
                  <ErrorTooltip id="patientId-error" placement="above-end">
                    {errors.patientId.message}
                  </ErrorTooltip>
                ) : null}
              </div>
            </div>

            <SelectField
              id="treatmentTypeId"
              label={t('field.treatmentType')}
              error={errors.treatmentTypeId?.message}
              leading={
                selectedTreatmentType ? (
                  <TintSwatch colorHex={selectedTreatmentType.colorHex} />
                ) : null
              }
              data-cy="treatment-type-select"
              {...register('treatmentTypeId')}
            >
              <option value="">{t('field.treatmentTypePlaceholder')}</option>
              {treatmentTypes.map((tt) => (
                <option key={tt.id} value={tt.id}>
                  {translateTreatmentName(tt.name)} ({tt.defaultDurationMin}{' '}
                  {t('field.durationUnit')})
                </option>
              ))}
            </SelectField>

            <div
              className={clsx(
                'grid gap-[14px]',
                isMobile ? 'grid-cols-2' : 'grid-cols-[1.3fr_1fr_1fr]',
              )}
            >
              <div className={isMobile ? 'col-span-2' : undefined}>
                <TextField
                  id="startDate"
                  type="date"
                  label={t('field.date')}
                  error={errors.startDate?.message}
                  data-cy="appointment-starts-at"
                  {...register('startDate')}
                />
              </div>
              <TextField
                id="startTime"
                type="time"
                step={900}
                label={t('details.time')}
                error={errors.startTime?.message}
                data-cy="appointment-start-time"
                {...register('startTime')}
              />
              <TextField
                id="durationMin"
                type="number"
                min={1}
                label={t('field.duration')}
                error={errors.durationMin?.message}
                data-cy="appointment-duration"
                {...register('durationMin', { valueAsNumber: true })}
              />
            </div>

            <TextAreaField
              id="notes"
              label={t('field.notes')}
              hint={t('field.optional')}
              data-cy="appointment-notes"
              {...register('notes')}
            />

            {mode === 'create' ? (
              <Checkbox
                id="recurring"
                label={t('recurrence.toggle')}
                data-cy="appointment-recurring"
                {...register('recurring')}
              />
            ) : null}

            {saveError ? (
              <InlineMessage
                kind={saveError.kind === 'other' ? 'error' : 'warning'}
                data-cy="appointment-save-error"
              >
                {saveError.kind === 'overlap'
                  ? t('errors.doubleBooking')
                  : saveError.kind === 'seriesOverlap'
                    ? t('errors.doubleBookingSeries', {
                        date: formatDateLong(saveError.clashAt, locale),
                        time: formatClock(isoToDate(saveError.clashAt), locale),
                      })
                    : t('errors.saveFailed')}
              </InlineMessage>
            ) : null}

            {isMobile ? deleteButton : null}
          </div>

          {isMobile ? null : (
            <footer className="flex shrink-0 items-center justify-end gap-[10px] border-0 border-t border-solid border-pc-hair px-[22px] py-[14px]">
              {deleteButton}
              <Button variant="secondary" onClick={onClose} data-cy="appointment-modal-cancel">
                {tCommon('cancel')}
              </Button>
              <Button
                type="submit"
                loading={isSubmitting}
                disabled={isDeleting}
                data-cy="appointment-modal-submit"
              >
                {mode === 'create' ? t('submit.create') : t('submit.edit')}
              </Button>
            </footer>
          )}
        </form>
      )}
    </Dialog>
  );
}
