'use client';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

import { UnauthorizedError, clearSessionAndRedirect } from '@/lib/dashboard-api';

/**
 * If any query or mutation surfaces an `UnauthorizedError`, drop the in-memory
 * access token, clear the refresh-token cookie server-side, and (when the user
 * is inside the protected app shell) hard-redirect to `/login?next=…`.
 *
 * Public-route 401s (e.g. `useCurrentUser` on `/`) clear state but do NOT
 * redirect — that's normal anonymous browsing.
 */
function handleGlobalError(error: unknown): void {
  if (error instanceof UnauthorizedError) {
    void clearSessionAndRedirect();
  }
}

/** Provides a stable React Query client to the authenticated dashboard tree. */
export function QueryProvider({ children }: { children: ReactNode }): JSX.Element {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
        },
        queryCache: new QueryCache({ onError: handleGlobalError }),
        mutationCache: new MutationCache({ onError: handleGlobalError }),
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
