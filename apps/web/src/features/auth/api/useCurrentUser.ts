'use client';

import { auth } from '@clinic/shared';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { fetchWithAuth } from '@/lib/dashboard-api';

export type CurrentUser = auth.AuthSuccess['user'];

export function useCurrentUser(): UseQueryResult<CurrentUser, Error> {
  return useQuery<CurrentUser, Error>({
    queryKey: ['auth', 'me'],
    queryFn: () => fetchWithAuth<CurrentUser>('/auth/me'),
    retry: false,
  });
}
