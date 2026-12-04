import { z } from 'zod';

import type { Locale } from '@clinic/shared';
import { hasLegalPage } from '@clinic/utils/marketing';

import { LEGAL_PAGES_AVAILABLE, type LegalPage } from './legal';
import { LegalDocumentSchema, type LegalDocument } from './legalSchema';

const JsonModuleSchema = z.object({ default: LegalDocumentSchema });

/**
 * Loads and validates one legal page's text. Returns `null` (the route then renders 404)
 * when the page is not published for the locale, the file is missing or its shape is wrong.
 */
export async function loadLegalDocument(
  locale: Locale,
  page: LegalPage,
): Promise<LegalDocument | null> {
  if (!hasLegalPage(LEGAL_PAGES_AVAILABLE, locale, page)) return null;

  try {
    const loaded: unknown = await import(`./legal/${locale}/${page}.json`);
    const parsed = JsonModuleSchema.safeParse(loaded);
    return parsed.success ? parsed.data.default : null;
  } catch {
    return null;
  }
}
