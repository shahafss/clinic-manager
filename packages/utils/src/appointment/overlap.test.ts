import { findConflictingAppointments, rangesOverlap } from './overlap';

const d = (hour: number, min = 0): Date => {
  const dt = new Date('2026-07-01T00:00:00.000Z');
  dt.setUTCHours(hour, min, 0, 0);
  return dt;
};

describe('rangesOverlap', () => {
  it('returns true for identical ranges', () => {
    expect(rangesOverlap(d(9), d(10), d(9), d(10))).toBe(true);
  });

  it('returns true for partial overlap at the start edge', () => {
    expect(rangesOverlap(d(9), d(10), d(8, 30), d(9, 30))).toBe(true);
  });

  it('returns true for partial overlap at the end edge', () => {
    expect(rangesOverlap(d(9), d(10), d(9, 30), d(10, 30))).toBe(true);
  });

  it('returns true when one range fully contains the other', () => {
    expect(rangesOverlap(d(9), d(10), d(9, 15), d(9, 45))).toBe(true);
  });

  it('returns false for back-to-back ranges sharing an exact boundary', () => {
    // a ends at exactly the same moment b starts — NOT an overlap
    expect(rangesOverlap(d(9), d(10), d(10), d(11))).toBe(false);
  });

  it('returns false when the reverse boundary is shared (b before a)', () => {
    expect(rangesOverlap(d(10), d(11), d(9), d(10))).toBe(false);
  });

  it('returns false for completely non-overlapping ranges', () => {
    expect(rangesOverlap(d(9), d(10), d(11), d(12))).toBe(false);
  });
});

describe('findConflictingAppointments', () => {
  const practitionerId = 'prac-001';
  const otherPractitionerId = 'prac-002';

  type Status = 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

  const appt = (
    id: string,
    startHour: number,
    endHour: number,
    status: Status = 'SCHEDULED',
    pracId = practitionerId,
  ) => ({ id, practitionerId: pracId, startsAt: d(startHour), endsAt: d(endHour), status });

  it('returns an empty array when there are no existing appointments', () => {
    const candidate = { id: 'new', practitionerId, startsAt: d(9), endsAt: d(10) };
    expect(findConflictingAppointments(candidate, [])).toEqual([]);
  });

  it('finds a conflicting appointment with the same practitioner', () => {
    const existing = [appt('a1', 9, 10)];
    const candidate = { id: 'new', practitionerId, startsAt: d(9, 30), endsAt: d(10, 30) };
    expect(findConflictingAppointments(candidate, existing)).toHaveLength(1);
  });

  it('does not flag appointments from a different practitioner', () => {
    const existing = [appt('a1', 9, 10, 'SCHEDULED', otherPractitionerId)];
    const candidate = { id: 'new', practitionerId, startsAt: d(9), endsAt: d(10) };
    expect(findConflictingAppointments(candidate, existing)).toHaveLength(0);
  });

  it('excludes CANCELLED appointments from the conflict set', () => {
    const existing = [appt('a1', 9, 10, 'CANCELLED')];
    const candidate = { id: 'new', practitionerId, startsAt: d(9), endsAt: d(10) };
    expect(findConflictingAppointments(candidate, existing)).toHaveLength(0);
  });

  it('excludes NO_SHOW appointments from the conflict set', () => {
    const existing = [appt('a1', 9, 10, 'NO_SHOW')];
    const candidate = { id: 'new', practitionerId, startsAt: d(9), endsAt: d(10) };
    expect(findConflictingAppointments(candidate, existing)).toHaveLength(0);
  });

  it('excludes the candidate itself by id so a reschedule does not self-conflict', () => {
    const existing = [appt('self-id', 9, 10)];
    const candidate = { id: 'self-id', practitionerId, startsAt: d(9, 30), endsAt: d(10, 30) };
    expect(findConflictingAppointments(candidate, existing)).toHaveLength(0);
  });

  it('allows back-to-back appointments with a shared exact boundary', () => {
    const existing = [appt('a1', 9, 10)];
    const candidate = { id: 'new', practitionerId, startsAt: d(10), endsAt: d(11) };
    expect(findConflictingAppointments(candidate, existing)).toHaveLength(0);
  });

  it('includes CONFIRMED and COMPLETED appointments in the conflict set', () => {
    const existing = [appt('a1', 9, 10, 'CONFIRMED'), appt('a2', 9, 10, 'COMPLETED')];
    const candidate = { id: 'new', practitionerId, startsAt: d(9), endsAt: d(10) };
    expect(findConflictingAppointments(candidate, existing)).toHaveLength(2);
  });
});
