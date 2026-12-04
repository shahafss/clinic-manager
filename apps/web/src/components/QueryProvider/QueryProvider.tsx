'use client';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode, type JSX } from 'react';

import { CURRENT_USER_QUERY_KEY } from '@/features/auth/api/useCurrentUser';
import { UnauthorizedError, clearSessionAndRedirect, onTokenRefresh } from '@/lib/dashboard-api';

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

  // A successful token refresh proves the session is alive. Re-sync the
  // current-user query so the header/hero recover from any stale "guest"
  // state cached when `is_logged_in` briefly lagged the `refresh_token`
  // cookie (the split-brain auth bug). A genuinely logged-out visitor never
  // triggers a successful refresh, so this never fires spuriously.
  useEffect(
    () =>
      onTokenRefresh(() => {
        void client.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      }),
    [client],
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
