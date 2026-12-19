export type BirthdayRelative = {
  readonly kind: 'today' | 'tomorrow' | 'inDays' | 'date';
  readonly days: number;
};

const MS_PER_DAY = 86_400_000;
const MAX_RELATIVE_DAYS = 6;

function utcDayStart(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number);
  return Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1);
}

/**
 * How far a birthday is from today (both YYYY-MM-DD): today, tomorrow, "in N days"
 * for 2–6 days, otherwise the date itself.
 */
export function birthdayRelative(nextBirthday: string, todayIso: string): BirthdayRelative {
  const days = Math.round((utcDayStart(nextBirthday) - utcDayStart(todayIso)) / MS_PER_DAY);
  if (days === 0) return { kind: 'today', days };
  if (days === 1) return { kind: 'tomorrow', days };
  if (days >= 2 && days <= MAX_RELATIVE_DAYS) return { kind: 'inDays', days };
  return { kind: 'date', days };
}
