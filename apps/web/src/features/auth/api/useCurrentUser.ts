'use client';

import { auth } from '@clinic/shared';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { fetchCurrentUser } from '@/lib/dashboard-api';

export type CurrentUser = auth.AuthSuccess['user'];

/**
 * Single source of truth for the current-user query key. Shared so that
 * `AppHeader`, `DashboardHeading`, and the `QueryProvider` token-refresh
 * re-sync (see `onTokenRefresh`) all target the exact same cache entry.
 */
export const CURRENT_USER_QUERY_KEY = ['auth', 'me'] as const;

export function useCurrentUser(): UseQueryResult<CurrentUser | null, Error> {
  return useQuery<CurrentUser | null, Error>({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: () => fetchCurrentUser<CurrentUser>(),
    retry: false,
  });
}
