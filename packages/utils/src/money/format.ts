/**
 * All monetary amounts are stored as integer cents to avoid float drift.
 * Format them for display only at the edges.
 */
export function formatILS(amountCents: number, locale: string = 'he-IL'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'ILS',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountCents / 100);
}

export function formatAmount(
  amountCents: number,
  currency: string,
  locale: string = 'he-IL',
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountCents / 100);
}
