import { getBirthdayWindowDates, getNextBirthday, getTurningAge } from './birthdayWindow';

const TZ = 'Asia/Jerusalem';
const TZ_NY = 'America/New_York';

describe('getBirthdayWindowDates', () => {
  it('days=1 returns only today', () => {
    const now = new Date('2026-06-14T09:00:00Z');
    const pairs = getBirthdayWindowDates(now, 1, TZ);
    expect(pairs).toHaveLength(1);
    expect(pairs[0]).toEqual({ month: 6, day: 14 });
  });

  it('days=7 returns 7 unique pairs starting from today', () => {
    const now = new Date('2026-06-14T09:00:00Z');
    const pairs = getBirthdayWindowDates(now, 7, TZ);
    expect(pairs).toHaveLength(7);
    expect(pairs[0]).toEqual({ month: 6, day: 14 });
    expect(pairs[6]).toEqual({ month: 6, day: 20 });
  });

  it('handles year wrap: Dec 29 + 7 days includes Jan dates', () => {
    const now = new Date('2026-12-29T09:00:00Z');
    const pairs = getBirthdayWindowDates(now, 7, TZ);
    const months = pairs.map((p) => p.month);
    expect(months).toContain(12);
    expect(months).toContain(1);
  });

  it('Feb 29 in a non-leap year normalizes to Feb 28', () => {
    // 2026 is not a leap year; Feb 28 + 1 day should give Feb 28 (normalized from Feb 29)
    const now = new Date('2026-02-28T09:00:00Z');
    const pairs = getBirthdayWindowDates(now, 3, TZ);
    // Feb 28 appears; Feb 29 normalizes to Feb 28 (deduplicated); Mar 1 appears
    const feb = pairs.filter((p) => p.month === 2);
    expect(feb).toHaveLength(1); // deduplication of Feb 28 and normalized Feb 29
    expect(feb[0]).toEqual({ month: 2, day: 28 });
  });

  it('Feb 29 in a leap year is NOT normalized', () => {
    // 2028 is a leap year
    const now = new Date('2028-02-28T09:00:00Z');
    const pairs = getBirthdayWindowDates(now, 3, TZ);
    const hasFeb29 = pairs.some((p) => p.month === 2 && p.day === 29);
    expect(hasFeb29).toBe(true);
  });

  it('days=31 returns at most 31 unique pairs', () => {
    const now = new Date('2026-06-01T09:00:00Z');
    const pairs = getBirthdayWindowDates(now, 31, TZ);
    expect(pairs.length).toBeLessThanOrEqual(31);
  });

  it('clinic timezone Asia/Jerusalem: today is in IL time, not UTC', () => {
    // UTC midnight on Jun 14 is still Jun 13 evening in IL (UTC+3).
    // So at 2026-06-14T00:30:00Z it is Jun 14 in IL (UTC+3).
    const now = new Date('2026-06-13T22:30:00Z'); // 01:30 IL time = Jun 14
    const pairs = getBirthdayWindowDates(now, 1, TZ);
    expect(pairs[0]).toEqual({ month: 6, day: 14 });
  });
});

describe('getNextBirthday', () => {
  it('birthday is today → returns today', () => {
    const now = new Date('2026-06-14T09:00:00Z');
    const dob = new Date('1990-06-14T00:00:00Z');
    const next = getNextBirthday(dob, now, TZ);
    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth() + 1).toBe(6);
    expect(next.getDate()).toBe(14);
  });

  it('birthday is in the future this year → returns this year', () => {
    const now = new Date('2026-06-01T09:00:00Z');
    const dob = new Date('1990-06-15T00:00:00Z');
    const next = getNextBirthday(dob, now, TZ);
    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth() + 1).toBe(6);
    expect(next.getDate()).toBe(15);
  });

  it('birthday has passed this year → returns next year', () => {
    const now = new Date('2026-06-14T09:00:00Z');
    const dob = new Date('1990-06-01T00:00:00Z');
    const next = getNextBirthday(dob, now, TZ);
    expect(next.getFullYear()).toBe(2027);
    expect(next.getMonth() + 1).toBe(6);
    expect(next.getDate()).toBe(1);
  });

  it('Feb 29 dob in non-leap year → Feb 28', () => {
    const now = new Date('2026-02-27T09:00:00Z'); // 2026 is not leap
    const dob = new Date('1988-02-29T00:00:00Z'); // 1988 was leap
    const next = getNextBirthday(dob, now, TZ);
    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth() + 1).toBe(2);
    expect(next.getDate()).toBe(28);
  });

  it('Feb 29 dob in leap year → Feb 29', () => {
    const now = new Date('2028-02-28T09:00:00Z'); // 2028 is leap
    const dob = new Date('1988-02-29T00:00:00Z');
    const next = getNextBirthday(dob, now, TZ);
    expect(next.getFullYear()).toBe(2028);
    expect(next.getMonth() + 1).toBe(2);
    expect(next.getDate()).toBe(29);
  });

  it('year-wrap: birthday is in Jan, now is Dec', () => {
    const now = new Date('2026-12-20T09:00:00Z');
    const dob = new Date('1985-01-05T00:00:00Z');
    const next = getNextBirthday(dob, now, TZ);
    expect(next.getFullYear()).toBe(2027);
    expect(next.getMonth() + 1).toBe(1);
    expect(next.getDate()).toBe(5);
  });

  it('birthday tomorrow → returns this year + 1 day', () => {
    const now = new Date('2026-06-13T09:00:00Z');
    const dob = new Date('1985-06-14T00:00:00Z');
    const next = getNextBirthday(dob, now, TZ);
    expect(next.getFullYear()).toBe(2026);
    expect(next.getDate()).toBe(14);
  });
});

describe('getTurningAge', () => {
  it('simple case: born 1990, reference year 2026 → 36', () => {
    const dob = new Date('1990-06-14T00:00:00Z');
    expect(getTurningAge(dob, 2026)).toBe(36);
  });

  it('born in reference year → 0', () => {
    const dob = new Date('2026-01-01T00:00:00Z');
    expect(getTurningAge(dob, 2026)).toBe(0);
  });

  it('reads birth year from UTC getUTCFullYear', () => {
    // Date stored as @db.Date midnight UTC
    const dob = new Date('1985-02-28T00:00:00Z');
    expect(getTurningAge(dob, 2027)).toBe(42);
  });

  it('works for NY timezone birthdays (uses dob.getUTCFullYear)', () => {
    const dob = new Date('1990-06-14T00:00:00Z');
    expect(getTurningAge(dob, 2026)).toBe(36);
    void TZ_NY;
  });
});
