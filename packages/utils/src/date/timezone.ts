import { formatInTimeZone, fromZonedTime, getTimezoneOffset, toZonedTime } from 'date-fns-tz';

/** Converts a wall-clock `Date` in `timezone` to a UTC `Date`. */
export function toUtc(localDate: Date, timezone: string): Date {
  return fromZonedTime(localDate, timezone);
}

/** Converts a UTC `Date` to a wall-clock `Date` in `timezone`. */
export function toClinicTime(utcDate: Date, timezone: string): Date {
  return toZonedTime(utcDate, timezone);
}

/** Formats a UTC `Date` instant as a string using `pattern` in `timezone`. */
export function formatInClinicTz(utcDate: Date, timezone: string, pattern: string): string {
  return formatInTimeZone(utcDate, timezone, pattern);
}

/** Today's date as YYYY-MM-DD on the calendar of `timezone`. */
export function todayIsoDateInTz(timezone: string): string {
  return formatInTimeZone(new Date(), timezone, 'yyyy-MM-dd');
}

/**
 * Converts a UTC `Date` to the wall-clock `Date` in `timezone`, correctly
 * handling DST gaps (spring-forward) and overlaps (fall-back) for the locale.
 *
 * The returned `Date` object's local getters (.getHours, .getMinutes, etc.)
 * reflect the zoned wall-clock time, not the system-local time.
 */
export function utcToZoned(utcDate: Date, timezone: string): Date {
  return toZonedTime(utcDate, timezone);
}

/**
 * Converts a wall-clock `Date` in `timezone` to UTC, correctly resolving DST
 * ambiguities. During a fall-back overlap the earlier (summer) UTC equivalent
 * is chosen — consistent with the `date-fns-tz` convention.
 */
export function zonedToUtc(zonedDate: Date, timezone: string): Date {
  return fromZonedTime(zonedDate, timezone);
}

/**
 * Returns the UTC offset in minutes for `timezone` at the given `utcInstant`.
 * Positive values mean the timezone is ahead of UTC (e.g. UTC+2 → 120).
 *
 * The raw `getTimezoneOffset` from `date-fns-tz` returns a negative value for
 * timezones ahead of UTC (matching the `Date.prototype.getTimezoneOffset`
 * sign convention). We negate it so callers receive the intuitive UTC+ number.
 */
export function getUtcOffsetMinutes(utcInstant: Date, timezone: string): number {
  // date-fns-tz getTimezoneOffset returns (local - UTC) in ms, positive east of UTC.
  return getTimezoneOffset(timezone, utcInstant) / 60_000;
}
