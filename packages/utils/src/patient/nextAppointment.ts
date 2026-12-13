import type { AppointmentStatus } from '../appointment/status';

/** Earliest non-cancelled appointment starting at or after `now`; ties keep the first. */
export function nextAppointment<
  T extends { readonly startsAt: string; readonly status: AppointmentStatus },
>(appointments: readonly T[], now: Date): T | null {
  const nowMs = now.getTime();
  return appointments.reduce<T | null>((best, appt) => {
    if (appt.status === 'CANCELLED') return best;
    const startMs = new Date(appt.startsAt).getTime();
    if (startMs < nowMs) return best;
    if (best !== null && startMs >= new Date(best.startsAt).getTime()) return best;
    return appt;
  }, null);
}
