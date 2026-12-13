import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

import {
  computeAge,
  formatDateLong,
  formatDateNumeric,
  formatIsoDateNumeric,
  formatMonthYear,
  formatTimeOfDay,
  formatTimeRange,
  isSameLocalDay,
} from './display';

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

describe('formatDateNumeric', () => {
  const iso = new Date(2025, 2, 15, 10, 0).toISOString();

  it('renders day/month/year with two digits for day and month (en-GB)', () => {
    expect(normalize(formatDateNumeric(iso, 'en-GB'))).toBe('15/03/2025');
  });

  it('puts the month first in en-US', () => {
    expect(normalize(formatDateNumeric(iso, 'en-US'))).toBe('03/15/2025');
  });

  it('renders the same calendar date in Hebrew', () => {
    expect(normalize(formatDateNumeric(iso, 'he'))).toBe('15.03.2025');
  });

  it('keeps the local day just after local midnight (not the UTC day)', () => {
    const justAfterMidnight = new Date(2025, 2, 15, 0, 30).toISOString();
    expect(normalize(formatDateNumeric(justAfterMidnight, 'en-GB'))).toBe('15/03/2025');
  });

  it('zero-pads single-digit days and months', () => {
    const early = new Date(2025, 0, 5, 10, 0).toISOString();
    expect(normalize(formatDateNumeric(early, 'en-GB'))).toBe('05/01/2025');
  });
});

const DISPLAY_MODULE = resolve(__dirname, 'display.ts');

describe('formatIsoDateNumeric', () => {
  it('formats a YYYY-MM-DD date', () => {
    expect(normalize(formatIsoDateNumeric('2025-03-15', 'en-GB'))).toBe('15/03/2025');
    expect(normalize(formatIsoDateNumeric('2025-03-15', 'en-US'))).toBe('03/15/2025');
  });

  it('does not shift the day near midnight (no UTC conversion), in a zone behind UTC', () => {
    // The Jest worker's process.env is a copy, so the zone is switched in a child Node process.
    // Guard: in America/New_York a UTC-read 'YYYY-MM-DD' lands on the previous day (31 -> 31 Dec).
    const script = `import(${JSON.stringify(DISPLAY_MODULE)}).then((m) => console.log(JSON.stringify([
      new Date('2025-01-01').getDate(),
      m.formatIsoDateNumeric('2025-01-01', 'en-GB'),
      m.formatIsoDateNumeric('2025-12-31', 'en-GB'),
    ])))`;
    const output = execFileSync(
      process.execPath,
      ['--experimental-strip-types', '--no-warnings', '-e', script],
      { env: { ...process.env, TZ: 'America/New_York' }, encoding: 'utf8' },
    );
    expect(JSON.parse(output)).toEqual([31, '01/01/2025', '31/12/2025']);
  });

  it('keeps 29 February of a leap year', () => {
    expect(normalize(formatIsoDateNumeric('2024-02-29', 'en-GB'))).toBe('29/02/2024');
  });
});

describe('formatMonthYear', () => {
  const iso = new Date(2025, 2, 15, 10, 0).toISOString();

  it('renders the month name and year in English', () => {
    expect(normalize(formatMonthYear(iso, 'en-US'))).toBe('March 2025');
  });

  it('renders the Hebrew month name and year', () => {
    expect(normalize(formatMonthYear(iso, 'he'))).toBe('מרץ 2025');
  });
});

describe('isSameLocalDay', () => {
  const now = new Date(2026, 5, 10, 12, 0);

  it('is true for the same day at another time', () => {
    expect(isSameLocalDay(new Date(2026, 5, 10, 0, 1).toISOString(), now)).toBe(true);
    expect(isSameLocalDay(new Date(2026, 5, 10, 23, 59).toISOString(), now)).toBe(true);
  });

  it('is false for the previous and the next day', () => {
    expect(isSameLocalDay(new Date(2026, 5, 9, 23, 59).toISOString(), now)).toBe(false);
    expect(isSameLocalDay(new Date(2026, 5, 11, 0, 0).toISOString(), now)).toBe(false);
  });

  it('is false for the same day and month in another year or month', () => {
    expect(isSameLocalDay(new Date(2025, 5, 10, 12, 0).toISOString(), now)).toBe(false);
    expect(isSameLocalDay(new Date(2026, 4, 10, 12, 0).toISOString(), now)).toBe(false);
  });
});

describe('computeAge', () => {
  it('counts the new year of age on the birthday itself', () => {
    expect(computeAge('1990-06-10', new Date(2026, 5, 10, 8, 0))).toBe(36);
  });

  it('has not counted it the day before the birthday', () => {
    expect(computeAge('1990-06-10', new Date(2026, 5, 9, 23, 59))).toBe(35);
  });

  it('handles a birth month later in the year', () => {
    expect(computeAge('1990-12-01', new Date(2026, 5, 10))).toBe(35);
  });

  it('29 February birth in a leap year: birthday on 29 February', () => {
    expect(computeAge('2000-02-29', new Date(2024, 1, 29))).toBe(24);
    expect(computeAge('2000-02-29', new Date(2024, 1, 28))).toBe(23);
  });

  it('29 February birth in a non-leap year: not yet on 28 February, counted from 1 March', () => {
    expect(computeAge('2000-02-29', new Date(2025, 1, 28))).toBe(24);
    expect(computeAge('2000-02-29', new Date(2025, 2, 1))).toBe(25);
  });

  it('is 0 for under one year', () => {
    expect(computeAge('2026-01-15', new Date(2026, 5, 10))).toBe(0);
    expect(computeAge('2025-06-11', new Date(2026, 5, 10))).toBe(0);
  });

  it('is 0 on the day of birth', () => {
    expect(computeAge('2026-06-10', new Date(2026, 5, 10))).toBe(0);
  });
});
