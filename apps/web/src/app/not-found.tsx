import type { Metadata } from 'next';
// next/link, not @/i18n/routing: no request locale exists here, and "/" is the default locale under 'as-needed'.
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { LOCALE_TO_DIR } from '@clinic/shared';

import { rubik } from '@/app/fonts';
import { buttonClasses } from '@/components/ui/Button/buttonClasses';
import { CenteredMessage } from '@/components/ui/CenteredMessage/CenteredMessage';
import { PastelBand } from '@/components/ui/PastelBand/PastelBand';
import { routing } from '@/i18n/routing';

import type { JSX } from 'react';

// The root layout has no title of its own, so this page sets it: "<title> · <product name>".
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: routing.defaultLocale, namespace: 'system.notFound' });
  const m = await getTranslations({ locale: routing.defaultLocale, namespace: 'marketing' });
  return { title: `${t('title')} · ${m('wordmark')}` };
}

/**
 * Root 404, rendered when a request reaches the app without a locale segment that the proxy
 * handles (for example `/favicon.ico`, which the proxy matcher excludes and which the locale
 * layout rejects with `notFound()`). The root layout is a pass-through, so this page supplies
 * `<html>` and `<body>`, always in the default language.
 */
export default async function RootNotFound(): Promise<JSX.Element> {
  const t = await getTranslations({ locale: routing.defaultLocale, namespace: 'system.notFound' });

  return (
    <html
      lang={routing.defaultLocale}
      dir={LOCALE_TO_DIR[routing.defaultLocale]}
      className={rubik.variable}
    >
      <body className="pc-ui m-0">
        <PastelBand
          as="main"
          shapes="notFound"
          minHeight="none"
          className="min-h-screen"
          data-testid="root-not-found"
        >
          <CenteredMessage
            eyebrow={t('code')}
            title={t('title')}
            actions={
              <Link
                href="/"
                className={buttonClasses({ size: 'lg' })}
                data-testid="not-found-home-link"
              >
                {t('home')}
              </Link>
            }
          >
            {t('body')}
          </CenteredMessage>
        </PastelBand>
      </body>
    </html>
  );
}
