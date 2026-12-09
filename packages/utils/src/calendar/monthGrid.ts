/** Every local calendar day in [rangeStart, rangeEnd), stepped with setDate (daylight-saving safe). */
export function monthGridDays(rangeStart: Date, rangeEnd: Date): Date[] {
  const days: Date[] = [];
  const cursor = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), rangeStart.getDate());
  while (cursor.getTime() < rangeEnd.getTime()) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/** True when the day lies in [monthStart, monthEnd). */
export function isInMonth(day: Date, monthStart: Date, monthEnd: Date): boolean {
  return day.getTime() >= monthStart.getTime() && day.getTime() < monthEnd.getTime();
}

/**
 * Today when it is inside the month, otherwise the first day of the month. Returns `today` with
 * its time of day, so callers compare with `isSameCalendarDay`.
 */
export function initialMonthSelection(monthStart: Date, monthEnd: Date, today: Date): Date {
  return isInMonth(today, monthStart, monthEnd) ? today : monthStart;
}
