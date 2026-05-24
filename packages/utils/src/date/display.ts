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
