import { overlaps } from '../date/range';

import type { AppointmentStatus } from './status';

export interface AppointmentSlot {
  id: string;
  practitionerId: string;
  startsAt: Date;
  endsAt: Date;
  status?: AppointmentStatus;
}

/**
 * Returns true when two time ranges overlap.
 * A shared exact boundary (back-to-back appointments) is NOT an overlap.
 */
export function rangesOverlap(
  aStartsAt: Date,
  aEndsAt: Date,
  bStartsAt: Date,
  bEndsAt: Date,
): boolean {
  return overlaps(
    { startsAt: aStartsAt, endsAt: aEndsAt },
    { startsAt: bStartsAt, endsAt: bEndsAt },
  );
}

const NON_CONFLICTING_STATUSES = new Set<AppointmentStatus>(['CANCELLED', 'NO_SHOW']);

/**
 * Returns the appointments from `existing` that conflict with `candidate`.
 *
 * An appointment is excluded from the conflict set when:
 * - its `id` matches the candidate (reschedule self-check)
 * - its `status` is `CANCELLED` or `NO_SHOW`
 * - it belongs to a different practitioner
 * - its time range does not overlap the candidate's range
 */
export function findConflictingAppointments(
  candidate: Omit<AppointmentSlot, 'status'>,
  existing: AppointmentSlot[],
): AppointmentSlot[] {
  return existing.filter((appt) => {
    if (appt.id === candidate.id) return false;
    if (appt.practitionerId !== candidate.practitionerId) return false;
    if (appt.status !== undefined && NON_CONFLICTING_STATUSES.has(appt.status)) return false;
    return rangesOverlap(candidate.startsAt, candidate.endsAt, appt.startsAt, appt.endsAt);
  });
}
