import { Bricolage_Grotesque, Hanken_Grotesk, Manrope, Newsreader } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';

import { LOCALE_TO_DIR, SUPPORTED_LOCALES } from '@clinic/shared';
import '@/styles/dashboard.css';
import { NavigationProgress } from '@/components/NavigationProgress/NavigationProgress';
import { QueryProvider } from '@/components/QueryProvider/QueryProvider';
import { AppHeader } from '@/components/AppHeader/AppHeader';

// next/font/google — Phase 7.5 typography. The two CSS variables are
// consumed inside *.module.css via var(--font-sans-display) and
// var(--font-serif). The prototype's first-choice display sans was
// Geist; Manrope is the prototype's documented fallback and is the
// closest available match in Next.js 14's next/font catalog (Geist
// was added to next/font in Next.js 15). Hebrew glyphs fall back to
// the system stack (var(--font-sans)) — neither Manrope nor Geist
// ship Hebrew via Google Fonts as of 2026-05.
const displaySans = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-sans-display',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-serif',
});

// Heartwood dashboard fonts (Phase 003). Variables are consumed by
// dashboard.css via var(--font-bricolage) and var(--font-hanken).
const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-bricolage',
});

const hanken = Hanken_Grotesk({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-hanken',
});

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
      <body
        className={`${displaySans.variable} ${newsreader.variable} ${bricolage.variable} ${hanken.variable}`}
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
