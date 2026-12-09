'use client';

import type { DatesSetArg } from '@fullcalendar/core';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import type { JSX } from 'react';

import { schemas } from '@clinic/shared';
import { nowDatetimeLocalValue, toDatetimeLocalValue } from '@clinic/utils/date';
import { classifyAppointmentSaveError } from '@clinic/utils/appointment';
import { toCalendarItems } from '@clinic/utils/calendar';
import {
  useAppointmentList,
  useCreateAppointment,
  useDeleteAppointment,
  useUpdateAppointment,
} from '@/features/appointments/api/useAppointments';
import { useToast } from '@/components/Toast/ToastProvider';
import {
  focusAppointmentBlock,
  focusCreateAppointment,
  focusIsLost,
} from '@/features/appointments/lib/focusAppointmentBlock';
import { readApiError } from '@/features/appointments/lib/readApiError';
import { useTreatmentTypeList } from '@/features/calendar/api/useTreatmentTypes';
import { AppointmentModal } from '@/features/appointments/components/AppointmentModal/AppointmentModal';
import { AppointmentDetailsModal } from '@/features/appointments/components/AppointmentDetailsModal/AppointmentDetailsModal';
import { CalendarView } from '@/features/calendar/components/CalendarView/CalendarView';

const FOCUS_WAIT_MS = 3000;

interface FocusAfterClose {
  /** The appointment whose block takes focus; null sends focus to the new-appointment control. */
  appointmentId: string | null;
  /** The save refreshes the calendar: keep waiting for the refreshed blocks. */
  saved: boolean;
  /** `dataUpdatedAt` when the dialog closed: the first later change is the refresh. */
  updatedAtOnClose: number;
  until: number;
}

type ModalState =
  | { open: false }
  | { open: true; mode: 'create'; startsAt: string; durationMin?: number }
  | { open: true; mode: 'view'; appointment: schemas.AppointmentResponse }
  | { open: true; mode: 'edit'; appointment: schemas.AppointmentResponse };

export function CalendarPageClient(): JSX.Element {
  const locale = useLocale();
  const t = useTranslations('appointments.errors');
  const { addToast } = useToast();

  // Empty until FullCalendar reports its visible range via `datesSet` on mount;
  // the appointments query stays disabled while `from`/`to` are blank.
  const [visibleWindow, setVisibleWindow] = useState<{ from: string; to: string }>({
    from: '',
    to: '',
  });
  const [modal, setModal] = useState<ModalState>({ open: false });
  // Where focus goes once a dialog is gone and its opener with it (contracts §4).
  const focusAfterCloseRef = useRef<FocusAfterClose | null>(null);

  const { data: appointments = [], dataUpdatedAt } = useAppointmentList(visibleWindow);
  const { data: treatmentTypes = [] } = useTreatmentTypeList();
  const createAppointment = useCreateAppointment();
  const updateAppointment = useUpdateAppointment();
  const deleteAppointment = useDeleteAppointment();

  const colorByTreatmentType = new Map(treatmentTypes.map((tt) => [tt.id, tt.colorHex]));
  const nameByTreatmentType = new Map(treatmentTypes.map((tt) => [tt.id, tt.name]));
  // The views work on display items; the dialogs need the fetched appointments by id.
  const items = toCalendarItems(appointments, treatmentTypes);
  const appointmentsById = new Map(appointments.map((appt) => [appt.id, appt]));

  // A dialog's opener may be gone when it closes (details → Edit, a block re-rendered after a
  // save, a deleted appointment). Only then does focus move: to the appointment's own block,
  // or after a delete to the new-appointment control. After a save the block is re-created
  // when the refreshed appointments arrive, so the check repeats on each refresh until then.
  useEffect(() => {
    const pending = focusAfterCloseRef.current;
    if (modal.open || pending === null) return undefined;
    if (performance.now() > pending.until) {
      focusAfterCloseRef.current = null;
      return undefined;
    }
    // After a save, wait for the refreshed appointments before looking at focus.
    if (pending.saved && dataUpdatedAt === pending.updatedAtOnClose) return undefined;
    const frame = requestAnimationFrame(() => {
      focusAfterCloseRef.current = null;
      if (!focusIsLost()) return;
      if (pending.appointmentId === null) focusCreateAppointment();
      else focusAppointmentBlock(pending.appointmentId);
    });
    return () => cancelAnimationFrame(frame);
  }, [modal.open, dataUpdatedAt]);

  function closeModal(focus?: { appointmentId: string | null; saved?: boolean }): void {
    focusAfterCloseRef.current = focus
      ? {
          appointmentId: focus.appointmentId,
          saved: focus.saved ?? false,
          updatedAtOnClose: dataUpdatedAt,
          until: performance.now() + FOCUS_WAIT_MS,
        }
      : null;
    setModal({ open: false });
  }

  function handleDatesSet(arg: DatesSetArg) {
    setVisibleWindow({ from: arg.start.toISOString(), to: arg.end.toISOString() });
  }

  function handleSelectRange(startIso: string, durationMin: number) {
    setModal({
      open: true,
      mode: 'create',
      startsAt: toDatetimeLocalValue(startIso),
      durationMin,
    });
  }

  function handleOpenAppointment(id: string) {
    const appointment = appointmentsById.get(id);
    if (appointment) setModal({ open: true, mode: 'view', appointment });
  }

  function handleDragFailure(error: unknown, revert: () => void): void {
    revert();
    const { kind } = classifyAppointmentSaveError(readApiError(error));
    addToast(t(kind === 'other' ? 'saveFailed' : 'doubleBooking'), 'error');
  }

  function handleMoveAppointment(id: string, startIso: string, revert: () => void) {
    updateAppointment.mutate(
      { id, startsAt: startIso },
      { onError: (error) => handleDragFailure(error, revert) },
    );
  }

  function handleResizeAppointment(id: string, durationMin: number, revert: () => void) {
    updateAppointment.mutate(
      { id, durationMin },
      { onError: (error) => handleDragFailure(error, revert) },
    );
  }

  async function handleDelete(): Promise<void> {
    if (modal.open && modal.mode === 'edit') {
      await deleteAppointment.mutateAsync(modal.appointment.id);
      // The opener (the appointment's block) is about to be removed by the refresh.
      closeModal({ appointmentId: null, saved: true });
    }
  }

  async function handleModalSubmit(values: {
    patientId: string;
    treatmentTypeId: string;
    startsAt: string;
    durationMin: number;
    notes?: string;
    recurrence?: string;
  }): Promise<void> {
    if (modal.open && modal.mode === 'create') {
      await createAppointment.mutateAsync(values);
      closeModal();
    } else if (modal.open && modal.mode === 'edit') {
      const { recurrence: _recurrence, ...updateFields } = values;
      await updateAppointment.mutateAsync({ id: modal.appointment.id, ...updateFields });
      closeModal({ appointmentId: modal.appointment.id, saved: true });
    }
  }

  return (
    <>
      <section className="pc-ui flex flex-col overflow-hidden bg-pc-ground px-[24px] pb-[24px] pt-[18px] [height:var(--page-height)] max-[640px]:p-0">
        {/* The calendar box: white, rounded, edged; the grid scrolls inside it. */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-pc-xl border border-solid border-pc-hair bg-white max-[640px]:rounded-none max-[640px]:border-0">
          <CalendarView
            items={items}
            locale={locale}
            timeZone="local"
            onDatesSet={handleDatesSet}
            onOpenAppointment={handleOpenAppointment}
            onMoveAppointment={handleMoveAppointment}
            onResizeAppointment={handleResizeAppointment}
            onSelectRange={handleSelectRange}
            onNewAppointment={() =>
              setModal({ open: true, mode: 'create', startsAt: nowDatetimeLocalValue() })
            }
          />
        </div>
      </section>

      {modal.open && modal.mode === 'create' && (
        <AppointmentModal
          mode="create"
          initialStartsAt={modal.startsAt}
          {...(modal.durationMin && { initialDurationMin: modal.durationMin })}
          onSubmit={handleModalSubmit}
          onClose={() => closeModal()}
        />
      )}
      {modal.open && modal.mode === 'view' && (
        <AppointmentDetailsModal
          appointment={modal.appointment}
          locale={locale}
          treatmentTypeName={nameByTreatmentType.get(modal.appointment.treatmentTypeId)}
          treatmentTypeColor={colorByTreatmentType.get(modal.appointment.treatmentTypeId)}
          onEdit={() => setModal({ open: true, mode: 'edit', appointment: modal.appointment })}
          onClose={() => closeModal({ appointmentId: modal.appointment.id })}
        />
      )}
      {modal.open && modal.mode === 'edit' && (
        <AppointmentModal
          mode="edit"
          appointment={modal.appointment}
          onSubmit={handleModalSubmit}
          onClose={() => closeModal({ appointmentId: modal.appointment.id })}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
