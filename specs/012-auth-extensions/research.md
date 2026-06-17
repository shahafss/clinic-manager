# Research — Auth Extensions

## D1. Google OAuth callback topology under the same-origin proxy
- **Decision:** Backend-driven OAuth via `passport-google-oauth20`. The browser navigates to `/api/auth/google` (same web origin). Google's registered `redirect_uri` is the **web origin** `https://<web>/api/auth/google/callback`, which the Next.js rewrite proxies to the API. The callback sets the `refresh_token` + `is_logged_in` cookies and 302-redirects to `/dashboard`.
- **Rationale:** ADR-0001 requires the browser to treat the API as first-party. Routing the callback through `/api` makes the `Set-Cookie` first-party with `sameSite: 'lax'` (lax permits cookies on top-level GET redirects). No CORS, no third-party-cookie blocking.
- **Alternatives considered:** (a) Calling Google directly from the SPA (implicit/PKCE in-browser) — rejected: doesn't fit the cookie-session model and duplicates token handling. (b) API on its own domain as redirect target — rejected: cookie would be third-party.

## D2. Access token after OAuth callback
- **Decision:** The callback does not return JSON or an access token. It only sets the refresh cookie and redirects; the SPA mints an access token on its next `/auth/refresh` (memory-only access token, ADR-0001).
- **Rationale:** Matches the existing model exactly; no special-casing on the client.

## D3. Google email matches an existing password account
- **Decision:** Match by `googleId` first; if none, link by **verified** `email` to the existing User (set `googleId`). Otherwise create a new Clinic + User (transaction, mirroring `signup()`), `passwordHash: null`.
- **Rationale:** One human = one account; avoids duplicate clinics. Google emails are verified, so linking is safe.

## D4. Reset token: storage, lifetime, single-use
- **Decision:** Separate `PasswordResetToken` table; store **sha256(raw)** only; TTL default 60 min (env `PASSWORD_RESET_TTL_MINUTES`); single-use via `usedAt`. On successful reset, revoke all of the user's refresh tokens.
- **Rationale:** Mirrors `RefreshToken` hashing; short-lived, single-use, and global sign-out limit blast radius if a link leaks. Pruning cron (009-A) can GC expired rows.
- **Alternatives considered:** Columns on `User` (prompt's suggestion) — rejected for the reasons in plan §5.1.

## D5. Account enumeration on forgot-password
- **Decision:** Always respond `204` whether or not the email exists; only send mail when it does. UI shows neutral "if an account exists…" copy (already present).
- **Rationale:** Standard anti-enumeration posture; consistent with existing login error genericness.

## D6. Mailer provider
- **Decision:** `nodemailer` SMTP, credentials from env. `MailerService` (SRP) wraps it. In `test`/unconfigured environments use a JSON/stream transport (no network send).
- **Rationale:** Provider-agnostic per the prompt ("env var for SMTP/API key"); keeps E2E hermetic.

## D7. Google "G" icon without an icon library
- **Decision:** Inline raw SVG with the four official brand-color paths, `aria-hidden`, sized via Tailwind. No dependency.
- **Rationale:** CLAUDE.md / prompt forbid icon libraries.
