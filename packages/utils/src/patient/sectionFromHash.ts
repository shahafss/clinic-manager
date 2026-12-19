const HASH_PREFIX = '#';

/**
 * The section whose DOM id the address hash names (e.g. '#patient-section-appointments'),
 * or null when the hash is empty or unknown.
 */
export function sectionFromHash<T extends string>(
  hash: string,
  entries: readonly { readonly id: T; readonly domId: string }[],
): T | null {
  if (!hash.startsWith(HASH_PREFIX)) return null;
  const domId = hash.slice(HASH_PREFIX.length);
  if (domId === '') return null;
  return entries.find((entry) => entry.domId === domId)?.id ?? null;
}
