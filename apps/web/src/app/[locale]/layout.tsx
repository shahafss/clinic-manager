import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { notFound } from 'next/navigation';
import { getMessages, getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import type { ReactNode, JSX } from 'react';

import { DEFAULT_LOCALE, LOCALE_TO_DIR, LocaleSchema, SUPPORTED_LOCALES } from '@clinic/shared';
import { routing } from '@/i18n/routing';
import '@/styles/dashboard.css';
import { NavigationProgress } from '@/components/NavigationProgress/NavigationProgress';
import { QueryProvider } from '@/components/QueryProvider/QueryProvider';
import { AppHeader } from '@/components/AppHeader/AppHeader';
import { bricolage, displaySans, hanken, rubik } from '@/app/fonts';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

// The browser tab title takes the product name from the wordmark message, in the page's language.
export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    namespace: 'marketing',
  });
  const wordmark = t('wordmark');
  return { title: { default: wordmark, template: `%s · ${wordmark}` } };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps): Promise<JSX.Element> {
  const { locale } = await params;
  // Any other segment (e.g. /favicon.ico, /xx) is not a locale: answer 404, never 500.
  if (!hasLocale(routing.locales, locale)) notFound();
  const messages = await getMessages();
  const dir = LOCALE_TO_DIR[locale];

  return (
    <html lang={locale} dir={dir}>
      <body
        className={`${displaySans.variable} ${bricolage.variable} ${hanken.variable} ${rubik.variable}`}
      >
        <NavigationProgress />
        <QueryProvider>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <AppHeader />
            {children}
          </NextIntlClientProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
