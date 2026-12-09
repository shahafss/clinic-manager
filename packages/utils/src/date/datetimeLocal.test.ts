import {
  datetimeLocalToIso,
  joinDatetimeLocal,
  nowDatetimeLocalValue,
  splitDatetimeLocal,
  toDatetimeLocalValue,
  toLocalDateValue,
} from './datetimeLocal';

describe('toDatetimeLocalValue', () => {
  it('formats an offset-less local datetime back to itself', () => {
    // An offset-less datetime string is parsed as local time — independent of
    // the test runner's timezone.
    expect(toDatetimeLocalValue('2026-05-19T09:17')).toBe('2026-05-19T09:17');
  });

  it('zero-pads month, day, hour, and minute', () => {
    expect(toDatetimeLocalValue('2026-01-03T07:09')).toBe('2026-01-03T07:09');
  });
});

describe('datetimeLocalToIso', () => {
  it('produces a UTC ISO-8601 instant', () => {
    expect(datetimeLocalToIso('2026-05-19T09:17')).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
  });
});

describe('toDatetimeLocalValue ∘ datetimeLocalToIso', () => {
  it('round-trips a local datetime-local value without drift', () => {
    const value = '2026-11-30T23:45';
    expect(toDatetimeLocalValue(datetimeLocalToIso(value))).toBe(value);
  });
});

describe('nowDatetimeLocalValue', () => {
  it('returns a YYYY-MM-DDTHH:mm string', () => {
    expect(nowDatetimeLocalValue()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  });
});

describe('splitDatetimeLocal', () => {
  it('splits a value into its date and time parts', () => {
    expect(splitDatetimeLocal('2026-06-11T09:30')).toEqual({ date: '2026-06-11', time: '09:30' });
  });

  it('gives two empty parts for empty input', () => {
    expect(splitDatetimeLocal('')).toEqual({ date: '', time: '' });
  });

  it('gives an empty time when the value has only a date', () => {
    expect(splitDatetimeLocal('2026-06-11')).toEqual({ date: '2026-06-11', time: '' });
  });
});

describe('joinDatetimeLocal', () => {
  it('joins date and time into a datetime-local value', () => {
    expect(joinDatetimeLocal('2026-06-11', '09:30')).toBe('2026-06-11T09:30');
  });

  it('is empty when both parts are empty', () => {
    expect(joinDatetimeLocal('', '')).toBe('');
  });

  it('is empty when the date is empty', () => {
    expect(joinDatetimeLocal('', '09:30')).toBe('');
  });

  it('is empty when the time is empty', () => {
    expect(joinDatetimeLocal('2026-06-11', '')).toBe('');
  });

  it('round-trips with splitDatetimeLocal', () => {
    const value = '2026-11-30T23:45';
    const { date, time } = splitDatetimeLocal(value);
    expect(joinDatetimeLocal(date, time)).toBe(value);
  });
});

describe('toLocalDateValue', () => {
  it('formats a local date as YYYY-MM-DD with zero padding', () => {
    expect(toLocalDateValue(new Date(2026, 0, 3, 12, 0))).toBe('2026-01-03');
  });

  it('keeps the local day just after midnight (not the UTC day)', () => {
    expect(toLocalDateValue(new Date(2026, 5, 11, 0, 5))).toBe('2026-06-11');
  });

  it('keeps the local day just before midnight (not the UTC day)', () => {
    expect(toLocalDateValue(new Date(2026, 5, 11, 23, 55))).toBe('2026-06-11');
  });
});
