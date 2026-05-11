/**
 * Appointment status state machine (PRD §3.2 + plan §M5).
 *
 *   SCHEDULED ──► CONFIRMED ──► COMPLETED
 *       │            │
 *       └────► CANCELLED
 *       └────► NO_SHOW   (terminal)
 *
 * Pure reducer — same input always returns the same output.
 * The Nest service consults this before persisting any status change.
 */
export const APPOINTMENT_STATUSES = [
  'SCHEDULED',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

const ALLOWED_TRANSITIONS: Readonly<Record<AppointmentStatus, ReadonlyArray<AppointmentStatus>>> = {
  SCHEDULED: ['CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'],
  CONFIRMED: ['COMPLETED', 'CANCELLED', 'NO_SHOW'],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
};

export function canTransition(from: AppointmentStatus, to: AppointmentStatus): boolean {
  if (from === to) return false;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export type TransitionResult =
  | { ok: true; status: AppointmentStatus }
  | { ok: false; reason: 'ILLEGAL_TRANSITION'; from: AppointmentStatus; to: AppointmentStatus };

export function transitionStatus(from: AppointmentStatus, to: AppointmentStatus): TransitionResult {
  if (!canTransition(from, to)) {
    return { ok: false, reason: 'ILLEGAL_TRANSITION', from, to };
  }
  return { ok: true, status: to };
}
