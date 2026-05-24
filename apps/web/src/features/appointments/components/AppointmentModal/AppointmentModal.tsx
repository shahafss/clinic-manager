'use client';

import { schemas } from '@clinic/shared';
import { datetimeLocalToIso, minutesBetween, toDatetimeLocalValue } from '@clinic/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { useTreatmentTypeList } from '@/features/calendar/api/useTreatmentTypes';
import { useApplyAppointmentStatus } from '@/features/appointments/api/useAppointments';
import { usePatient } from '@/features/patients/api/usePatients';
import { PatientForm } from '@/features/patients/components/PatientForm/PatientForm';

import { PatientPicker } from '../PatientPicker/PatientPicker';
import { AppointmentStatusControl } from '../AppointmentStatusControl/AppointmentStatusControl';
import styles from './AppointmentModal.module.css';

const modalFormSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  treatmentTypeId: z.string().min(1, 'Treatment type is required'),
  startsAt: z.string().min(1, 'Start time is required'),
  durationMin: z.number().int().positive('Duration must be a positive number'),
  notes: z.string().optional(),
  recurring: z.boolean().optional(),
});

type ModalFormValues = z.infer<typeof modalFormSchema>;

export interface AppointmentModalProps {
  mode: 'create' | 'edit';
  initialStartsAt?: string;
  appointment?: schemas.AppointmentResponse;
  onSubmit: (values: {
    patientId: string;
    treatmentTypeId: string;
    startsAt: string;
    durationMin: number;
    notes?: string;
    recurrence?: string;
  }) => void;
  onClose: () => void;
  onDelete?: () => void;
}

export function AppointmentModal({
  mode,
  initialStartsAt,
  appointment,
  onSubmit,
  onClose,
  onDelete,
}: AppointmentModalProps) {
  const { data: treatmentTypes = [] } = useTreatmentTypeList();
  const applyStatus = useApplyAppointmentStatus();
  const { data: currentPatient } = usePatient(appointment?.patientId ?? '');

  const [view, setView] = useState<'appointment' | 'new-patient'>('appointment');
  const [displayStatus, setDisplayStatus] = useState<schemas.AppointmentStatus>(
    appointment?.status ?? 'SCHEDULED',
  );

  const defaultDurationMin = appointment
    ? minutesBetween(appointment.startsAt, appointment.endsAt)
    : (treatmentTypes[0]?.defaultDurationMin ?? 60);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ModalFormValues>({
    resolver: zodResolver(modalFormSchema),
    defaultValues: {
      patientId: appointment?.patientId ?? '',
      treatmentTypeId: appointment?.treatmentTypeId ?? '',
      startsAt: appointment?.startsAt
        ? toDatetimeLocalValue(appointment.startsAt)
        : (initialStartsAt ?? ''),
      durationMin: defaultDurationMin,
      notes: appointment?.notes ?? '',
      recurring: false,
    },
  });

  const selectedTreatmentTypeId = watch('treatmentTypeId');

  useEffect(() => {
    const tt = treatmentTypes.find((t) => t.id === selectedTreatmentTypeId);
    if (tt && mode === 'create') {
      setValue('durationMin', tt.defaultDurationMin);
    }
  }, [selectedTreatmentTypeId, treatmentTypes, mode, setValue]);

  function handlePatientCreated(patient: schemas.PatientResponse) {
    setValue('patientId', patient.id);
    setView('appointment');
  }

  function onValid(values: ModalFormValues) {
    onSubmit({
      patientId: values.patientId,
      treatmentTypeId: values.treatmentTypeId,
      startsAt: datetimeLocalToIso(values.startsAt),
      durationMin: values.durationMin,
      ...(values.notes !== undefined && { notes: values.notes }),
      ...(values.recurring && { recurrence: 'RRULE:FREQ=WEEKLY;COUNT=12' }),
    });
  }

  function handleStatusChange(status: schemas.AppointmentStatus) {
    if (appointment) {
      setDisplayStatus(status);
      applyStatus.mutate({ id: appointment.id, status });
    }
  }

  const modalTitle =
    view === 'new-patient'
      ? 'New Patient'
      : mode === 'create'
        ? 'New Appointment'
        : 'Edit Appointment';

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" data-cy="appointment-modal">
      <div className={styles.surface}>
        <div className={styles.header}>
          <h2 className={styles.title}>{modalTitle}</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
            data-cy="appointment-modal-close"
          >
            ×
          </button>
        </div>

        {view === 'new-patient' ? (
          <div data-cy="patient-creation-view">
            <PatientForm
              mode="create"
              compact
              onCreated={handlePatientCreated}
              onCancel={() => setView('appointment')}
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit(onValid)} noValidate>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="patientId">
                Patient
              </label>
              <PatientPicker
                value={watch('patientId')}
                onChange={(id) => setValue('patientId', id)}
                onRequestNewPatient={() => setView('new-patient')}
              />
              {errors.patientId && <p className={styles.error}>{errors.patientId.message}</p>}
              {mode === 'edit' && appointment?.patientId && currentPatient && (
                <Link
                  href={`/patients/${appointment.patientId}`}
                  className={styles.patientLink}
                  data-testid="appointment-patient-link"
                  onClick={onClose}
                >
                  View {currentPatient.fullName}&apos;s profile →
                </Link>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="treatmentTypeId">
                Treatment Type
              </label>
              <select
                id="treatmentTypeId"
                className={styles.select}
                data-cy="treatment-type-select"
                {...register('treatmentTypeId')}
              >
                <option value="">Select a treatment type…</option>
                {treatmentTypes.map((tt) => (
                  <option key={tt.id} value={tt.id}>
                    {tt.name} ({tt.defaultDurationMin} min)
                  </option>
                ))}
              </select>
              {errors.treatmentTypeId && (
                <p className={styles.error}>{errors.treatmentTypeId.message}</p>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="startsAt">
                Start time
              </label>
              <input
                id="startsAt"
                type="datetime-local"
                className={styles.input}
                data-cy="appointment-starts-at"
                {...register('startsAt')}
              />
              {errors.startsAt && <p className={styles.error}>{errors.startsAt.message}</p>}
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="durationMin">
                Duration (minutes)
              </label>
              <input
                id="durationMin"
                type="number"
                min={1}
                className={styles.input}
                data-cy="appointment-duration"
                {...register('durationMin', { valueAsNumber: true })}
              />
              {errors.durationMin && <p className={styles.error}>{errors.durationMin.message}</p>}
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="notes">
                Notes
              </label>
              <textarea
                id="notes"
                className={styles.textarea}
                data-cy="appointment-notes"
                {...register('notes')}
              />
            </div>

            {mode === 'create' && (
              <div className={styles.recurrenceToggle}>
                <input
                  id="recurring"
                  type="checkbox"
                  data-cy="appointment-recurring"
                  {...register('recurring')}
                />
                <label className={styles.label} htmlFor="recurring">
                  Repeat weekly (12 weeks)
                </label>
              </div>
            )}

            {mode === 'edit' && appointment && (
              <AppointmentStatusControl
                currentStatus={displayStatus}
                onTransition={handleStatusChange}
              />
            )}

            <div className={styles.actions}>
              {mode === 'edit' && onDelete && (
                <button
                  type="button"
                  className={styles.deleteBtn}
                  onClick={onDelete}
                  data-cy="appointment-modal-delete"
                >
                  Delete
                </button>
              )}
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={onClose}
                data-cy="appointment-modal-cancel"
              >
                Cancel
              </button>
              <button type="submit" className={styles.submitBtn} data-cy="appointment-modal-submit">
                {mode === 'create' ? 'Book Appointment' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
