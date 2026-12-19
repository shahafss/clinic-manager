import { birthdayRelative } from './birthdayRelative';

describe('birthdayRelative', () => {
  const today = '2026-06-15';

  it('0 days is today', () => {
    expect(birthdayRelative('2026-06-15', today)).toEqual({ kind: 'today', days: 0 });
  });

  it('1 day is tomorrow', () => {
    expect(birthdayRelative('2026-06-16', today)).toEqual({ kind: 'tomorrow', days: 1 });
  });

  it('2 to 6 days are "in N days"', () => {
    expect(birthdayRelative('2026-06-17', today)).toEqual({ kind: 'inDays', days: 2 });
    expect(birthdayRelative('2026-06-20', today)).toEqual({ kind: 'inDays', days: 5 });
    expect(birthdayRelative('2026-06-21', today)).toEqual({ kind: 'inDays', days: 6 });
  });

  it('7 days and more show the date', () => {
    expect(birthdayRelative('2026-06-22', today)).toEqual({ kind: 'date', days: 7 });
    expect(birthdayRelative('2026-07-15', today)).toEqual({ kind: 'date', days: 30 });
  });

  it('counts across a month end', () => {
    expect(birthdayRelative('2026-07-01', '2026-06-30')).toEqual({ kind: 'tomorrow', days: 1 });
    expect(birthdayRelative('2026-07-03', '2026-06-30')).toEqual({ kind: 'inDays', days: 3 });
  });

  it('counts across a year end', () => {
    expect(birthdayRelative('2027-01-01', '2026-12-31')).toEqual({ kind: 'tomorrow', days: 1 });
    expect(birthdayRelative('2027-01-06', '2026-12-31')).toEqual({ kind: 'inDays', days: 6 });
    expect(birthdayRelative('2027-01-07', '2026-12-31')).toEqual({ kind: 'date', days: 7 });
  });

  it('counts the leap day', () => {
    expect(birthdayRelative('2028-03-01', '2028-02-28')).toEqual({ kind: 'inDays', days: 2 });
  });

  it('is not affected by daylight-saving changes in the days between', () => {
    expect(birthdayRelative('2026-03-30', '2026-03-26')).toEqual({ kind: 'inDays', days: 4 });
    expect(birthdayRelative('2026-11-02', '2026-10-28')).toEqual({ kind: 'inDays', days: 5 });
  });
});
