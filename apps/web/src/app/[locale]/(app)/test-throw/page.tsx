import { notFound } from 'next/navigation';

import { ClientThrower } from './ClientThrower';

import type { JSX } from 'react';

// Read ENABLE_TEST_ROUTES per request, not at build time.
export const dynamic = 'force-dynamic';

// Test-only route: renders a client component that throws intentionally so
// Cypress can verify the error.tsx boundary without polling real endpoints.
// Served in development, or in a production build only when the server runs
// with ENABLE_TEST_ROUTES=1 (the CI Cypress job). Real deployments never set
// it, so the route 404s there.
export default function TestThrowPage(): JSX.Element {
  const enabled = process.env.NODE_ENV !== 'production' || process.env.ENABLE_TEST_ROUTES === '1';
  if (!enabled) {
    notFound();
  }

  return <ClientThrower />;
}
