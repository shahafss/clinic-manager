import type { ReactNode } from 'react';

import { SiteFooter } from '@/features/marketing/components/SiteFooter/SiteFooter';

export default function MarketingLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <>
      {children}
      <SiteFooter />
    </>
  );
}
