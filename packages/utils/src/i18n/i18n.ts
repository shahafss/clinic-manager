import {
  DEFAULT_LOCALE,
  LOCALE_TO_DIR,
  LocaleSchema,
  SUPPORTED_LOCALES,
  type Dir,
  type Locale,
} from '@clinic/shared';

export function getDirForLocale(locale: Locale): Dir {
  return LOCALE_TO_DIR[locale];
}

export function isSupportedLocale(value: unknown): value is Locale {
  return LocaleSchema.safeParse(value).success;
}

/**
 * Picks the best-matching supported locale from an Accept-Language header
 * value. Returns DEFAULT_LOCALE if the header is absent or produces no match.
 */
export function resolveLocaleFromHeader(
  accept: string | null | undefined,
  supported: readonly Locale[] = SUPPORTED_LOCALES,
  fallback: Locale = DEFAULT_LOCALE,
): Locale {
  if (!accept) return fallback;

  // Parse "he, en;q=0.9, fr;q=0.8" into sorted [(locale, q)] pairs.
  const entries = accept
    .split(',')
    .map((part): { locale: string; q: number } => {
      const [tag, qPart] = part.trim().split(';');
      const q = qPart ? parseFloat(qPart.replace(/q=\s*/, '')) : 1.0;
      return {
        locale: (tag ?? '').trim().split('-')[0]?.toLowerCase() ?? '',
        q: isNaN(q) ? 1.0 : q,
      };
    })
    .sort((a, b) => b.q - a.q);

  for (const { locale } of entries) {
    const found = supported.find((s) => s === locale);
    if (found) return found;
  }

  return fallback;
}

/**
 * Removes a leading locale segment from a pathname (`/en/patients` → `/patients`,
 * `/en` → `/`). With `localePrefix: 'as-needed'` non-default locales carry that
 * prefix, so route checks run on the stripped path. A pathname that does not start
 * with `/` or a supported locale is returned unchanged.
 */
export function stripLocalePrefix(
  pathname: string,
  locales: readonly string[] = SUPPORTED_LOCALES,
): string {
  if (!pathname.startsWith('/')) return pathname;
  const [, first = '', ...rest] = pathname.split('/');
  return locales.includes(first) ? `/${rest.join('/')}` : pathname;
}
