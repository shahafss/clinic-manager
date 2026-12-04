import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';

import { LegalPage } from '@/features/marketing/components/LegalPage/LegalPage';
import { loadLegalDocument } from '@/features/marketing/loadLegalDocument';

import type { JSX } from 'react';

interface PrivacyPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
  const { locale } = await params;
  const document = await loadLegalDocument(
    LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    'privacy',
  );
  return document ? { title: { absolute: document.title } } : {};
}

export default async function PrivacyPage({ params }: PrivacyPageProps): Promise<JSX.Element> {
  const { locale } = await params;
  const document = await loadLegalDocument(
    LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    'privacy',
  );
  if (!document) notFound();

  return <LegalPage document={document} />;
}
