'use client';

import { useCallback } from 'react';

import { useQueryClient } from '@tanstack/react-query';

import { CURRENT_USER_QUERY_KEY } from '@/features/auth/api/useCurrentUser';
import { useRouter } from '@/i18n/routing';
import { apiFetch } from '@/lib/api-client';
import { clearAccessToken } from '@/lib/dashboard-api';

/** Returns the one sign-out routine shared by the user menu and the phone drawer. */
export function useSignOut(): () => Promise<void> {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useCallback(async () => {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {
      // Ignore errors — the server-side cookie is cleared regardless.
    });
    clearAccessToken();
    // Null the user entry before navigating so useCurrentUser resolves to
    // undefined immediately, flipping SiteHeader to "Sign in" in this render.
    // queryClient.clear() alone leaves the key absent, which React Query treats
    // as "loading" rather than "no user", so the header wouldn't react.
    queryClient.setQueryData(CURRENT_USER_QUERY_KEY, null);
    queryClient.clear();
    router.push('/');
  }, [queryClient, router]);
}
