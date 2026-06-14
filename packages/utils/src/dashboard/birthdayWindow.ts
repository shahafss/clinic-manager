import { toZonedTime } from 'date-fns-tz';

export interface BirthdayWindowPair {
  month: number;
  day: number;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function normalizeFeb29(month: number, day: number, year: number): BirthdayWindowPair {
  if (month === 2 && day === 29 && !isLeapYear(year)) {
    return { month: 2, day: 28 };
  }
  return { month, day };
}

/**
 * Generates an array of `{ month, day }` pairs covering the `days`-wide
 * window starting from today in `timeZone`. Feb 29 dates in non-leap years
 * are normalized to Feb 28. Duplicate pairs (can occur if Feb 28 and Feb 29
 * both normalize to Feb 28) are deduplicated.
 */
export function getBirthdayWindowDates(
  now: Date,
  days: number,
  timeZone: string,
): BirthdayWindowPair[] {
  const zonedNow = toZonedTime(now, timeZone);
  const startYear = zonedNow.getFullYear();
  const startMonth = zonedNow.getMonth();
  const startDay = zonedNow.getDate();

  const seen = new Set<string>();
  const pairs: BirthdayWindowPair[] = [];

  for (let i = 0; i < days; i++) {
    const d = new Date(startYear, startMonth, startDay + i);
    const normalized = normalizeFeb29(d.getMonth() + 1, d.getDate(), d.getFullYear());
    const key = `${normalized.month}-${normalized.day}`;
    if (!seen.has(key)) {
      seen.add(key);
      pairs.push(normalized);
    }
  }

  return pairs;
}

/**
 * Returns the next calendar date (local Date object, midnight) on which
 * `dob`'s birthday falls, in the clinic's `timeZone`.
 * Feb 29 birthdays fall on Feb 28 in non-leap years.
 */
export function getNextBirthday(dob: Date, now: Date, timeZone: string): Date {
  const zonedNow = toZonedTime(now, timeZone);
  const currentYear = zonedNow.getFullYear();
  const todayMidnight = new Date(currentYear, zonedNow.getMonth(), zonedNow.getDate());

  const dobMonth = dob.getUTCMonth() + 1;
  const dobDay = dob.getUTCDate();

  const tryYear = (year: number): Date => {
    const { month, day } = normalizeFeb29(dobMonth, dobDay, year);
    return new Date(year, month - 1, day);
  };

  const thisYear = tryYear(currentYear);
  return thisYear >= todayMidnight ? thisYear : tryYear(currentYear + 1);
}

/**
 * Returns the age the person turns in `referenceYear`.
 * `dob` is interpreted in UTC (as stored in `@db.Date` Prisma fields).
 */
export function getTurningAge(dob: Date, referenceYear: number): number {
  return referenceYear - dob.getUTCFullYear();
}
