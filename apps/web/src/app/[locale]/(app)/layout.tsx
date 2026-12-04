import type { ReactNode, JSX } from 'react';

import { ToastProvider } from '@/components/Toast/ToastProvider';

export default function AppLayout({ children }: { children: ReactNode }): JSX.Element {
  return <ToastProvider>{children}</ToastProvider>;
}
