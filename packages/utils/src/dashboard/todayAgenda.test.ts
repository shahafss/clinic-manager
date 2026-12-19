import { nextAgendaItemId, todayAgendaRows } from './todayAgenda';

import type { schemas } from '@clinic/shared';

type Status = schemas.AgendaItem['status'];

/** Local-time instant, so the tests do not depend on the machine's time zone. */
const at = (hour: number, minute = 0): string => new Date(2026, 5, 15, hour, minute).toISOString();

function row(id: string, startsAt: string, status: Status = 'SCHEDULED'): schemas.AgendaItem {
  return {
    id,
    startsAt,
    endsAt: startsAt,
    status,
    patient: { id: `p-${id}`, firstName: 'A', lastName: 'B' },
    treatmentType: { name: 'T', color: '#A8C0FF' },
  };
}

describe('todayAgendaRows', () => {
  it('drops cancelled and no-show appointments and keeps the others', () => {
    const rows = todayAgendaRows([
      row('a', at(9), 'SCHEDULED'),
      row('b', at(10), 'CANCELLED'),
      row('c', at(11), 'NO_SHOW'),
      row('d', at(12), 'COMPLETED'),
    ]);
    expect(rows.map((r) => r.id)).toEqual(['a', 'd']);
  });

  it('sorts by start time ascending', () => {
    const rows = todayAgendaRows([row('late', at(15)), row('early', at(8)), row('mid', at(11))]);
    expect(rows.map((r) => r.id)).toEqual(['early', 'mid', 'late']);
  });

  it('keeps the input order for equal start times (stable)', () => {
    const rows = todayAgendaRows([
      row('x', at(10)),
      row('y', at(9)),
      row('z', at(10)),
      row('w', at(10)),
    ]);
    expect(rows.map((r) => r.id)).toEqual(['y', 'x', 'z', 'w']);
  });

  it('returns an empty list for empty input and when everything is dropped', () => {
    expect(todayAgendaRows([])).toEqual([]);
    expect(todayAgendaRows([row('a', at(9), 'CANCELLED'), row('b', at(9), 'NO_SHOW')])).toEqual([]);
  });

  it('its length is the count of shown rows', () => {
    const rows = todayAgendaRows([
      row('a', at(9)),
      row('b', at(10), 'CANCELLED'),
      row('c', at(11)),
    ]);
    expect(rows).toHaveLength(2);
  });

  it('does not modify the input array', () => {
    const input = [row('b', at(11)), row('a', at(9))];
    todayAgendaRows(input);
    expect(input.map((r) => r.id)).toEqual(['b', 'a']);
  });
});

describe('nextAgendaItemId', () => {
  const now = new Date(2026, 5, 15, 10, 0);

  it('returns the first row that starts after now', () => {
    const rows = [row('a', at(9)), row('b', at(11)), row('c', at(14))];
    expect(nextAgendaItemId(rows, now)).toBe('b');
  });

  it('never picks a row that has already started', () => {
    const rows = [row('a', at(9, 59)), row('b', at(10, 1))];
    expect(nextAgendaItemId(rows, now)).toBe('b');
  });

  it('a row starting exactly now has started, so it is not next', () => {
    const rows = [row('a', at(10, 0)), row('b', at(10, 30))];
    expect(nextAgendaItemId(rows, now)).toBe('b');
  });

  it('returns null when every row has started', () => {
    const rows = [row('a', at(8)), row('b', at(9)), row('c', at(10, 0))];
    expect(nextAgendaItemId(rows, now)).toBeNull();
  });

  it('returns null for an empty list', () => {
    expect(nextAgendaItemId([], now)).toBeNull();
  });
});
