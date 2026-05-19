export interface TimeRange {
  startsAt: Date;
  endsAt: Date;
}

export function overlaps(a: TimeRange, b: TimeRange): boolean {
  return a.startsAt < b.endsAt && b.startsAt < a.endsAt;
}

export function durationMinutes(range: TimeRange): number {
  return Math.round((range.endsAt.getTime() - range.startsAt.getTime()) / 60_000);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function rangeFromStartAndDuration(startsAt: Date, durationMin: number): TimeRange {
  return { startsAt, endsAt: addMinutes(startsAt, durationMin) };
}

/** Whole minutes between two ISO-8601 instants (`endIso − startIso`). */
export function minutesBetween(startIso: string, endIso: string): number {
  return durationMinutes({ startsAt: new Date(startIso), endsAt: new Date(endIso) });
}
