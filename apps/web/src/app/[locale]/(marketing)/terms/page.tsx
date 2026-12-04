import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';

import { LegalPage } from '@/features/marketing/components/LegalPage/LegalPage';
import { loadLegalDocument } from '@/features/marketing/loadLegalDocument';

import type { JSX } from 'react';

interface TermsPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: TermsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const document = await loadLegalDocument(
    LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    'terms',
  );
  return document ? { title: { absolute: document.title } } : {};
}

export default async function TermsPage({ params }: TermsPageProps): Promise<JSX.Element> {
  const { locale } = await params;
  const document = await loadLegalDocument(
    LocaleSchema.catch(DEFAULT_LOCALE).parse(locale),
    'terms',
  );
  if (!document) notFound();

  return <LegalPage document={document} />;
}
