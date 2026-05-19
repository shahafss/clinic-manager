/** Hours of context shown above "now" when the calendar first scrolls into view. */
const SCROLL_PADDING_HOURS = 1;

/**
 * A `HH:mm:ss` time-of-day for `reference`, pulled back by the scroll padding
 * and clamped to midnight. Used as a time-grid calendar's initial scroll
 * position so the current time sits comfortably in view.
 */
export function scrollTimeForDate(reference: Date): string {
  const hour = Math.max(reference.getHours() - SCROLL_PADDING_HOURS, 0);
  return `${String(hour).padStart(2, '0')}:00:00`;
}

/** {@link scrollTimeForDate} for the current local time. */
export function currentScrollTime(): string {
  return scrollTimeForDate(new Date());
}
