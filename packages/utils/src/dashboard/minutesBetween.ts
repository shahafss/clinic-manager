/**
 * Returns the number of minutes between two ISO date strings.
 * Result is negative when `end` is before `start`.
 */
export function minutesBetween(start: string, end: string): number {
  return (new Date(end).getTime() - new Date(start).getTime()) / 60_000;
}

/**
 * Formats a duration in minutes as a human-readable string.
 *
 * Examples:
 *   0  → '0m'
 *   45 → '45m'
 *   60 → '1h'
 *   90 → '1h 30m'
 */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;

  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}
