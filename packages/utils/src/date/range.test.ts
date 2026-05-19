import {
  addMinutes,
  durationMinutes,
  minutesBetween,
  overlaps,
  rangeFromStartAndDuration,
} from './range';

describe('addMinutes', () => {
  it('adds positive minutes', () => {
    expect(addMinutes(new Date('2026-01-01T10:00:00Z'), 30)).toEqual(
      new Date('2026-01-01T10:30:00Z'),
    );
  });
  it('subtracts with a negative offset', () => {
    expect(addMinutes(new Date('2026-01-01T10:00:00Z'), -15)).toEqual(
      new Date('2026-01-01T09:45:00Z'),
    );
  });
});

describe('durationMinutes', () => {
  it('returns whole minutes for an exact-minute range', () => {
    expect(
      durationMinutes({
        startsAt: new Date('2026-01-01T10:00:00Z'),
        endsAt: new Date('2026-01-01T10:45:00Z'),
      }),
    ).toBe(45);
  });
});

describe('overlaps', () => {
  const base = {
    startsAt: new Date('2026-01-01T10:00:00Z'),
    endsAt: new Date('2026-01-01T11:00:00Z'),
  };

  it('returns true for partial overlap', () => {
    expect(
      overlaps(base, {
        startsAt: new Date('2026-01-01T10:30:00Z'),
        endsAt: new Date('2026-01-01T11:30:00Z'),
      }),
    ).toBe(true);
  });

  it('returns false for touching ranges (no shared minute)', () => {
    expect(
      overlaps(base, {
        startsAt: new Date('2026-01-01T11:00:00Z'),
        endsAt: new Date('2026-01-01T12:00:00Z'),
      }),
    ).toBe(false);
  });

  it('returns false for fully disjoint ranges', () => {
    expect(
      overlaps(base, {
        startsAt: new Date('2026-01-01T12:00:00Z'),
        endsAt: new Date('2026-01-01T13:00:00Z'),
      }),
    ).toBe(false);
  });

  it('returns true when one range fully contains the other', () => {
    expect(
      overlaps(base, {
        startsAt: new Date('2026-01-01T10:15:00Z'),
        endsAt: new Date('2026-01-01T10:45:00Z'),
      }),
    ).toBe(true);
  });
});

describe('rangeFromStartAndDuration', () => {
  it('builds an endsAt from start + duration', () => {
    const result = rangeFromStartAndDuration(new Date('2026-01-01T10:00:00Z'), 60);
    expect(result.endsAt).toEqual(new Date('2026-01-01T11:00:00Z'));
  });
});

describe('minutesBetween', () => {
  it('returns whole minutes between two ISO instants', () => {
    expect(minutesBetween('2026-01-01T10:00:00Z', '2026-01-01T11:30:00Z')).toBe(90);
  });

  it('is negative when the end precedes the start', () => {
    expect(minutesBetween('2026-01-01T10:00:00Z', '2026-01-01T09:45:00Z')).toBe(-15);
  });
});
