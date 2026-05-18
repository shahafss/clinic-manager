/**
 * Returns an ISO-8601 string for a date that is `offsetDays` days from today
 * at the specified local `hour` and `minute`.  Used for generating mock/demo
 * event data; replace with real appointment timestamps in production.
 */
export function isoFromNow(offsetDays: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}
