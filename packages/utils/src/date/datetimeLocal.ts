/**
 * Helpers for `<input type="datetime-local">` values (`YYYY-MM-DDTHH:mm`),
 * which represent wall-clock time in the runtime's local timezone.
 */

function formatLocal(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/**
 * Converts an ISO-8601 instant to a `YYYY-MM-DDTHH:mm` local-time value for a
 * `datetime-local` input. The inverse of {@link datetimeLocalToIso}, so a value
 * round-trips through the input without drifting by the UTC offset.
 */
export function toDatetimeLocalValue(iso: string): string {
  return formatLocal(new Date(iso));
}

/** The current time as a `YYYY-MM-DDTHH:mm` local `datetime-local` value. */
export function nowDatetimeLocalValue(): string {
  return formatLocal(new Date());
}

/** Converts a `YYYY-MM-DDTHH:mm` local `datetime-local` value to an ISO-8601 UTC instant. */
export function datetimeLocalToIso(value: string): string {
  return new Date(value).toISOString();
}
