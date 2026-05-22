import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { QueryProvider } from '@/components/QueryProvider/QueryProvider';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';

import '../styles/globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Clinic Manager',
    template: '%s · Clinic Manager',
  },
  description:
    'All-in-one clinic management for independent practitioners — appointments, patients, WhatsApp reminders, invoicing.',
};

export default function RootLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <SiteHeader />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
