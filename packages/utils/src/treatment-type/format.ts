/**
 * Formats cents as a ₪ display string. Returns "—" for null/undefined.
 * Example: 32000 → "₪320"
 */
export function formatPriceCents(cents: number | null | undefined): string {
  if (cents == null) return '—';
  return '₪' + Math.round(cents / 100).toLocaleString('en-US');
}

/**
 * Parses a user-facing price string (₪ whole shekels) into integer cents.
 * Blank input → null. Negative or non-numeric → null.
 */
export function parsePriceToCents(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = parseFloat(trimmed);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

/** Formats a duration in minutes. Example: 45 → "45 min" */
export function formatDurationMin(min: number): string {
  return `${min} min`;
}

/**
 * Adds minutes to an HH:MM time string and returns the result as HH:MM.
 * Wraps around midnight.
 */
export function addMinToTime(hhmm: string, mins: number): string {
  const [hStr, mStr] = hhmm.split(':');
  const total = (Number(hStr) * 60 + Number(mStr) + mins) % 1440;
  const H = Math.floor(total / 60);
  const M = total % 60;
  return `${String(H).padStart(2, '0')}:${String(M).padStart(2, '0')}`;
}
