import type { Metadata } from 'next';

import { FeatureGrid } from '@/features/marketing/components/FeatureGrid/FeatureGrid';
import { Hero } from '@/features/marketing/components/Hero/Hero';

export const metadata: Metadata = {
  title: 'SaaS Boilerplate — Ship your product, not your boilerplate',
  description:
    'A production-ready SaaS boilerplate with auth, multi-tenancy, mailer, and a polished Heartwood UI.',
  openGraph: {
    title: 'SaaS Boilerplate',
    description:
      'Auth, multi-tenancy, mailer, and a clean UI — everything you need to launch a SaaS product.',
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
