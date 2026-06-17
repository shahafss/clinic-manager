# ADR 0001: Cross-Origin Session Architecture (Same-Origin API Proxy)

**Status**: Accepted — 2026-06-01
**Context owners**: Backend (NestJS / auth), Frontend (Next.js / web)

## Context

The production deployment splits the two apps across **different registrable
domains (eTLD+1)**:

- Web (`apps/web`) → Vercel (`*.vercel.app`)
- API (`apps/api`) → Railway (`*.up.railway.app`)

The auth flow relies on cookies set by the API: `refresh_token` (`httpOnly`)
and `is_logged_in` (a non-`httpOnly` indicator the client reads to decide
whether to probe `/auth/refresh`).

With the API on a different registrable domain than the site the user is
browsing, those cookies are **third-party (cross-site) cookies**. We observed:

1. Login/signup return `200 OK` and the browser receives the `Set-Cookie`
   headers.
2. The cookies are **not persisted** — they are dropped on a normal page
   refresh in regular (non-incognito) Chrome.
3. The UI never recognizes the logged-in state, because the JS-readable
   `is_logged_in` cookie is blocked.

### Root cause

`SameSite=None; Secure` only makes a cookie **eligible to be sent** in
cross-site requests. It does **not** exempt the cookie from the browser's
**third-party-cookie blocking** (Chrome Tracking Protection / the broader
third-party-cookie phase-out). Two independent gates apply:

| Gate                                                     | Controlled by            |
| -------------------------------------------------------- | ------------------------ |
| May the cookie be _sent_ cross-site?                     | `SameSite`               |
| May the cookie be _stored/sent_ as a third party at all? | Browser 3P-cookie policy |

Because the cookie's domain differs from the top-level site's registrable
domain, the second gate blocks it regardless of `SameSite=None`. Shipping
`SameSite=None` long-term is therefore living on borrowed time as third-party
cookies are deprecated.

Note: this is **not** a Public Suffix List problem — `domain` is undefined, so
the cookie is a storable host-only cookie on the API host. The failure is
purely the cross-site / third-party classification.

## Decision

Adopt **Option B — same-origin reverse proxy**.

Route all browser → API traffic through the **web origin** using a Next.js
rewrite, so the browser only ever talks to the Vercel domain. The API then
becomes a same-origin (first-party) dependency from the browser's perspective:

- `apps/web/next.config.*` rewrites `/api/:path*` →
  `${API_PROXY_TARGET}/:path*` (the Railway URL, a **server-side** env var, not
  `NEXT_PUBLIC_*`).
- The web API client uses a **relative** base URL (`/api`) so every call is
  same-origin.
- Cookies set by the API are now first-party on the web origin, so
  `sameSite` switches from `'none'` to `'lax'` (keep `secure` in production).
  This survives third-party-cookie deprecation permanently.
- **CORS is no longer required for the browser path** (same-origin). The
  proxy→API hop is server-to-server, where CORS does not apply. The existing
  `corsOptions` / `FRONTEND_URL` allow-list is retained only for direct
  (non-proxied) API access.

### Why not the alternatives

- **Option A (shared parent domain: `app.` + `api.` subdomains of an owned
  domain)** is the cleanest long-term architecture but requires provisioning a
  custom domain and TLS on both Vercel and Railway. Deferred as a possible
  future migration; Option B needs no new domain.
- **Option C (token-in-header auth)** would force the refresh token into
  JS-accessible storage (`localStorage`), creating XSS exposure. Strictly worse
  than first-party `httpOnly` cookies.

## Consequences

- One added network hop (browser → Vercel → Railway); accept the latency for
  the persistence guarantee. Verify `Set-Cookie` passes through the rewrite
  untouched.
- `same-site ≠ same-origin`: the architecture removes the cross-_site_ problem;
  there is no longer a cross-origin browser call to the API at all.
- If we later move to Option A, the cookie change (`lax`) stays; only the proxy
  and base-URL wiring are removed.

## Verification

- DevTools → Network → login response: no blocked/warning flag on the cookies;
  Application → Cookies shows both cookies **stored** under the web origin.
- Refresh → `/api/auth/refresh` carries `refresh_token` → `200` → UI stays
  authenticated.
- Confirm it works in regular Chrome **with third-party cookies disabled** —
  first-party cookies must survive that setting.

## Addendum (2026-06-16): Google OAuth callback topology — feature 012

Google OAuth (`012-auth-extensions`) inherits this same-origin model rather than
introducing a second, cross-site cookie path.

- **Browser entry point is first-party.** The "Continue with Google" control is a
  plain `<a href="/api/auth/google">` — a full-page navigation to the **web
  origin**, which the existing `/api/:path*` rewrite proxies to the NestJS
  `GET /auth/google` (Passport `google` strategy → 302 to Google's consent
  screen). It is deliberately not a `fetch`/XHR: OAuth requires a top-level
  browser redirect.
- **The registered redirect URI is the web origin, not Railway.** Google must be
  configured with `…/api/auth/google/callback` on the **web** domain (e.g.
  `https://<app>.vercel.app/api/auth/google/callback`, dev:
  `http://localhost:3000/api/auth/google/callback`). The rewrite forwards the
  callback to the API. If the API's own domain were registered instead, the
  `Set-Cookie` on the callback response would be third-party and dropped — the
  exact failure this ADR exists to prevent.
- **The callback sets the same first-party cookies and redirects.**
  `GET /auth/google/callback` reuses the existing `refresh_token` (httpOnly) +
  `is_logged_in` cookie helpers (`sameSite: 'lax'`, `secure` in prod), then
  `302`s to `/dashboard` (or `/login?error=oauth` on failure). It returns no
  JSON and no access token — the SPA mints the access token on its next
  `/auth/refresh`, identical to the password-login path.
- **`GOOGLE_CALLBACK_URL` is server-side env**, set to the web-origin callback.
  Like `API_PROXY_TARGET` it is never exposed as `NEXT_PUBLIC_*`.

Net effect: the OAuth round-trip is a sequence of first-party, same-origin hops
from the browser's perspective; no cross-site cookie is ever set, so the flow is
immune to third-party-cookie blocking on the same terms as the rest of auth.
