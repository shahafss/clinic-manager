import type { AppointmentStatus } from '../appointment/status';

export type ChipTone = 'neutral' | 'confirmed' | 'done' | 'alert';

export interface ChipDescriptor {
  tone: ChipTone;
  /** i18n key relative to the 'dashboard' namespace, e.g. 'agenda.status.scheduled' */
  labelKey: string;
}

/**
 * Maps every `AppointmentStatus` value to a visual chip descriptor.
 * This function is **total** — it handles every member of the union including
 * CANCELLED and NO_SHOW (which the agenda endpoint excludes, but the function
 * must not be undefined for those values).
 */
export function appointmentStatusToChip(status: AppointmentStatus): ChipDescriptor {
  switch (status) {
    case 'SCHEDULED':
      return { tone: 'neutral', labelKey: 'agenda.status.scheduled' };
    case 'CONFIRMED':
      return { tone: 'confirmed', labelKey: 'agenda.status.confirmed' };
    case 'COMPLETED':
      return { tone: 'done', labelKey: 'agenda.status.completed' };
    case 'CANCELLED':
      return { tone: 'alert', labelKey: 'agenda.status.cancelled' };
    case 'NO_SHOW':
      return { tone: 'alert', labelKey: 'agenda.status.noShow' };
  }
}
