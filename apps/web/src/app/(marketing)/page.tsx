import type { Metadata } from 'next';

import { FeatureGrid } from '@/features/marketing/components/FeatureGrid/FeatureGrid';
import { Hero } from '@/features/marketing/components/Hero/Hero';

export const metadata: Metadata = {
  title: 'Clinic Manager — Run your clinic, not your spreadsheets',
  description:
    'All-in-one clinic management for independent practitioners — appointments, patients, WhatsApp reminders, and invoicing.',
  openGraph: {
    title: 'Clinic Manager',
    description:
      'Appointments, patient records, WhatsApp reminders, and invoicing beautifully organised in one place.',
    type: 'website',
  },
};

export default function MarketingHomePage(): JSX.Element {
  return (
    <main data-testid="marketing-home">
      <Hero />
      <FeatureGrid />
    </main>
  );
}
