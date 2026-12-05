'use client';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode, type JSX } from 'react';

import { CURRENT_USER_QUERY_KEY } from '@/features/auth/api/useCurrentUser';
import { UnauthorizedError, clearSession, onTokenRefresh } from '@/lib/dashboard-api';

/** Provides a stable React Query client to the authenticated dashboard tree. */
export function QueryProvider({ children }: { children: ReactNode }): JSX.Element {
  // The App Router instance is stable for the app's lifetime, so the client
  // below can keep the one from the first render.
  const router = useRouter();
  const [client] = useState(() => {
    /**
     * If any query or mutation surfaces an `UnauthorizedError`, drop the
     * in-memory access token, clear the refresh-token cookie server-side, and
     * (when the user is inside the protected app shell) send them to
     * `/login?next=…`, dropping the expired session's cached data first as
     * sign-out does.
     *
     * Public-route 401s (e.g. `useCurrentUser` on `/`) clear state but do NOT
     * redirect — that's normal anonymous browsing.
     */
    function handleGlobalError(error: unknown): void {
      if (!(error instanceof UnauthorizedError)) return;
      void clearSession().then((loginPath) => {
        if (loginPath === null) return;
        queryClient.clear();
        queryClient.setQueryData(CURRENT_USER_QUERY_KEY, null);
        router.replace(loginPath);
      });
    }

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
      },
      queryCache: new QueryCache({ onError: handleGlobalError }),
      mutationCache: new MutationCache({ onError: handleGlobalError }),
    });
    return queryClient;
  });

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
