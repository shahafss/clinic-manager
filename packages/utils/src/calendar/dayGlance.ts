import { eventInputValueToDate } from './formatAgendaDay';

import type { CalendarEventLike } from './groupEventsByDay';

/**
 * Counts the "real" visits for a day — every event whose status is not
 * CANCELLED. Cancelled appointments still appear in the list (faded), but the
 * prototype's "N visits" headline excludes them.
 */
export function countActiveVisits(events: CalendarEventLike[]): number {
  return events.filter((e) => {
    const ep = (e['extendedProps'] ?? {}) as Record<string, unknown>;
    return ep['status'] !== 'CANCELLED';
  }).length;
}

/**
 * Whole-minute duration between two event values (Date/ISO string).
 * Returns 0 when either endpoint cannot be resolved to a valid Date.
 */
export function durationMinutes(
  start: CalendarEventLike['start'],
  end: Date | string | number | number[] | null | undefined,
): number {
  const s = eventInputValueToDate(start);
  const e = eventInputValueToDate(end);
  if (!s || !e) return 0;
  return Math.round((e.getTime() - s.getTime()) / 60000);
}
