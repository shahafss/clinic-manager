'use client';

import { auth } from '@clinic/shared';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { fetchCurrentUser } from '@/lib/dashboard-api';

export type CurrentUser = auth.AuthSuccess['user'];

export function useCurrentUser(): UseQueryResult<CurrentUser | null, Error> {
  return useQuery<CurrentUser | null, Error>({
    queryKey: ['auth', 'me'],
    queryFn: () => fetchCurrentUser<CurrentUser>(),
    retry: false,
  });
}
