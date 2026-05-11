import { formatInClinicTz, toClinicTime, toUtc } from './timezone';

describe('toUtc / toClinicTime', () => {
  it('round-trips a wall-clock time through Asia/Jerusalem', () => {
    const utc = toUtc(new Date('2026-03-15T09:30:00'), 'Asia/Jerusalem');
    const back = toClinicTime(utc, 'Asia/Jerusalem');
    expect(back.getHours()).toBe(9);
    expect(back.getMinutes()).toBe(30);
  });

  it('handles a DST forward boundary (IL DST starts late March)', () => {
    // 2026-03-27 02:00 IL — IL springs forward; pick a wall-clock after the gap.
    const utc = toUtc(new Date('2026-03-28T09:00:00'), 'Asia/Jerusalem');
    const back = toClinicTime(utc, 'Asia/Jerusalem');
    expect(back.getHours()).toBe(9);
    expect(back.getMinutes()).toBe(0);
  });
});

describe('formatInClinicTz', () => {
  it('formats a UTC instant in clinic-local time', () => {
    // 2026-01-15T08:00:00Z = 10:00 in Asia/Jerusalem (UTC+2 in winter)
    expect(formatInClinicTz(new Date('2026-01-15T08:00:00Z'), 'Asia/Jerusalem', 'HH:mm')).toBe(
      '10:00',
    );
  });
});
