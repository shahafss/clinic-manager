import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';

import { PatientsPageClient } from './PatientsPageClient';

import type { JSX } from 'react';

export const dynamic = 'force-dynamic';

interface PageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    namespace: 'patients.list',
  });
  return { title: t('title') };
}

export default function PatientsPage(): JSX.Element {
  return <PatientsPageClient />;
}
