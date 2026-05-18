import type { ReactNode } from 'react';

import { QueryProvider } from '@/components/QueryProvider/QueryProvider';

export default function DashboardLayout({ children }: { children: ReactNode }): JSX.Element {
  return <QueryProvider>{children}</QueryProvider>;
}
