export function epochIso(): string {
  return new Date(0).toISOString();
}

export function daysFromNowIso(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export function compareByIsoDesc(a: string, b: string): number {
  return new Date(b).getTime() - new Date(a).getTime();
}

export function compareByIsoAsc(a: string, b: string): number {
  return new Date(a).getTime() - new Date(b).getTime();
}

/** Parses an ISO date string into a Date (for passing to Intl formatters). */
export function isoToDate(iso: string): Date {
  return new Date(iso);
}

/** Returns today's date as a YYYY-MM-DD string (local-to-UTC calendar day). */
export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Localized long-form date (e.g. "Thursday, 4 June 2026") for a given ISO instant. */
export function formatDateLong(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(new Date(iso));
}

/** Localized clock time (e.g. "10:00", or "10:00 AM" in English) for an ISO instant. */
export function formatTimeOfDay(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso),
  );
}

/** Localized start–end clock range (e.g. "10:00 – 11:00") for two ISO instants. */
export function formatTimeRange(startIso: string, endIso: string, locale: string): string {
  const formatter = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
  return `${formatter.format(new Date(startIso))} – ${formatter.format(new Date(endIso))}`;
}

/** Age in full years as of `now` (defaults to today) from a YYYY-MM-DD date-of-birth string. */
export function computeAge(dobIso: string, now = new Date()): number {
  const [y, m, d] = dobIso.split('-').map(Number) as [number, number, number];
  const dob = new Date(y, m - 1, d);
  let age = now.getFullYear() - dob.getFullYear();
  const monthDiff = now.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

const NUMERIC_DATE: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
};

/** Numeric day/month/year (e.g. "15/03/2025") of an ISO instant, in local time. */
export function formatDateNumeric(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, NUMERIC_DATE).format(new Date(iso));
}

/** Numeric day/month/year of a 'YYYY-MM-DD' calendar date, built as a local Date (no UTC shift). */
export function formatIsoDateNumeric(ymd: string, locale: string): string {
  const [y = 0, m = 1, d = 1] = ymd.split('-').map(Number);
  return new Intl.DateTimeFormat(locale, NUMERIC_DATE).format(new Date(y, m - 1, d));
}

/** Month and year (e.g. "מרץ 2025" / "March 2025") of an ISO instant. */
export function formatMonthYear(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(iso));
}

/** True when the ISO instant falls on the same local calendar day as `now`. */
export function isSameLocalDay(iso: string, now: Date): boolean {
  const d = new Date(iso);
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}
