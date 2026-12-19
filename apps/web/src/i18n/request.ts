import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';

import { CLINIC_TIME_ZONE } from '@/lib/clinicTimeZone';

import { routing } from './routing';

// Texts formatted through next-intl (today only the dashboard) are written in the clinic's time
// zone, whatever zone the web server or the browser runs in; next-intl passes it to the client
// provider. The calendar and patients pages format in the browser's own zone.

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  // An unknown segment must not throw here: the locale layout turns it into a 404.
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const messages = (await import(`../../messages/${locale}.json`)).default as Record<
    string,
    unknown
  >;
  return { locale, messages, timeZone: CLINIC_TIME_ZONE };
});
