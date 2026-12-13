import { APPOINTMENT_STATUSES, type AppointmentStatus } from '../appointment/status';

export type AppointmentStatusFilter = AppointmentStatus | 'ALL';

export interface AppointmentFilter {
  readonly status: AppointmentStatusFilter;
  /** 'YYYY-MM-DD' or '' */
  readonly from: string;
  /** 'YYYY-MM-DD' or '' */
  readonly to: string;
}

export const EMPTY_APPOINTMENT_FILTER: AppointmentFilter = { status: 'ALL', from: '', to: '' };

export function isAppointmentStatusFilter(value: string): value is AppointmentStatusFilter {
  return value === 'ALL' || APPOINTMENT_STATUSES.some((status) => status === value);
}

export function hasActiveFilter(filter: AppointmentFilter): boolean {
  return filter.status !== 'ALL' || Boolean(filter.from) || Boolean(filter.to);
}

/** Status match unless 'ALL'; day = startsAt.slice(0, 10); from / to inclusive string compare. */
export function filterAppointments<
  T extends { readonly startsAt: string; readonly status: AppointmentStatus },
>(appointments: readonly T[], filter: AppointmentFilter): T[] {
  return appointments.filter((a) => {
    if (filter.status !== 'ALL' && a.status !== filter.status) return false;
    const dateStr = a.startsAt.slice(0, 10);
    if (filter.from && dateStr < filter.from) return false;
    if (filter.to && dateStr > filter.to) return false;
    return true;
  });
}
