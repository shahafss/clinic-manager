/** Returns true when today's local Date/time falls within [start, end). */
export function rangeContainsToday(start: Date, end: Date): boolean {
  const now = new Date();
  return now >= start && now < end;
}
