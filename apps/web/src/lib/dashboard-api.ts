import { auth } from '@clinic/shared';

import { apiFetch, apiFetchAuthed, ApiError } from './api-client';

// In-memory access token cache. Short-lived; re-derived from the httpOnly
// refresh-token cookie on demand.
const tokenStore: { value: string | null } = { value: null };

// Shared in-flight refresh promise. Any concurrent 401 waits on the same
// promise instead of firing its own /auth/refresh, preventing token-reuse errors.
let refreshPromise: Promise<string> | null = null;

function refreshAccessToken(): Promise<string> {
  if (refreshPromise === null) {
    refreshPromise = apiFetch<auth.AuthSuccess>('/auth/refresh', { method: 'POST' })
      .then((result) => {
        tokenStore.value = result.accessToken;
        return result.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/** Drops the cached access token — call on sign-out before redirecting. */
export function clearAccessToken(): void {
  tokenStore.value = null;
}

/**
 * Calls the NestJS API with a bearer token, transparently obtaining one (and
 * retrying once) via the refresh-token cookie when the token is missing or
 * has expired.
 */
export async function fetchWithAuth<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = tokenStore.value ?? (await refreshAccessToken());
  try {
    return await apiFetchAuthed<T>(path, token, options);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      tokenStore.value = null;
      return apiFetchAuthed<T>(path, await refreshAccessToken(), options);
    }
    throw error;
  }
}
