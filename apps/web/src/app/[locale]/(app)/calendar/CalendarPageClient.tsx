'use client';

import type {
  DateSelectArg,
  DatesSetArg,
  EventClickArg,
  EventDropArg,
  EventInput,
} from '@fullcalendar/core';
import type { EventResizeDoneArg } from '@fullcalendar/interaction';
import { useLocale } from 'next-intl';
import { useState } from 'react';

import { schemas } from '@clinic/shared';
import { minutesBetween, nowDatetimeLocalValue, toDatetimeLocalValue } from '@clinic/utils/date';
import {
  useAppointmentList,
  useCreateAppointment,
  useDeleteAppointment,
  useUpdateAppointment,
} from '@/features/appointments/api/useAppointments';
import { useTreatmentTypeList } from '@/features/calendar/api/useTreatmentTypes';
import { AppointmentModal } from '@/features/appointments/components/AppointmentModal/AppointmentModal';
import { AppointmentDetailsModal } from '@/features/appointments/components/AppointmentDetailsModal/AppointmentDetailsModal';
import { CalendarView } from '@/features/calendar/components/CalendarView/CalendarView';

type ModalState =
  | { open: false }
  | { open: true; mode: 'create'; startsAt: string; durationMin?: number }
  | { open: true; mode: 'view'; appointment: schemas.AppointmentResponse }
  | { open: true; mode: 'edit'; appointment: schemas.AppointmentResponse };

function appointmentsToEvents(
  appointments: schemas.AppointmentResponse[],
  colorByTreatmentType: Map<string, string>,
  nameByTreatmentType: Map<string, string>,
): EventInput[] {
  return appointments.map((appt) => {
    const colorHex = colorByTreatmentType.get(appt.treatmentTypeId) ?? '#6B7280';
    return {
      id: appt.id,
      // title holds the treatment type name — used as the event subtitle in CalendarEventBlock
      title: nameByTreatmentType.get(appt.treatmentTypeId) ?? '',
      start: appt.startsAt,
      end: appt.endsAt,
      backgroundColor: colorHex,
      borderColor: colorHex,
      extendedProps: {
        appointment: appt,
        colorHex,
        status: appt.status,
        // patientName is joined server-side via Prisma include on the list query
        patientName: appt.patientName ?? '—',
      },
    };
  });
}

export function CalendarPageClient() {
  const locale = useLocale();

  // Empty until FullCalendar reports its visible range via `datesSet` on mount;
  // the appointments query stays disabled while `from`/`to` are blank.
  const [visibleWindow, setVisibleWindow] = useState<{ from: string; to: string }>({
    from: '',
    to: '',
  });
  const [modal, setModal] = useState<ModalState>({ open: false });

  const { data: appointments = [] } = useAppointmentList(visibleWindow);
  const { data: treatmentTypes = [] } = useTreatmentTypeList();
  const createAppointment = useCreateAppointment();
  const updateAppointment = useUpdateAppointment();
  const deleteAppointment = useDeleteAppointment();

  const colorByTreatmentType = new Map(treatmentTypes.map((tt) => [tt.id, tt.colorHex]));
  const nameByTreatmentType = new Map(treatmentTypes.map((tt) => [tt.id, tt.name]));
  // patientName comes from the API via Prisma include — no frontend dictionary needed
  const events = appointmentsToEvents(appointments, colorByTreatmentType, nameByTreatmentType);

  function handleDatesSet(arg: DatesSetArg) {
    setVisibleWindow({ from: arg.start.toISOString(), to: arg.end.toISOString() });
  }

  function handleDateSelect(arg: DateSelectArg) {
    setModal({
      open: true,
      mode: 'create',
      startsAt: toDatetimeLocalValue(arg.startStr),
      durationMin: minutesBetween(arg.startStr, arg.endStr),
    });
  }

  function handleEventClick(arg: EventClickArg) {
    const appointment = arg.event.extendedProps.appointment as schemas.AppointmentResponse;
    setModal({ open: true, mode: 'view', appointment });
  }

  function handleEventDrop(arg: EventDropArg) {
    const appointment = arg.event.extendedProps.appointment as schemas.AppointmentResponse;
    const newStartsAt = arg.event.start?.toISOString() ?? appointment.startsAt;

    updateAppointment.mutate(
      { id: appointment.id, startsAt: newStartsAt },
      { onError: () => arg.revert() },
    );
  }

  function handleEventResize(arg: EventResizeDoneArg) {
    const appointment = arg.event.extendedProps.appointment as schemas.AppointmentResponse;
    const startIso = arg.event.start?.toISOString() ?? appointment.startsAt;
    const endIso = arg.event.end?.toISOString() ?? appointment.endsAt;
    const durationMin = minutesBetween(startIso, endIso);

    updateAppointment.mutate({ id: appointment.id, durationMin }, { onError: () => arg.revert() });
  }

  function handleDelete() {
    if (modal.open && modal.mode === 'edit') {
      deleteAppointment.mutate(modal.appointment.id, {
        onSuccess: () => setModal({ open: false }),
      });
    }
  }

  function handleModalSubmit(values: {
    patientId: string;
    treatmentTypeId: string;
    startsAt: string;
    durationMin: number;
    notes?: string;
    recurrence?: string;
  }) {
    if (modal.open && modal.mode === 'create') {
      createAppointment.mutate(values, {
        onSuccess: () => setModal({ open: false }),
      });
    } else if (modal.open && modal.mode === 'edit') {
      const { recurrence: _recurrence, ...updateFields } = values;
      updateAppointment.mutate(
        { id: modal.appointment.id, ...updateFields },
        { onSuccess: () => setModal({ open: false }) },
      );
    }
  }

  return (
    <section className="flex flex-col [height:calc(100vh-var(--header-height))] [height:var(--page-height)] p-4 overflow-hidden max-sm:p-2">
      <CalendarView
        events={events}
        locale={locale}
        timeZone="local"
        onDatesSet={handleDatesSet}
        onDateSelect={handleDateSelect}
        onEventClick={handleEventClick}
        onEventDrop={handleEventDrop}
        onEventResize={handleEventResize}
        onNewAppointment={() =>
          setModal({ open: true, mode: 'create', startsAt: nowDatetimeLocalValue() })
        }
      />

      {modal.open && modal.mode === 'create' && (
        <AppointmentModal
          mode="create"
          initialStartsAt={modal.startsAt}
          {...(modal.durationMin && { initialDurationMin: modal.durationMin })}
          onSubmit={handleModalSubmit}
          onClose={() => setModal({ open: false })}
        />
      )}
      {modal.open && modal.mode === 'view' && (
        <AppointmentDetailsModal
          appointment={modal.appointment}
          locale={locale}
          treatmentTypeName={nameByTreatmentType.get(modal.appointment.treatmentTypeId)}
          treatmentTypeColor={colorByTreatmentType.get(modal.appointment.treatmentTypeId)}
          onEdit={() => setModal({ open: true, mode: 'edit', appointment: modal.appointment })}
          onClose={() => setModal({ open: false })}
        />
      )}
      {modal.open && modal.mode === 'edit' && (
        <AppointmentModal
          mode="edit"
          appointment={modal.appointment}
          onSubmit={handleModalSubmit}
          onClose={() => setModal({ open: false })}
          onDelete={handleDelete}
        />
      )}
    </section>
  );
}
