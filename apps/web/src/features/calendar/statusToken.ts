import type { schemas } from '@clinic/shared';

/**
 * Maps each appointment status to a CSS custom-property reference from the
 * Heartwood semantic token palette. Exhaustive over the `AppointmentStatus`
 * union — no cast, no `any`.
 *
 * User-confirmed palette (2026-06-11):
 *   SCHEDULED  → mist (cool, unconfirmed)
 *   CONFIRMED  → status-ok (sage green)
 *   COMPLETED  → clay (settled warm brown)
 *   CANCELLED  → ink-3 (muted, de-emphasised)
 *   NO_SHOW    → status-warn (gold, attention)
 */
export const STATUS_TOKEN: Record<schemas.AppointmentStatus, string> = {
  SCHEDULED: 'var(--mist)',
  CONFIRMED: 'var(--status-ok)',
  COMPLETED: 'var(--clay)',
  CANCELLED: 'var(--ink-3)',
  NO_SHOW: 'var(--status-warn)',
};
