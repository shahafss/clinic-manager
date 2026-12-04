import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { DEFAULT_LOCALE, LocaleSchema, type Locale } from '@clinic/shared';

import patientRecord from '@/features/marketing/assets/patient-record.png';
import whatsappConversation from '@/features/marketing/assets/whatsapp-conversation.png';
import { Capabilities } from '@/features/marketing/components/Capabilities/Capabilities';
import { DemoNotice } from '@/features/marketing/components/DemoNotice/DemoNotice';
import { Faq } from '@/features/marketing/components/Faq/Faq';
import { FeatureBand } from '@/features/marketing/components/FeatureBand/FeatureBand';
import { Hero } from '@/features/marketing/components/Hero/Hero';
import { ScrollEntrance } from '@/features/marketing/components/ScrollEntrance/ScrollEntrance';
import { Security } from '@/features/marketing/components/Security/Security';
import { TreatmentTypes } from '@/features/marketing/components/TreatmentTypes/TreatmentTypes';
import { RICH_TEXT_TAGS } from '@/features/marketing/richText';

import type { JSX } from 'react';

const OPEN_GRAPH_LOCALES: Readonly<Record<Locale, string>> = {
  he: 'he_IL',
  en: 'en_US',
};

interface MarketingHomePageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: MarketingHomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'marketing' });
  const brand = t('wordmark');
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  return {
    title: { absolute: t('meta.title', { brand }) },
    description: t('meta.description'),
    openGraph: {
      title: t('meta.ogTitle', { brand }),
      description: t('meta.ogDescription'),
      type: 'website',
      locale: OPEN_GRAPH_LOCALES[LocaleSchema.catch(DEFAULT_LOCALE).parse(locale)],
    },
    ...(siteUrl
      ? { metadataBase: new URL(siteUrl), alternates: { languages: { he: '/', en: '/en' } } }
      : {}),
  };
}

export default async function MarketingHomePage(): Promise<JSX.Element> {
  const tRecord = await getTranslations('marketing.record');
  const tReminders = await getTranslations('marketing.reminders');

  return (
    <main id="top" data-testid="marketing-home" className="scroll-mt-[var(--pc-header-h)]">
      <Hero />
      <FeatureBand
        testId="section-record"
        ground="white"
        screenSide="start"
        entrance="start"
        title={tRecord('title')}
        lead={tRecord.rich('lead', RICH_TEXT_TAGS)}
        image={patientRecord}
        imageAlt={tRecord('imageAlt')}
        shapes="record"
        clearsHeroOverhang
      />
      <FeatureBand
        testId="section-reminders"
        ground="ice"
        screenSide="end"
        entrance="end"
        title={tReminders('title')}
        lead={tReminders.rich('lead', RICH_TEXT_TAGS)}
        image={whatsappConversation}
        imageAlt={tReminders('imageAlt')}
        shapes="reminders"
      />
      <DemoNotice />
      <TreatmentTypes />
      <Capabilities />
      <Security />
      <Faq />
      <ScrollEntrance />
    </main>
  );
}
