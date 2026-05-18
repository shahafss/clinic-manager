import { auth } from '@clinic/shared';

import { apiFetch, apiFetchAuthed, ApiError } from './api-client';

/**
 * In-memory access token cache. The token is short-lived and deliberately not
 * persisted; it is re-derived from the httpOnly refresh-token cookie on demand.
 */
const tokenStore: { value: string | null } = { value: null };

async function refreshAccessToken(): Promise<string> {
  const result = await apiFetch<auth.AuthSuccess>('/auth/refresh', { method: 'POST' });
  tokenStore.value = result.accessToken;
  return result.accessToken;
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
      return apiFetchAuthed<T>(path, await refreshAccessToken(), options);
    }
    throw error;
  }
}
