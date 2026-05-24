import { auth } from '@clinic/shared';

import { apiFetch, apiFetchAuthed, ApiError } from './api-client';
import { APP_ROUTE_SEGMENTS, LOGIN_PATH } from './routes';

// In-memory access token cache. Short-lived; re-derived from the httpOnly
// refresh-token cookie on demand.
const tokenStore: { value: string | null } = { value: null };

// Shared in-flight refresh promise. Any concurrent 401 waits on the same
// promise instead of firing its own /auth/refresh, preventing token-reuse errors.
let refreshPromise: Promise<string> | null = null;

/**
 * Thrown by `fetchWithAuth` when the session is provably dead — i.e. the
 * refresh-token cookie was rejected by the server. React Query's global
 * `QueryCache` / `MutationCache` error handlers (see `QueryProvider`) catch
 * this to forcibly clear local auth state and redirect to `/login`.
 */
export class UnauthorizedError extends Error {
  constructor() {
    super('Session expired');
    this.name = 'UnauthorizedError';
  }
}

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
 * Best-effort server-side session teardown: invalidates the refresh-token row
 * AND clears the httpOnly cookie so the Next.js middleware no longer treats
 * the visitor as authenticated. Swallows network/4xx errors — the redirect
 * happens regardless.
 */
async function serverLogout(): Promise<void> {
  await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined);
}

function isOnProtectedRoute(pathname: string): boolean {
  return APP_ROUTE_SEGMENTS.some(
    (seg) => pathname === `/${seg}` || pathname.startsWith(`/${seg}/`),
  );
}

/**
 * Clears in-memory + server-side auth state and, when the user is currently
 * inside the protected app shell, hard-redirects them to `/login?next=…`.
 *
 * Public-route callers (e.g. the SiteHeader's `useCurrentUser` on `/`) get
 * the state cleared but no redirect — a 401 from a public page is normal.
 */
export async function clearSessionAndRedirect(): Promise<void> {
  tokenStore.value = null;

  if (typeof window === 'undefined') return;

  // Clear the httpOnly cookie server-side so the middleware doesn't bounce
  // /login back to /dashboard on the next request.
  await serverLogout();

  const pathname = window.location.pathname;
  if (pathname === LOGIN_PATH) return;
  if (!isOnProtectedRoute(pathname)) return;

  const next = pathname + window.location.search;
  window.location.href = `${LOGIN_PATH}?next=${encodeURIComponent(next)}`;
}

/**
 * Calls the NestJS API with a bearer token, transparently obtaining one (and
 * retrying once) via the refresh-token cookie when the token is missing or
 * has expired. When the refresh itself fails with 401 (stale cookie, reset
 * DB, revoked session), throws `UnauthorizedError` so the global query/mutation
 * cache error handlers can clear state and redirect.
 */
export async function fetchWithAuth<T>(path: string, options: RequestInit = {}): Promise<T> {
  let token: string;
  try {
    token = tokenStore.value ?? (await refreshAccessToken());
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      throw new UnauthorizedError();
    }
    throw error;
  }

  try {
    return await apiFetchAuthed<T>(path, token, options);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      tokenStore.value = null;
      try {
        const fresh = await refreshAccessToken();
        return await apiFetchAuthed<T>(path, fresh, options);
      } catch (refreshError) {
        if (refreshError instanceof ApiError && refreshError.status === 401) {
          throw new UnauthorizedError();
        }
        throw refreshError;
      }
    }
    throw error;
  }
}
