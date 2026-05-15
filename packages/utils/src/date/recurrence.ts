import { rrulestr, type RRule } from 'rrule';

/**
 * Expand an RFC-5545 RRULE between two boundaries.
 *
 * Used by the materialization cron (M5) and by the API when creating a
 * recurring appointment to return the first N occurrences for the calendar.
 */
export function expandRRule(rule: string, between: { from: Date; to: Date }): Date[] {
  const parsed = rrulestr(rule) as RRule;
  return parsed.between(between.from, between.to, true);
}

export function nextOccurrence(rule: string, after: Date): Date | null {
  const parsed = rrulestr(rule) as RRule;
  return parsed.after(after, false);
}
