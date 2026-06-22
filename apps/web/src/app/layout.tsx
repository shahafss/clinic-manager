import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import '../styles/globals.css';

export const metadata: Metadata = {
  title: {
    default: 'SaaS Boilerplate',
    template: '%s · SaaS Boilerplate',
  },
  description:
    'A production-ready SaaS boilerplate with auth, multi-tenancy, mailer, and Heartwood UI.',
};

// Intentionally minimal: `<html lang dir>` is rendered by the nested
// `[locale]/layout.tsx` which knows the active locale from the route
// segment. A client component (QueryProvider) must never wrap <html> —
// that violates the Next.js 14 App Router server/client boundary rules.
export default function RootLayout({ children }: { children: ReactNode }): JSX.Element {
  return children as JSX.Element;
}
