import {
  isSameCalendarDay,
  eventInputValueToDate,
  formatClock,
  formatAgendaTimeRange,
  formatCalendarWeekday,
  formatCalendarWeekdayShort,
  formatCalendarDayNumber,
  formatCalendarMonthDay,
  formatCalendarDayTitle,
} from './formatAgendaDay';

describe('isSameCalendarDay', () => {
  it('is true for two times on the same day', () => {
    expect(
      isSameCalendarDay(new Date('2026-06-11T08:00:00'), new Date('2026-06-11T22:00:00')),
    ).toBe(true);
  });

  it('is false across a day boundary', () => {
    expect(
      isSameCalendarDay(new Date('2026-06-11T23:59:00'), new Date('2026-06-12T00:01:00')),
    ).toBe(false);
  });
});

describe('eventInputValueToDate', () => {
  it('passes through a Date', () => {
    const d = new Date('2026-06-11T09:00:00');
    expect(eventInputValueToDate(d)).toBe(d);
  });

  it('parses an ISO string', () => {
    expect(eventInputValueToDate('2026-06-11T09:00:00')?.getFullYear()).toBe(2026);
  });

  it('returns null for null/undefined/array', () => {
    expect(eventInputValueToDate(null)).toBeNull();
    expect(eventInputValueToDate(undefined)).toBeNull();
    expect(eventInputValueToDate([2026, 6, 11])).toBeNull();
  });
});

describe('24-hour formatters (en-US)', () => {
  const start = new Date('2026-06-11T09:00:00');
  const end = new Date('2026-06-11T09:45:00');

  it('formatClock produces 24-hour time without AM/PM', () => {
    const out = formatClock(start, 'en-US');
    expect(out).toBe('09:00');
    expect(out).not.toMatch(/[AP]M/i);
  });

  it('formatAgendaTimeRange joins with an en dash', () => {
    expect(formatAgendaTimeRange(start, end, 'en-US')).toBe('09:00 – 09:45');
  });
});

describe('calendar title formatters (en-US)', () => {
  const date = new Date('2026-06-11T09:00:00'); // Thursday

  it('formatCalendarWeekday returns the long weekday', () => {
    expect(formatCalendarWeekday(date, 'en-US')).toBe('Thursday');
  });

  it('formatCalendarMonthDay returns short month + day', () => {
    expect(formatCalendarMonthDay(date, 'en-US')).toBe('Jun 11');
  });

  it('formatCalendarDayTitle combines weekday + month/day', () => {
    expect(formatCalendarDayTitle(date, 'en-US')).toBe('Thursday Jun 11');
  });

  it('formatCalendarWeekdayShort returns the short weekday', () => {
    expect(formatCalendarWeekdayShort(date, 'en-US')).toBe('Thu');
  });

  it('formatCalendarDayNumber returns the day of month', () => {
    expect(formatCalendarDayNumber(date, 'en-US')).toBe('11');
  });
});
