import { formatInTimeZone, fromZonedTime, toZonedTime } from 'date-fns-tz';

export function toUtc(localDate: Date, timezone: string): Date {
  return fromZonedTime(localDate, timezone);
}

export function toClinicTime(utcDate: Date, timezone: string): Date {
  return toZonedTime(utcDate, timezone);
}

export function formatInClinicTz(utcDate: Date, timezone: string, pattern: string): string {
  return formatInTimeZone(utcDate, timezone, pattern);
}
