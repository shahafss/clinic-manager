import { formatDateLong, formatTimeRange } from './display';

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
