/**
 * True when `page` is published for `locale`. Unknown locales have no pages.
 */
export function hasLegalPage<P extends string>(
  available: Readonly<Record<string, readonly P[]>>,
  locale: string,
  page: P,
): boolean {
  const pages = Object.prototype.hasOwnProperty.call(available, locale)
    ? available[locale]
    : undefined;
  return pages !== undefined && pages.includes(page);
}
