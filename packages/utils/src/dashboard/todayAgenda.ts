import { compareByIsoAsc } from '../date/display';

import type { schemas } from '@clinic/shared';

/**
 * Today's agenda rows: cancelled and no-show appointments are dropped, the rest are
 * sorted by start time ascending (stable). Its length is the heading's count.
 */
export function todayAgendaRows(items: readonly schemas.AgendaItem[]): schemas.AgendaItem[] {
  return items
    .filter((item) => item.status !== 'CANCELLED' && item.status !== 'NO_SHOW')
    .sort((a, b) => compareByIsoAsc(a.startsAt, b.startsAt));
}

/**
 * The id of the first row that starts strictly after `now`; null when none. An
 * appointment that has already started is never "next".
 */
export function nextAgendaItemId(rows: readonly schemas.AgendaItem[], now: Date): string | null {
  const next = rows.find((row) => new Date(row.startsAt).getTime() > now.getTime());
  return next?.id ?? null;
}
