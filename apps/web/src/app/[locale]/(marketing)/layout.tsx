import type { ReactNode, JSX } from 'react';

import { MarketingFooter } from '@/features/marketing/components/MarketingFooter/MarketingFooter';

export default function MarketingLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="pc-page overflow-x-clip bg-white font-pc text-pc-body">
      {children}
      <MarketingFooter />
    </div>
  );
}
