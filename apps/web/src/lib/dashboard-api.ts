import { auth } from '@clinic/shared';
import { stripLocalePrefix } from '@clinic/utils/i18n';

import { apiFetch, apiFetchAuthed, ApiError } from './api-client';
import { APP_ROUTE_SEGMENTS, LOGIN_PATH } from './routes';

// In-memory access token cache. Short-lived; re-derived from the httpOnly
// refresh-token cookie on demand.
const tokenStore: { value: string | null } = { value: null };

// Shared in-flight refresh promise. Any concurrent 401 waits on the same
// promise instead of firing its own /auth/refresh, preventing token-reuse errors.
let refreshPromise: Promise<string> | null = null;

const IS_LOGGED_IN_COOKIE = 'is_logged_in';

// Subscribers notified whenever an access-token refresh succeeds. A successful
// refresh PROVES the session is alive and that the server just re-set the
// `is_logged_in` indicator cookie, so any consumer that may have cached a
// false "logged-out" state (notably the `['auth','me']` query behind the
// header/hero) can re-sync. See `QueryProvider` for the subscriber.
type TokenRefreshListener = () => void;
const tokenRefreshListeners = new Set<TokenRefreshListener>();

/** Registers a listener invoked after every successful token refresh. Returns an unsubscribe fn. */
export function onTokenRefresh(listener: TokenRefreshListener): () => void {
  tokenRefreshListeners.add(listener);
  return () => {
    tokenRefreshListeners.delete(listener);
  };
}

function notifyTokenRefresh(): void {
  for (const listener of tokenRefreshListeners) listener();
}

// JS-readable (non-httpOnly) indicator set by the server alongside the httpOnly
// refresh cookie. Lets the client skip the /auth/refresh probe entirely when
// the user has never authenticated or has explicitly logged out.
function isLoggedIn(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie.split(';').some((c) => c.trim().startsWith(`${IS_LOGGED_IN_COOKIE}=`));
}

function clearLoggedInCookie(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${IS_LOGGED_IN_COOKIE}=; Max-Age=0; path=/; SameSite=Lax`;
}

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
        // The server re-set `is_logged_in` alongside this response; let any
        // cached "logged-out" UI (header/hero) re-sync to the live session.
        notifyTokenRefresh();
        return result.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/** Drops the cached access token and the JS-readable session indicator. */
export function clearAccessToken(): void {
  tokenStore.value = null;
  clearLoggedInCookie();
}

/**
 * Fetches the current user without throwing `UnauthorizedError` when not
 * authenticated. Used by `SiteHeader` (rendered on every page) so that a
 * logged-out visitor never triggers the global 401 redirect handler.
 *
 * Behaviour:
 * - No `is_logged_in` cookie → return null immediately (zero network requests).
 * - Token in memory → try /auth/me; on 401 clear state and return null.
 * - No token but indicator present → try refresh once; on 401 clear indicator
 *   and return null.
 * - Refresh succeeds → try /auth/me with the fresh token.
 *
 * The indicator cookie is ONLY cleared on a definitive 401 (the session is
 * provably dead). A transient failure — 429 from the refresh throttler under
 * rapid reloads, a 5xx, or a network blip — must NOT delete it; doing so would
 * kill a still-valid session. Those return null (a momentary guest render) and
 * self-heal on the next refetch / successful refresh.
 */
export async function fetchCurrentUser<T>(): Promise<T | null> {
  // A live in-memory access token (populated by any prior successful refresh —
  // e.g. a domain query on the dashboard) is definitive proof of an
  // authenticated session, so trust it even when the JS-readable `is_logged_in`
  // indicator is absent or has drifted out of sync with the `refresh_token`
  // cookie. Only when there is no token AND no indicator do we treat the
  // visitor as logged-out — that's the optimization that avoids probing
  // /auth/refresh for anonymous visitors on public pages.
  if (tokenStore.value === null && !isLoggedIn()) return null;

  let token: string;
  try {
    token = tokenStore.value ?? (await refreshAccessToken());
  } catch (error) {
    // Only a definitive 401 proves the session is dead. A 429 (rate-limited
    // refresh during rapid F5) or any other transient error leaves the cookie
    // intact so the session survives.
    if (error instanceof ApiError && error.status === 401) clearLoggedInCookie();
    return null;
  }

  try {
    return await apiFetchAuthed<T>('/auth/me', token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // Stale access token still in memory — null it and attempt one refresh
      // before giving up. Without this retry the header shows "guest" even
      // though the refresh-token cookie is still valid (Zombie Auth state).
      tokenStore.value = null;
      try {
        const fresh = await refreshAccessToken();
        return await apiFetchAuthed<T>('/auth/me', fresh);
      } catch (refreshError) {
        // Same rule: only a 401 clears the indicator; a 429/transient does not.
        if (refreshError instanceof ApiError && refreshError.status === 401) {
          clearLoggedInCookie();
        }
      }
    }
    return null;
  }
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
 * Clears in-memory + server-side auth state. When the user is currently inside
 * the protected app shell, returns the `/login?next=…` path to send them to;
 * the caller navigates with the Next.js router so the app is not reloaded.
 *
 * Public-route callers (e.g. the SiteHeader's `useCurrentUser` on `/`) get
 * the state cleared and `null` back — a 401 from a public page is normal.
 */
export async function clearSession(): Promise<string | null> {
  tokenStore.value = null;
  clearLoggedInCookie();

  if (typeof window === 'undefined') return null;

  const pathname = window.location.pathname;
  // Non-default locales carry a prefix (/en/patients); route checks use the bare path.
  const routePath = stripLocalePrefix(pathname);
  if (routePath === LOGIN_PATH) return null;
  if (!isOnProtectedRoute(routePath)) return null;

  // Only call serverLogout when actually redirecting — avoids a spurious
  // POST /auth/logout on every public-page load when the user is logged out.
  await serverLogout();

  const next = pathname + window.location.search;
  return `${LOGIN_PATH}?next=${encodeURIComponent(next)}`;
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
