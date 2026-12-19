/**
 * Formats cents as a ₪ display string, with agorot only when there are any.
 * Returns "—" for null/undefined. Examples: 28000 → "₪280", 28050 → "₪280.50"
 */
export function formatPriceCents(cents: number | null | undefined): string {
  if (cents == null) return '—';
  const hasAgorot = cents % 100 !== 0;
  return (
    '₪' +
    (cents / 100).toLocaleString('en-US', {
      minimumFractionDigits: hasAgorot ? 2 : 0,
      maximumFractionDigits: hasAgorot ? 2 : 0,
    })
  );
}

/**
 * Parses a user-facing price string (shekels, agorot as decimals: "280.5" → 28050) into integer cents.
 * Blank input → null. Negative or non-numeric → null.
 */
export function parsePriceToCents(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = parseFloat(trimmed);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}
