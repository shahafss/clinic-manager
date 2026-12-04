'use client';

import { useEffect, type JSX } from 'react';
import * as Sentry from '@sentry/nextjs';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Scoped to the (app) route group so a crash in the calendar or patient table
// does NOT unmount the SiteHeader shell — recovery stays in-shell.
export default function AppError({ error, reset }: ErrorPageProps): JSX.Element {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center bg-[var(--canvas)] px-4 py-16">
      <div
        className="w-full max-w-md rounded-2xl bg-[var(--surface)] p-8 text-center shadow-sm"
        data-testid="app-error-boundary"
      >
        <p className="mb-2 text-3xl">⚠️</p>
        <h1 className="mb-2 text-xl font-semibold text-[var(--ink)]">Something went wrong</h1>
        <p className="mb-6 text-sm text-[var(--ink-2)]">
          An unexpected error occurred. Your data is safe — please try again.
          {error.digest && (
            <span className="mt-1 block text-xs text-[var(--ink-3)]">
              Reference: {error.digest}
            </span>
          )}
        </p>
        <button
          onClick={reset}
          className="rounded-lg bg-[var(--terra)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--terra-700)]"
          data-testid="error-boundary-retry"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
