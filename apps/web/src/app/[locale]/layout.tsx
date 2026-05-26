import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';

import { LOCALE_TO_DIR, SUPPORTED_LOCALES } from '@clinic/shared';
import { QueryProvider } from '@/components/QueryProvider/QueryProvider';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps): Promise<JSX.Element> {
  const { locale } = await params;
  const messages = await getMessages();
  const dir = LOCALE_TO_DIR[locale as keyof typeof LOCALE_TO_DIR] ?? 'rtl';

  return (
    <html lang={locale} dir={dir}>
      <body>
        <QueryProvider>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <SiteHeader />
            {children}
          </NextIntlClientProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
