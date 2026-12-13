import { nextAppointment } from './nextAppointment';

import type { AppointmentStatus } from '../appointment/status';

const NOW = new Date('2026-06-10T12:00:00.000Z');

const appt = (id: string, startsAt: string, status: AppointmentStatus = 'SCHEDULED') => ({
  id,
  startsAt,
  status,
});

describe('nextAppointment', () => {
  it('returns null for an empty list', () => {
    expect(nextAppointment([], NOW)).toBeNull();
  });

  it('returns the earliest future appointment', () => {
    const list = [appt('a', '2026-06-20T09:00:00.000Z'), appt('b', '2026-06-12T09:00:00.000Z')];
    expect(nextAppointment(list, NOW)?.id).toBe('b');
  });

  it('is independent of input order (unsorted input)', () => {
    const list = [
      appt('c', '2026-07-01T09:00:00.000Z'),
      appt('a', '2026-06-11T09:00:00.000Z'),
      appt('b', '2026-06-15T09:00:00.000Z'),
    ];
    expect(nextAppointment(list, NOW)?.id).toBe('a');
    expect(nextAppointment([...list].reverse(), NOW)?.id).toBe('a');
  });

  it('returns null when every appointment is in the past', () => {
    const list = [appt('a', '2026-06-01T09:00:00.000Z'), appt('b', '2026-06-10T11:59:59.000Z')];
    expect(nextAppointment(list, NOW)).toBeNull();
  });

  it('ignores past appointments when a future one exists', () => {
    const list = [appt('past', '2026-06-01T09:00:00.000Z'), appt('f', '2026-06-30T09:00:00.000Z')];
    expect(nextAppointment(list, NOW)?.id).toBe('f');
  });

  it('returns null when every future appointment is cancelled', () => {
    const list = [appt('a', '2026-06-20T09:00:00.000Z', 'CANCELLED')];
    expect(nextAppointment(list, NOW)).toBeNull();
  });

  it('skips a cancelled earlier appointment in favour of a later active one', () => {
    const list = [
      appt('x', '2026-06-11T09:00:00.000Z', 'CANCELLED'),
      appt('y', '2026-06-25T09:00:00.000Z'),
    ];
    expect(nextAppointment(list, NOW)?.id).toBe('y');
  });

  it('counts an appointment starting exactly now', () => {
    const list = [appt('now', NOW.toISOString()), appt('later', '2026-06-11T09:00:00.000Z')];
    expect(nextAppointment(list, NOW)?.id).toBe('now');
  });

  it('counts a later appointment today', () => {
    const list = [appt('today', '2026-06-10T18:00:00.000Z')];
    expect(nextAppointment(list, NOW)?.id).toBe('today');
  });

  it('keeps the first of two appointments starting at the same instant', () => {
    const list = [
      appt('first', '2026-06-20T09:00:00.000Z'),
      appt('second', '2026-06-20T09:00:00.000Z'),
    ];
    expect(nextAppointment(list, NOW)?.id).toBe('first');
  });

  it.each<AppointmentStatus>(['SCHEDULED', 'CONFIRMED', 'COMPLETED', 'NO_SHOW'])(
    'treats %s as eligible',
    (status) => {
      expect(nextAppointment([appt('a', '2026-06-20T09:00:00.000Z', status)], NOW)?.id).toBe('a');
    },
  );

  it('returns the same object reference it was given', () => {
    const target = appt('a', '2026-06-20T09:00:00.000Z');
    expect(nextAppointment([target], NOW)).toBe(target);
  });
});
