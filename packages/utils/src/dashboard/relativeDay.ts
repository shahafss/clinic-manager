import { isSameLocalDay } from '../date/display';

export type RelativeDayKind = 'today' | 'tomorrow' | 'other';

/** Where an instant falls relative to `now`, by local calendar days. */
export function relativeDayKind(iso: string, now: Date): RelativeDayKind {
  if (isSameLocalDay(iso, now)) return 'today';
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (isSameLocalDay(iso, tomorrow)) return 'tomorrow';
  return 'other';
}
