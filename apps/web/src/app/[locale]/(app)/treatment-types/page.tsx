import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';

import { TreatmentTypesPageClient } from './TreatmentTypesPageClient';

import type { JSX } from 'react';

export const dynamic = 'force-dynamic';

interface PageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    namespace: 'dashboard',
  });
  return { title: t('nav.treatmentTypes') };
}

export default function TreatmentTypesPage(): JSX.Element {
  return <TreatmentTypesPageClient />;
}
