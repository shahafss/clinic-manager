import { dayRangeUtc, weekRangeUtc, monthRangeUtc } from './dateRanges';

const TZ = 'Asia/Jerusalem';

// Helper: parse an ISO string into a Date
const d = (iso: string) => new Date(iso);

describe('dayRangeUtc', () => {
  it('returns start-of-day and start-of-next-day in UTC for a plain date', () => {
    // Asia/Jerusalem is UTC+2 (summer) or UTC+3 (IDT). Use a known summer date.
    // 2026-06-05 in Asia/Jerusalem (IDT = UTC+3)
    // start of day local = 2026-06-05T00:00 IDT = 2026-06-04T21:00 UTC
    const range = dayRangeUtc('2026-06-05', TZ);
    expect(range.gte).toEqual(d('2026-06-04T21:00:00.000Z'));
    expect(range.lt).toEqual(d('2026-06-05T21:00:00.000Z'));
  });

  it('boundary instant belongs to the next range (half-open)', () => {
    const range = dayRangeUtc('2026-06-05', TZ);
    // The lt instant (2026-06-05T21:00Z) is NOT in the range
    expect(range.lt.getTime()).toBeGreaterThan(range.gte.getTime());
    // A late-evening local time on 2026-06-05 is within the range
    const eveningUtc = d('2026-06-05T20:59:59.999Z');
    expect(eveningUtc >= range.gte && eveningUtc < range.lt).toBe(true);
    // The boundary itself (midnight next day local) is NOT in range
    const boundary = range.lt;
    expect(boundary >= range.gte && boundary < range.lt).toBe(false);
  });

  it('works for a standard winter date (UTC+2)', () => {
    // 2026-01-15 in Asia/Jerusalem (IST = UTC+2)
    const range = dayRangeUtc('2026-01-15', TZ);
    expect(range.gte).toEqual(d('2026-01-14T22:00:00.000Z'));
    expect(range.lt).toEqual(d('2026-01-15T22:00:00.000Z'));
  });
});

describe('weekRangeUtc', () => {
  it('Monday of the week is the start boundary', () => {
    // 2026-06-03 is a Wednesday (IDT = UTC+3 in summer)
    const now = d('2026-06-03T10:00:00.000Z'); // Wed 13:00 local
    const range = weekRangeUtc(now, TZ);
    // Monday 2026-06-01 00:00 IDT = 2026-05-31T21:00Z
    expect(range.gte).toEqual(d('2026-05-31T21:00:00.000Z'));
    // Next Monday 2026-06-08 00:00 IDT = 2026-06-07T21:00Z
    expect(range.lt).toEqual(d('2026-06-07T21:00:00.000Z'));
  });

  it('Sunday is treated as the last day of the week (Mon-start)', () => {
    // 2026-06-07 is a Sunday (IDT)
    const now = d('2026-06-07T10:00:00.000Z');
    const range = weekRangeUtc(now, TZ);
    // Week still starts Monday 2026-06-01
    expect(range.gte).toEqual(d('2026-05-31T21:00:00.000Z'));
    expect(range.lt).toEqual(d('2026-06-07T21:00:00.000Z'));
  });

  it('Monday of the week is the start and is inside the range', () => {
    // 2026-06-01 is Monday
    const now = d('2026-06-01T06:00:00.000Z'); // 09:00 local IDT
    const range = weekRangeUtc(now, TZ);
    expect(range.gte).toEqual(d('2026-05-31T21:00:00.000Z'));
    expect(range.lt).toEqual(d('2026-06-07T21:00:00.000Z'));
  });

  it('DST spring-forward: Israel clocks forward last Friday of March', () => {
    // 2026-03-27 is the day clocks spring forward in Israel (UTC+2 → UTC+3)
    // Monday of that week is 2026-03-23 (IST = UTC+2)
    const now = d('2026-03-27T12:00:00.000Z'); // Friday afternoon local
    const range = weekRangeUtc(now, TZ);
    // Mon 2026-03-23 00:00 IST (UTC+2) = 2026-03-22T22:00Z
    expect(range.gte).toEqual(d('2026-03-22T22:00:00.000Z'));
    // Mon 2026-03-30 00:00 IDT (UTC+3) = 2026-03-29T21:00Z
    expect(range.lt).toEqual(d('2026-03-29T21:00:00.000Z'));
  });
});

describe('monthRangeUtc', () => {
  it('covers the full calendar month in the timezone', () => {
    // June 2026 in Asia/Jerusalem (IDT = UTC+3)
    const now = d('2026-06-15T10:00:00.000Z');
    const range = monthRangeUtc(now, TZ);
    // 2026-06-01 00:00 IDT = 2026-05-31T21:00Z
    expect(range.gte).toEqual(d('2026-05-31T21:00:00.000Z'));
    // 2026-07-01 00:00 IDT = 2026-06-30T21:00Z
    expect(range.lt).toEqual(d('2026-06-30T21:00:00.000Z'));
  });

  it('handles a 28-day February (non-leap)', () => {
    // February 2026 (not leap, 28 days)
    const now = d('2026-02-10T10:00:00.000Z');
    const range = monthRangeUtc(now, TZ);
    // 2026-02-01 00:00 IST (UTC+2) = 2026-01-31T22:00Z
    expect(range.gte).toEqual(d('2026-01-31T22:00:00.000Z'));
    // 2026-03-01 00:00 IST (UTC+2) = 2026-02-28T22:00Z
    expect(range.lt).toEqual(d('2026-02-28T22:00:00.000Z'));
  });

  it('handles a 29-day February (leap year)', () => {
    // February 2028 (leap)
    const now = d('2028-02-10T10:00:00.000Z');
    const range = monthRangeUtc(now, TZ);
    expect(range.gte).toEqual(d('2028-01-31T22:00:00.000Z'));
    expect(range.lt).toEqual(d('2028-02-29T22:00:00.000Z'));
  });

  it('handles December → January rollover', () => {
    const now = d('2026-12-15T10:00:00.000Z');
    const range = monthRangeUtc(now, TZ);
    // 2026-12-01 00:00 IST (UTC+2) = 2026-11-30T22:00Z
    expect(range.gte).toEqual(d('2026-11-30T22:00:00.000Z'));
    // 2027-01-01 00:00 IST (UTC+2) = 2026-12-31T22:00Z
    expect(range.lt).toEqual(d('2026-12-31T22:00:00.000Z'));
  });

  it('range is strictly positive duration', () => {
    const now = d('2026-06-15T10:00:00.000Z');
    const range = monthRangeUtc(now, TZ);
    expect(range.lt.getTime()).toBeGreaterThan(range.gte.getTime());
  });
});
