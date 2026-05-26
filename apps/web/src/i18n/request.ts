import { getRequestConfig } from 'next-intl/server';

import { LocaleSchema } from '@clinic/shared';

export default getRequestConfig(async ({ requestLocale }) => {
  const raw = await requestLocale;
  const locale = LocaleSchema.parse(raw ?? 'he');
  const messages = (await import(`../../messages/${locale}.json`)).default as Record<
    string,
    unknown
  >;
  return { locale, messages };
});
