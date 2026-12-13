import { APPOINTMENT_STATUSES, type AppointmentStatus } from '../appointment/status';

import {
  EMPTY_APPOINTMENT_FILTER,
  filterAppointments,
  hasActiveFilter,
  isAppointmentStatusFilter,
  type AppointmentFilter,
} from './appointmentFilter';

const appt = (id: string, startsAt: string, status: AppointmentStatus = 'SCHEDULED') => ({
  id,
  startsAt,
  status,
});

const LIST = [
  appt('a', '2026-03-01T09:00:00.000Z', 'SCHEDULED'),
  appt('b', '2026-03-10T09:00:00.000Z', 'CONFIRMED'),
  appt('c', '2026-03-10T23:30:00.000Z', 'COMPLETED'),
  appt('d', '2026-03-20T09:00:00.000Z', 'CANCELLED'),
  appt('e', '2026-04-01T09:00:00.000Z', 'NO_SHOW'),
];

const ids = (rows: readonly { id: string }[]): string[] => rows.map((r) => r.id);
const withFilter = (patch: Partial<AppointmentFilter>): AppointmentFilter => ({
  ...EMPTY_APPOINTMENT_FILTER,
  ...patch,
});

describe('filterAppointments', () => {
  it('returns everything for the empty filter', () => {
    expect(ids(filterAppointments(LIST, EMPTY_APPOINTMENT_FILTER))).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
    ]);
  });

  it('treats ALL as no status restriction', () => {
    expect(filterAppointments(LIST, withFilter({ status: 'ALL' }))).toHaveLength(5);
  });

  it.each(APPOINTMENT_STATUSES)('keeps only %s when that status is chosen', (status) => {
    const result = filterAppointments(LIST, withFilter({ status }));
    expect(result).toHaveLength(1);
    expect(result[0]?.status).toBe(status);
  });

  it('filters with from only (inclusive)', () => {
    expect(ids(filterAppointments(LIST, withFilter({ from: '2026-03-10' })))).toEqual([
      'b',
      'c',
      'd',
      'e',
    ]);
  });

  it('filters with to only (inclusive, whole day)', () => {
    expect(ids(filterAppointments(LIST, withFilter({ to: '2026-03-10' })))).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('filters with both bounds, inclusive at each end', () => {
    expect(
      ids(filterAppointments(LIST, withFilter({ from: '2026-03-10', to: '2026-03-20' }))),
    ).toEqual(['b', 'c', 'd']);
  });

  it('returns a single day when from equals to', () => {
    expect(
      ids(filterAppointments(LIST, withFilter({ from: '2026-03-10', to: '2026-03-10' }))),
    ).toEqual(['b', 'c']);
  });

  it('returns nothing when from is after to', () => {
    expect(filterAppointments(LIST, withFilter({ from: '2026-04-01', to: '2026-03-01' }))).toEqual(
      [],
    );
  });

  it('combines status and dates', () => {
    expect(
      ids(filterAppointments(LIST, { status: 'COMPLETED', from: '2026-03-05', to: '2026-03-15' })),
    ).toEqual(['c']);
    expect(filterAppointments(LIST, { status: 'COMPLETED', from: '2026-03-15', to: '' })).toEqual(
      [],
    );
  });

  it('handles an empty list and does not mutate its input', () => {
    expect(filterAppointments([], withFilter({ status: 'CANCELLED' }))).toEqual([]);
    const copy = [...LIST];
    filterAppointments(LIST, withFilter({ status: 'CANCELLED' }));
    expect(LIST).toEqual(copy);
  });
});

describe('isAppointmentStatusFilter', () => {
  it('accepts ALL and every status', () => {
    expect(isAppointmentStatusFilter('ALL')).toBe(true);
    for (const status of APPOINTMENT_STATUSES) {
      expect(isAppointmentStatusFilter(status)).toBe(true);
    }
  });

  it('rejects anything else', () => {
    expect(isAppointmentStatusFilter('')).toBe(false);
    expect(isAppointmentStatusFilter('all')).toBe(false);
    expect(isAppointmentStatusFilter('PENDING')).toBe(false);
  });
});

describe('hasActiveFilter', () => {
  it('is false for the empty filter', () => {
    expect(hasActiveFilter(EMPTY_APPOINTMENT_FILTER)).toBe(false);
  });

  it('is true for a status, a from, or a to', () => {
    expect(hasActiveFilter(withFilter({ status: 'CANCELLED' }))).toBe(true);
    expect(hasActiveFilter(withFilter({ from: '2026-03-01' }))).toBe(true);
    expect(hasActiveFilter(withFilter({ to: '2026-03-01' }))).toBe(true);
  });
});
