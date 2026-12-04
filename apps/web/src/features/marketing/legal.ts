import type { Locale } from '@clinic/shared';

export type LegalPage = 'privacy' | 'terms';

/**
 * Legal pages published per locale. A page is published (route renders, footer and
 * security links appear) only when owner-supplied text exists: add it here in the
 * same change that adds `legal/{locale}/{page}.json` (FR-010b).
 */
export const LEGAL_PAGES_AVAILABLE: Readonly<Record<Locale, readonly LegalPage[]>> = {
  he: [],
  en: [],
};
