import { initialMonthSelection, isInMonth, monthGridDays } from './monthGrid';

const day = (y: number, m: number, d: number): Date => new Date(y, m - 1, d);

describe('monthGridDays', () => {
  it('returns 35 days for a 5-row month grid', () => {
    // September 2026: Sunday Aug 30 to Saturday Oct 3.
    const days = monthGridDays(day(2026, 8, 30), day(2026, 10, 4));
    expect(days).toHaveLength(35);
    expect(days[0]).toEqual(day(2026, 8, 30));
    expect(days[34]).toEqual(day(2026, 10, 3));
  });

  it('returns 42 days for a 6-row month grid', () => {
    // August 2026: Aug 1 is a Saturday, so the grid runs Sunday Jul 26 to Saturday Sep 5.
    const days = monthGridDays(day(2026, 7, 26), day(2026, 9, 6));
    expect(days).toHaveLength(42);
    expect(days[0]).toEqual(day(2026, 7, 26));
    expect(days[41]).toEqual(day(2026, 9, 5));
  });

  it('excludes the range end', () => {
    const days = monthGridDays(day(2026, 6, 1), day(2026, 6, 4));
    expect(days.map((d) => d.getDate())).toEqual([1, 2, 3]);
  });

  it('returns nothing for an empty range', () => {
    expect(monthGridDays(day(2026, 6, 1), day(2026, 6, 1))).toEqual([]);
  });

  it('steps by calendar days across the March daylight-saving change (Israel)', () => {
    const days = monthGridDays(day(2026, 3, 22), day(2026, 4, 5));
    expect(days).toHaveLength(14);
    expect(days.map((d) => d.getDate())).toEqual([
      22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 1, 2, 3, 4,
    ]);
    expect(days.every((d) => d.getHours() === 0)).toBe(true);
  });

  it('steps by calendar days across the October daylight-saving change (Israel)', () => {
    const days = monthGridDays(day(2026, 10, 18), day(2026, 11, 1));
    expect(days).toHaveLength(14);
    expect(days.map((d) => d.getDate())).toEqual([
      18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    ]);
    expect(days.every((d) => d.getHours() === 0)).toBe(true);
  });

  it('drops the time of day of the range start', () => {
    const days = monthGridDays(new Date(2026, 5, 1, 15, 30), day(2026, 6, 3));
    expect(days).toEqual([day(2026, 6, 1), day(2026, 6, 2)]);
  });

  it('does not mutate its inputs', () => {
    const start = day(2026, 6, 1);
    const end = day(2026, 6, 4);
    monthGridDays(start, end);
    expect(start).toEqual(day(2026, 6, 1));
    expect(end).toEqual(day(2026, 6, 4));
  });
});

describe('isInMonth', () => {
  const monthStart = day(2026, 6, 1);
  const monthEnd = day(2026, 7, 1);

  it('includes the first instant of the month', () => {
    expect(isInMonth(day(2026, 6, 1), monthStart, monthEnd)).toBe(true);
  });

  it('includes the last day of the month', () => {
    expect(isInMonth(new Date(2026, 5, 30, 23, 59), monthStart, monthEnd)).toBe(true);
  });

  it('excludes the day before the month', () => {
    expect(isInMonth(new Date(2026, 4, 31, 23, 59), monthStart, monthEnd)).toBe(false);
  });

  it('excludes the month end itself', () => {
    expect(isInMonth(day(2026, 7, 1), monthStart, monthEnd)).toBe(false);
  });
});

describe('initialMonthSelection', () => {
  const monthStart = day(2026, 6, 1);
  const monthEnd = day(2026, 7, 1);

  it('is today when today is inside the month', () => {
    const today = new Date(2026, 5, 11, 14, 30);
    expect(initialMonthSelection(monthStart, monthEnd, today)).toBe(today);
  });

  it('is the first day of the month when today is outside', () => {
    expect(initialMonthSelection(monthStart, monthEnd, day(2026, 8, 5))).toBe(monthStart);
  });

  it('is the first day of the month when today is before it', () => {
    expect(initialMonthSelection(monthStart, monthEnd, day(2026, 5, 20))).toBe(monthStart);
  });
});
