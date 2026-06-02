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
