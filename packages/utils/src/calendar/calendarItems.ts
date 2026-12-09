import { durationMinutes } from './dayGlance';

import type { AppointmentStatus } from '../appointment/status';
import type { schemas } from '@clinic/shared';

export type CalendarItem = {
  readonly id: string;
  readonly start: string;
  readonly end: string;
  readonly durationMin: number;
  /** '—' when the server did not join a patient name. */
  readonly patientName: string;
  /** '' when the treatment type is unknown. */
  readonly treatmentName: string;
  /** '' when the treatment type is unknown (neutral tint). */
  readonly colorHex: string;
  readonly status: AppointmentStatus;
  readonly isCancelled: boolean;
};

/** Maps fetched appointments to the display items used by the calendar views. */
export function toCalendarItems(
  appointments: readonly schemas.AppointmentResponse[],
  treatmentTypes: readonly schemas.TreatmentTypeResponse[],
): CalendarItem[] {
  const typeById = new Map(treatmentTypes.map((tt) => [tt.id, tt]));
  return appointments.map((appt) => {
    const type = typeById.get(appt.treatmentTypeId);
    const durationMin = durationMinutes(appt.startsAt, appt.endsAt);
    return {
      id: appt.id,
      start: appt.startsAt,
      end: appt.endsAt,
      durationMin,
      patientName: appt.patientName ?? '—',
      treatmentName: type?.name ?? '',
      colorHex: type?.colorHex ?? '',
      status: appt.status,
      isCancelled: appt.status === 'CANCELLED',
    };
  });
}
