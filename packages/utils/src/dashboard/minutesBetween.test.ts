import { minutesBetween, formatDuration } from './minutesBetween';

describe('minutesBetween', () => {
  it('returns 0 for identical ISO strings', () => {
    const iso = '2026-06-02T10:00:00.000Z';
    expect(minutesBetween(iso, iso)).toBe(0);
  });

  it('returns 60 for a 60-minute span', () => {
    expect(minutesBetween('2026-06-02T09:00:00.000Z', '2026-06-02T10:00:00.000Z')).toBe(60);
  });

  it('returns 30 for a 30-minute span', () => {
    expect(minutesBetween('2026-06-02T14:00:00.000Z', '2026-06-02T14:30:00.000Z')).toBe(30);
  });

  it('returns a negative number when end is before start', () => {
    const result = minutesBetween('2026-06-02T11:00:00.000Z', '2026-06-02T10:00:00.000Z');
    expect(result).toBe(-60);
  });

  it('handles spans that cross midnight', () => {
    expect(minutesBetween('2026-06-02T23:00:00.000Z', '2026-06-03T00:00:00.000Z')).toBe(60);
  });
});

describe('formatDuration', () => {
  it('formats whole hours without a minutes component', () => {
    expect(formatDuration(60)).toBe('1h');
  });

  it('formats sub-hour durations as minutes only', () => {
    expect(formatDuration(45)).toBe('45m');
  });

  it('formats mixed hours-and-minutes durations', () => {
    expect(formatDuration(90)).toBe('1h 30m');
  });

  it('formats 0 minutes', () => {
    expect(formatDuration(0)).toBe('0m');
  });
});
