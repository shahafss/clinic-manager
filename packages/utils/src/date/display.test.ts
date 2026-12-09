import { formatDateLong, formatTimeOfDay, formatTimeRange } from './display';

/** Replaces bidi marks and (narrow) no-break spaces so locale output compares with plain text. */
const normalize = (text: string): string =>
  text.replace(/[\u200e\u200f\u061c]/g, '').replace(/[\u00a0\u202f]/g, ' ');

describe('formatDateLong', () => {
  it('renders a full localized date in English', () => {
    expect(formatDateLong('2026-06-04T08:30:00Z', 'en-US')).toContain('2026');
  });

  it('honours the requested locale (Hebrew differs from English)', () => {
    const iso = '2026-06-04T08:30:00Z';
    expect(formatDateLong(iso, 'he')).not.toEqual(formatDateLong(iso, 'en-US'));
  });
});

describe('formatTimeRange', () => {
  it('joins start and end clock times with an en dash', () => {
    const range = formatTimeRange('2026-06-04T10:00:00Z', '2026-06-04T11:00:00Z', 'en-GB');
    expect(range).toMatch(/\d{2}:\d{2}\s–\s\d{2}:\d{2}/);
  });

  it('reflects the duration between the two instants', () => {
    const range = formatTimeRange('2026-06-04T09:00:00Z', '2026-06-04T09:45:00Z', 'en-GB');
    const [start, end] = range.split(' – ');
    expect(start).not.toEqual(end);
  });
});

describe('formatTimeOfDay', () => {
  const iso = new Date(2026, 5, 4, 14, 30).toISOString();

  it('uses the 12-hour clock in English', () => {
    expect(normalize(formatTimeOfDay(iso, 'en-US'))).toBe('02:30 PM');
  });

  it('uses the 24-hour clock in Hebrew', () => {
    expect(normalize(formatTimeOfDay(iso, 'he'))).toBe('14:30');
  });

  it('zero-pads the hour', () => {
    const morning = new Date(2026, 5, 4, 9, 5).toISOString();
    expect(normalize(formatTimeOfDay(morning, 'en-US'))).toBe('09:05 AM');
    expect(normalize(formatTimeOfDay(morning, 'he'))).toBe('09:05');
  });
});
