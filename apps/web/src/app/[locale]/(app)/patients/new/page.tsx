import type { Metadata, Viewport } from 'next';
import { getTranslations } from 'next-intl/server';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';

import { NewPatientPageClient } from './NewPatientPageClient';

import type { JSX } from 'react';

interface PageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    namespace: 'patients.new',
  });
  return { title: t('title') };
}

// Chrome on Android then resizes the layout for the on-screen keyboard (research R14).
export const viewport: Viewport = { interactiveWidget: 'resizes-content' };

export default function NewPatientPage(): JSX.Element {
  return <NewPatientPageClient />;
}
