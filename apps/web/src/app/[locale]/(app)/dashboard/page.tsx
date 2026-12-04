import type { Metadata } from 'next';

import { DashboardPageClient } from '@/features/dashboard/DashboardPageClient';

import type { JSX } from 'react';

export const metadata: Metadata = {
  title: 'Dashboard',
};

export default function DashboardPage(): JSX.Element {
  return <DashboardPageClient />;
}
