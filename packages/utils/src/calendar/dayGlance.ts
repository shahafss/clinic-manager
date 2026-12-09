import { eventInputValueToDate } from './formatAgendaDay';

import type { CalendarEventLike } from './groupEventsByDay';

/**
 * Counts the "real" visits for a day: every item that is not cancelled.
 * Cancelled appointments still appear in the list (faded), but the
 * "N visits" headline excludes them.
 */
export function countActiveVisits(items: readonly { readonly isCancelled: boolean }[]): number {
  return items.filter((item) => !item.isCancelled).length;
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
