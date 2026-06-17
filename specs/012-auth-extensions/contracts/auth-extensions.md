# API Contracts — Auth Extensions

All routes are `@Public()` (pre-authentication). Cookies set per ADR-0001 (first-party via `/api` proxy).

## POST /auth/forgot-password
- **Body:** `{ email: string }` (Zod `ForgotPasswordRequest`)
- **200/204:** always `204 No Content`, regardless of whether the email exists (anti-enumeration).
- **Side effect:** if a user matches, create hashed `PasswordResetToken` and email `${WEB_APP_URL}/reset-password?token=<raw>`.
- **Errors:** `400` invalid email (Zod); `429` throttled (5/min/IP).

## POST /auth/reset-password
- **Body:** `{ token: string, password: string }` (Zod `ResetPasswordRequest`; password reuses Signup strength rule)
- **204:** token valid + live → password updated, token marked used, all refresh tokens revoked.
- **Errors:** `400` invalid/expired/used token (generic message) or weak password; `429` throttled.

## GET /auth/google
- Guard `AuthGuard('google')`; 302 → Google consent (`scope: email, profile`).

## GET /auth/google/callback
- Guard `AuthGuard('google')`. Strategy `validate()` → narrowed profile (Zod).
- **Success:** match by `googleId` → else link by verified `email` → else create Clinic+User. Set `refresh_token` (httpOnly) + `is_logged_in` cookies. **302 → `/dashboard`**.
- **Failure:** **302 → `/login?error=oauth`**.
- Returns no JSON body; access token minted on the client's next `/auth/refresh`.

## Frontend routes
| Path | Type | Calls |
|---|---|---|
| `/login` (modified) | guest | anchor → `/api/auth/google`; existing `/forgot-password` link |
| `/forgot-password` (wired) | guest | `POST /api/auth/forgot-password` |
| `/reset-password?token=` (new) | guest | `POST /api/auth/reset-password` |
