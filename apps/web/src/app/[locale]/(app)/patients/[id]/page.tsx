import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';

import { PatientDetailPageClient } from './PatientDetailPageClient';

import type { JSX } from 'react';

export const dynamic = 'force-dynamic';

interface PatientDetailPageProps {
  params: Promise<{ locale: string; id: string }>;
}

// The tab title never carries the patient's name (FR-040).
export async function generateMetadata({ params }: PatientDetailPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    namespace: 'patients.record',
  });
  return { title: t('tabTitle') };
}

export default async function PatientDetailPage({
  params,
}: PatientDetailPageProps): Promise<JSX.Element> {
  const { id } = await params;
  return <PatientDetailPageClient patientId={id} />;
}
