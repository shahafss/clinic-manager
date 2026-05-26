import { z } from 'zod';

export const SUPPORTED_LOCALES = ['he', 'en'] as const;
export const DEFAULT_LOCALE = 'he' as const;

export const LocaleSchema = z.enum(SUPPORTED_LOCALES);
export type Locale = z.infer<typeof LocaleSchema>;

export const LOCALE_TO_DIR = { he: 'rtl', en: 'ltr' } as const;
export type Dir = (typeof LOCALE_TO_DIR)[Locale];

export const LOCALE_LABELS: Record<Locale, string> = {
  he: 'עברית',
  en: 'English',
};
