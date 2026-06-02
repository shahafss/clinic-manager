export type GreetingPeriod = 'morning' | 'afternoon' | 'evening' | 'night';

/**
 * Maps a local Date to a time-of-day greeting period:
 * - morning:   06:00–11:59
 * - afternoon: 12:00–16:59
 * - evening:   17:00–20:59
 * - night:     21:00–05:59
 *
 * Pure: reads only the Date's local hour, no side effects.
 */
export function greetingPeriod(date: Date): GreetingPeriod {
  const hour = date.getHours();
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}
