import { zonedToUtc, utcToZoned } from '../date/timezone';

/** Half-open UTC interval `[gte, lt)` for Prisma range queries. */
export interface UtcRange {
  gte: Date;
  lt: Date;
}

/**
 * Returns the UTC `[startOfDay, startOfNextDay)` bounds for a given YYYY-MM-DD
 * string interpreted in `timezone`. Handles DST gaps/overlaps correctly.
 */
export function dayRangeUtc(dateYmd: string, timezone: string): UtcRange {
  const [year, month, day] = dateYmd.split('-').map(Number) as [number, number, number];
  const startZoned = new Date(year, month - 1, day, 0, 0, 0, 0);
  const endZoned = new Date(year, month - 1, day + 1, 0, 0, 0, 0);
  return {
    gte: zonedToUtc(startZoned, timezone),
    lt: zonedToUtc(endZoned, timezone),
  };
}

/**
 * Returns the UTC `[startOfWeek, startOfNextWeek)` bounds for the week
 * containing `now`, where week starts on **Monday**, in `timezone`.
 */
export function weekRangeUtc(now: Date, timezone: string): UtcRange {
  const zoned = utcToZoned(now, timezone);
  const dayOfWeek = zoned.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const monday = new Date(
    zoned.getFullYear(),
    zoned.getMonth(),
    zoned.getDate() - daysFromMonday,
    0,
    0,
    0,
    0,
  );
  const nextMonday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 7,
    0,
    0,
    0,
    0,
  );
  return {
    gte: zonedToUtc(monday, timezone),
    lt: zonedToUtc(nextMonday, timezone),
  };
}

/**
 * Returns the UTC `[startOfMonth, startOfNextMonth)` bounds for the calendar
 * month containing `now`, in `timezone`.
 */
export function monthRangeUtc(now: Date, timezone: string): UtcRange {
  const zoned = utcToZoned(now, timezone);
  const startOfMonth = new Date(zoned.getFullYear(), zoned.getMonth(), 1, 0, 0, 0, 0);
  const startOfNextMonth = new Date(zoned.getFullYear(), zoned.getMonth() + 1, 1, 0, 0, 0, 0);
  return {
    gte: zonedToUtc(startOfMonth, timezone),
    lt: zonedToUtc(startOfNextMonth, timezone),
  };
}
