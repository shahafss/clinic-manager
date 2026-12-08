import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';

import { ComingSoonPageClient } from '@/features/coming-soon/ComingSoonPageClient';

import type { JSX } from 'react';

interface PageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    namespace: 'dashboard',
  });
  return { title: t('nav.reminders') };
}

export default function RemindersPage(): JSX.Element {
  return <ComingSoonPageClient feature="reminders" />;
}
