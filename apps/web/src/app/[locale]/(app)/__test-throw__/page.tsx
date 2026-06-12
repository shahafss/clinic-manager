import { notFound } from 'next/navigation';

import { ClientThrower } from './ClientThrower';

// Test-only route: renders a client component that throws intentionally so
// Cypress can verify the error.tsx boundary without polling real endpoints.
// Not reachable in production — returns 404 when NODE_ENV is 'production'.
export default function TestThrowPage(): JSX.Element {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return <ClientThrower />;
}
