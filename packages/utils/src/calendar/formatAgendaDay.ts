/** Returns the current local Date (today). */
export function todayDate(): Date {
  return new Date();
}

/** Returns true when two Dates fall on the same local calendar day. */
export function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Converts an EventInput start/end value to a Date.
 * Returns null for values that cannot be parsed as a valid date.
 */
export function eventInputValueToDate(
  value: Date | string | number | number[] | null | undefined,
): Date | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value;
  if (Array.isArray(value)) return null;
  const d = new Date(value as string | number);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Formats a Date for the agenda day heading, e.g. "Monday, Jun 9".
 * Uses Intl so it respects the locale and needs no external dep.
 */
export function formatAgendaDayHeading(day: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(day);
}

/**
 * Formats a single clock time in 24-hour form, e.g. "09:00".
 * The calendar redesign uses 24-hour time everywhere to match the prototype.
 */
export function formatClock(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Formats start and end Dates as a 24-hour clock range, e.g. "10:00 – 11:00".
 * Accepts Date objects (already resolved by the caller from EventInput).
 */
export function formatAgendaTimeRange(start: Date, end: Date, locale: string): string {
  return `${formatClock(start, locale)} – ${formatClock(end, locale)}`;
}

/** Long weekday name for a Date, e.g. "Thursday". */
export function formatCalendarWeekday(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date);
}

/** Short weekday name for a Date, e.g. "Mon" (column header, upcased in CSS). */
export function formatCalendarWeekdayShort(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date);
}

/** Narrow weekday for a Date, e.g. "M" in English or the Hebrew letter (phone month header). */
export function formatCalendarWeekdayNarrow(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(date);
}

/** Day-of-month number for a Date, e.g. "8" (column header). */
export function formatCalendarDayNumber(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric' }).format(date);
}

/** Short month + day for a Date, e.g. "Jun 11". */
export function formatCalendarMonthDay(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(date);
}

/** Full date for a Date, e.g. "Thursday, September 3" (accessible name of a Month day number). */
export function formatCalendarFullDate(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/** Long month + year for a Date, e.g. "June 2026" (toolbar subtitle fallback). */
export function formatCalendarMonthYear(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
}

/**
 * Day-view toolbar title: weekday + short month + day, e.g. "Thursday Jun 11".
 * Replaces FullCalendar's plain `view.title` ("June 11, 2026") so the weekday
 * is integrated into the toolbar instead of a redundant column header.
 */
export function formatCalendarDayTitle(date: Date, locale: string): string {
  return `${formatCalendarWeekday(date, locale)} ${formatCalendarMonthDay(date, locale)}`;
}
