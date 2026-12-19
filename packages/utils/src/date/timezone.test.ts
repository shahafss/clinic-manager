import {
  formatInClinicTz,
  getUtcOffsetMinutes,
  toClinicTime,
  todayIsoDateInTz,
  toUtc,
  utcToZoned,
  zonedToUtc,
} from './timezone';

// ─── Legacy API ───────────────────────────────────────────────────────────────

describe('toUtc / toClinicTime (legacy)', () => {
  it('round-trips a wall-clock time through Asia/Jerusalem', () => {
    const utc = toUtc(new Date('2026-03-15T09:30:00'), 'Asia/Jerusalem');
    const back = toClinicTime(utc, 'Asia/Jerusalem');
    expect(back.getHours()).toBe(9);
    expect(back.getMinutes()).toBe(30);
  });

  it('handles a DST forward boundary (IL DST starts late March)', () => {
    const utc = toUtc(new Date('2026-03-28T09:00:00'), 'Asia/Jerusalem');
    const back = toClinicTime(utc, 'Asia/Jerusalem');
    expect(back.getHours()).toBe(9);
    expect(back.getMinutes()).toBe(0);
  });
});

describe('formatInClinicTz (legacy)', () => {
  it('formats a UTC instant in clinic-local time', () => {
    // 2026-01-15T08:00:00Z = 10:00 in Asia/Jerusalem (UTC+2 in winter)
    expect(formatInClinicTz(new Date('2026-01-15T08:00:00Z'), 'Asia/Jerusalem', 'HH:mm')).toBe(
      '10:00',
    );
  });
});

// ─── New DST-aware API ────────────────────────────────────────────────────────

describe('utcToZoned', () => {
  it('converts a winter UTC instant to Asia/Jerusalem local time (UTC+2)', () => {
    const utc = new Date('2026-01-15T08:00:00Z');
    const zoned = utcToZoned(utc, 'Asia/Jerusalem');
    expect(zoned.getHours()).toBe(10);
    expect(zoned.getMinutes()).toBe(0);
  });

  it('converts a summer UTC instant to Asia/Jerusalem local time (UTC+3)', () => {
    // After spring-forward (late March), IL is UTC+3
    const utc = new Date('2026-07-01T08:00:00Z');
    const zoned = utcToZoned(utc, 'Asia/Jerusalem');
    expect(zoned.getHours()).toBe(11);
    expect(zoned.getMinutes()).toBe(0);
  });

  it('handles an instant immediately after IL spring-forward (28 Mar 2026 00:00 UTC → 03:00 local)', () => {
    // IL springs forward on 2026-03-27 at 02:00 local → clocks jump to 03:00
    // 28 Mar 2026 00:00 UTC is well into summer time → UTC+3
    const utc = new Date('2026-03-28T00:00:00Z');
    const zoned = utcToZoned(utc, 'Asia/Jerusalem');
    expect(zoned.getHours()).toBe(3);
  });

  it('handles an instant before IL spring-forward in winter time (UTC+2)', () => {
    // 26 Mar 2026 23:00 UTC — still winter time UTC+2
    const utc = new Date('2026-03-26T23:00:00Z');
    const zoned = utcToZoned(utc, 'Asia/Jerusalem');
    expect(zoned.getHours()).toBe(1);
    // 23:00 UTC + 2 = 01:00 next day local
  });

  it('handles the IL fall-back: a UTC instant before the transition is still summer time (UTC+3)', () => {
    // IL falls back 2026-10-25 at 02:00 IST summer = 2026-10-24T23:00 UTC.
    // An instant BEFORE that (22:00 UTC) is still UTC+3 → 01:00 local on Oct 25.
    const utcBeforeFallback = new Date('2026-10-24T22:00:00Z');
    const zoned = utcToZoned(utcBeforeFallback, 'Asia/Jerusalem');
    expect(zoned.getHours()).toBe(1); // 22 + 3 = 25 → 01:00 next day
  });
});

describe('zonedToUtc', () => {
  it('converts a winter Asia/Jerusalem wall-clock time to UTC', () => {
    const local = new Date(2026, 0, 15, 10, 0, 0); // 10:00 local on 2026-01-15
    const utc = zonedToUtc(local, 'Asia/Jerusalem');
    expect(utc.toISOString()).toBe('2026-01-15T08:00:00.000Z');
  });

  it('converts a summer Asia/Jerusalem wall-clock time to UTC', () => {
    const local = new Date(2026, 6, 1, 11, 0, 0); // 11:00 local on 2026-07-01
    const utc = zonedToUtc(local, 'Asia/Jerusalem');
    expect(utc.toISOString()).toBe('2026-07-01T08:00:00.000Z');
  });

  it('round-trips through utcToZoned → zonedToUtc without drift', () => {
    const original = new Date('2026-05-20T14:30:00Z');
    const zoned = utcToZoned(original, 'Asia/Jerusalem');
    const back = zonedToUtc(zoned, 'Asia/Jerusalem');
    expect(back.toISOString()).toBe(original.toISOString());
  });

  it('round-trips a timestamp that straddles the spring-forward gap', () => {
    // Pick a timestamp clearly in summer time after the gap
    const original = new Date('2026-03-28T12:00:00Z');
    const zoned = utcToZoned(original, 'Asia/Jerusalem');
    const back = zonedToUtc(zoned, 'Asia/Jerusalem');
    expect(back.toISOString()).toBe(original.toISOString());
  });
});

describe('getUtcOffsetMinutes', () => {
  it('returns 120 (UTC+2) for Asia/Jerusalem in winter', () => {
    const winterDate = new Date('2026-01-15T12:00:00Z');
    expect(getUtcOffsetMinutes(winterDate, 'Asia/Jerusalem')).toBe(120);
  });

  it('returns 180 (UTC+3) for Asia/Jerusalem in summer', () => {
    const summerDate = new Date('2026-07-01T12:00:00Z');
    expect(getUtcOffsetMinutes(summerDate, 'Asia/Jerusalem')).toBe(180);
  });

  it('returns different values before and after the spring-forward boundary', () => {
    const beforeDst = new Date('2026-03-26T23:59:00Z'); // still winter
    const afterDst = new Date('2026-03-28T00:00:00Z'); // summer
    expect(getUtcOffsetMinutes(beforeDst, 'Asia/Jerusalem')).toBe(120);
    expect(getUtcOffsetMinutes(afterDst, 'Asia/Jerusalem')).toBe(180);
  });

  it('returns different values before and after the fall-back boundary', () => {
    // IL is in summer time (UTC+3) during July; standard time (UTC+2) in December.
    const summer = new Date('2026-07-01T12:00:00Z');
    const winter = new Date('2026-12-01T12:00:00Z');
    expect(getUtcOffsetMinutes(summer, 'Asia/Jerusalem')).toBe(180);
    expect(getUtcOffsetMinutes(winter, 'Asia/Jerusalem')).toBe(120);
  });
});

describe('todayIsoDateInTz', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  const todayAt = (utcInstant: string, timezone: string): string => {
    jest.useFakeTimers({ now: new Date(utcInstant) });
    return todayIsoDateInTz(timezone);
  };

  it('winter (UTC+2): 23:59 Israel is still the same day, 00:00 and 00:30 are the next', () => {
    expect(todayAt('2026-12-01T21:59:00Z', 'Asia/Jerusalem')).toBe('2026-12-01');
    expect(todayAt('2026-12-01T22:00:00Z', 'Asia/Jerusalem')).toBe('2026-12-02');
    expect(todayAt('2026-12-01T22:30:00Z', 'Asia/Jerusalem')).toBe('2026-12-02');
  });

  it('summer (UTC+3): 00:30 and 02:59 Israel are the new day while UTC is still the old one', () => {
    expect(todayAt('2026-07-01T21:30:00Z', 'Asia/Jerusalem')).toBe('2026-07-02');
    expect(todayAt('2026-07-01T23:59:00Z', 'Asia/Jerusalem')).toBe('2026-07-02');
    expect(todayAt('2026-07-01T20:59:00Z', 'Asia/Jerusalem')).toBe('2026-07-01');
  });

  it('rolls over the year end: 31 December 23:30 → 1 January 00:30 Israel', () => {
    expect(todayAt('2026-12-31T21:30:00Z', 'Asia/Jerusalem')).toBe('2026-12-31');
    expect(todayAt('2026-12-31T22:30:00Z', 'Asia/Jerusalem')).toBe('2027-01-01');
  });
});
