import { datetimeLocalToIso, nowDatetimeLocalValue, toDatetimeLocalValue } from './datetimeLocal';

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
