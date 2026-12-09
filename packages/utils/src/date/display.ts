export function isoToLocalDate(iso: string): string {
  return new Date(iso).toLocaleDateString();
}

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

/**
 * Formats a nullable YYYY-MM-DD date-of-birth with computed age.
 * Returns null when `dobIso` is null (field not recorded).
 * Example: "Mar 15, 1990 · Age 35"
 */
export function formatDobWithAge(dobIso: string | null): string | null {
  if (!dobIso) return null;
  const [y, m, d] = dobIso.split('-').map(Number) as [number, number, number];
  const dateStr = new Date(y, m - 1, d).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return `${dateStr} · Age ${computeAge(dobIso)}`;
}
