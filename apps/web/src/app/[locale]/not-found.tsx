import Link from 'next/link';

import type { JSX } from 'react';

export default function NotFound(): JSX.Element {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--canvas)] px-4">
      <div
        className="w-full max-w-md rounded-2xl bg-[var(--surface)] p-8 text-center shadow-sm"
        data-testid="not-found-page"
      >
        <p className="mb-2 text-5xl font-bold text-[var(--terra)]">404</p>
        <h1 className="mb-2 text-xl font-semibold text-[var(--ink)]">Page not found</h1>
        <p className="mb-6 text-sm text-[var(--ink-2)]">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/dashboard"
          className="inline-block rounded-lg bg-[var(--terra)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--terra-700)]"
          data-testid="not-found-home-link"
        >
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
