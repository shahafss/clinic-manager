import { scrollTimeForDate } from './scrollTime';

describe('scrollTimeForDate', () => {
  it('returns the hour before the reference, zero-padded to HH:mm:ss', () => {
    expect(scrollTimeForDate(new Date(2026, 4, 19, 9, 30))).toBe('08:00:00');
  });

  it('zero-pads a single-digit hour', () => {
    expect(scrollTimeForDate(new Date(2026, 4, 19, 8, 0))).toBe('07:00:00');
  });

  it('clamps to midnight during the first hour of the day', () => {
    expect(scrollTimeForDate(new Date(2026, 4, 19, 0, 45))).toBe('00:00:00');
  });
});
