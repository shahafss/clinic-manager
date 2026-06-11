/**
 * Minimal event shape needed by this util — compatible with FC EventInput.
 * `start` accepts any value FC's DateInput union allows (Date, string, number,
 * number[]). The grouping logic only needs to resolve it to a Date — invalid
 * values are safely discarded by `toDate`.
 */
export interface CalendarEventLike {
  start?: Date | string | number | number[] | null;
  [key: string]: unknown;
}

export interface DayGroup<T extends CalendarEventLike = CalendarEventLike> {
  day: Date;
  events: T[];
}

/**
 * Groups a flat list of calendar events into per-day buckets within
 * [rangeStart, rangeEnd). Every calendar day in the range is included,
 * even if it has zero events, so the agenda can render "No appointments" rows.
 *
 * Events are sorted chronologically within each day. Days are returned in
 * chronological order.
 */
export function groupEventsByDay<T extends CalendarEventLike>(
  events: T[],
  rangeStart: Date,
  rangeEnd: Date,
): DayGroup<T>[] {
  const result: DayGroup<T>[] = [];

  const start = startOfDay(rangeStart);
  const end = startOfDay(rangeEnd);

  const cursor = new Date(start);
  while (cursor < end) {
    const dayStart = new Date(cursor);
    const dayEnd = new Date(cursor);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const dayEvents = events
      .filter((e) => {
        const evStart = toDate(e.start);
        if (!evStart) return false;
        return evStart >= dayStart && evStart < dayEnd;
      })
      .sort((a, b) => {
        const aStart = toDate(a.start);
        const bStart = toDate(b.start);
        if (!aStart || !bStart) return 0;
        return aStart.getTime() - bStart.getTime();
      });

    result.push({ day: dayStart, events: dayEvents });
    cursor.setDate(cursor.getDate() + 1);
  }

  return result;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toDate(value: Date | string | number | number[] | null | undefined): Date | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value;
  if (Array.isArray(value)) return null; // number[] is a timezone-tuple — not used here
  const d = new Date(value as string | number);
  return isNaN(d.getTime()) ? null : d;
}
