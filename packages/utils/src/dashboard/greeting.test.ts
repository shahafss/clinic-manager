import { greetingPeriod } from './greeting';

/** Builds a Date at a specific local hour (minute 0). */
function atHour(hour: number): Date {
  const d = new Date(2026, 5, 2, hour, 0, 0); // local time, June 2 2026
  return d;
}

describe('greetingPeriod', () => {
  it('returns morning from 06:00 to 11:59', () => {
    expect(greetingPeriod(atHour(6))).toBe('morning');
    expect(greetingPeriod(atHour(9))).toBe('morning');
    expect(greetingPeriod(atHour(11))).toBe('morning');
  });

  it('returns afternoon from 12:00 to 16:59', () => {
    expect(greetingPeriod(atHour(12))).toBe('afternoon');
    expect(greetingPeriod(atHour(15))).toBe('afternoon');
    expect(greetingPeriod(atHour(16))).toBe('afternoon');
  });

  it('returns evening from 17:00 to 20:59', () => {
    expect(greetingPeriod(atHour(17))).toBe('evening');
    expect(greetingPeriod(atHour(19))).toBe('evening');
    expect(greetingPeriod(atHour(20))).toBe('evening');
  });

  it('returns night from 21:00 to 05:59', () => {
    expect(greetingPeriod(atHour(21))).toBe('night');
    expect(greetingPeriod(atHour(23))).toBe('night');
    expect(greetingPeriod(atHour(0))).toBe('night');
    expect(greetingPeriod(atHour(5))).toBe('night');
  });

  it('handles boundary transitions exactly', () => {
    expect(greetingPeriod(atHour(5))).toBe('night');
    expect(greetingPeriod(atHour(6))).toBe('morning');
    expect(greetingPeriod(atHour(11))).toBe('morning');
    expect(greetingPeriod(atHour(12))).toBe('afternoon');
    expect(greetingPeriod(atHour(16))).toBe('afternoon');
    expect(greetingPeriod(atHour(17))).toBe('evening');
    expect(greetingPeriod(atHour(20))).toBe('evening');
    expect(greetingPeriod(atHour(21))).toBe('night');
  });
});
