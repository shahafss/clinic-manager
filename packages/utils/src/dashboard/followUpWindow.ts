const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

/**
 * Returns the cutoff Date before which a patient's last completed appointment
 * must have ended for them to appear in the Follow-ups widget.
 *
 * Pure arithmetic on milliseconds — no timezone dependency.
 */
export function followUpCutoffDate(weeks: number, now: Date): Date {
  return new Date(now.getTime() - weeks * MS_PER_WEEK);
}
