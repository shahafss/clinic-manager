# Implementation Plan: Auth Extensions — Google OAuth & Password Reset

**Feature:** `012-auth-extensions`
**Branch:** `dev` (no dedicated feature branch was created; see Notes)
**Author role:** Principal Engineer
**Status:** Planning complete — no implementation code written.
**Inputs analyzed:** `apps/api/src/auth/*`, `apps/web/src/app/[locale]/(auth)/*`, `packages/db/prisma/schema.prisma`, `packages/shared/src/auth/schemas.ts`, `apps/api/src/config/env.validation.ts`, `apps/web/next.config.mjs`, `docs/adr/0001-cross-origin-session-architecture.md`.

---

## 1. Summary

Extend the existing authentication system with two independent features:

1. **Google OAuth login** — "Continue with Google" on the login page; backend Passport Google strategy; new or matched user gets the **same first-party refresh-cookie session** the password flow issues today.
2. **Password reset** — `POST /auth/forgot-password` (request a tokenized email link) and `POST /auth/reset-password` (consume the token, set a new password). A new mailer service sends the link.

Both features reuse the existing session machinery (`AuthService.issueRefreshToken`, `buildAuthSuccess`, the first-party cookie helpers in `auth.controller.ts`) and the existing Heartwood Tailwind tokens. No changes to the access/refresh token model.

## 2. Technical Context

| Area | Decision |
|---|---|
| Language/runtime | TypeScript (strict), Node.js, NestJS 10 (Express adapter), Next.js 14 App Router |
| OAuth library | `passport-google-oauth20` (+ `@types/...`). `@nestjs/passport` + `passport` already installed; we add one strategy, consistent with the existing `JwtStrategy`. |
| Mailer | `nodemailer` (SMTP transport). Provider-agnostic; SMTP creds come from env. A thin `MailerService` (SRP) wraps it. Dev/test uses a no-op/stream transport so the suite never sends real mail. |
| Token storage (reset) | New `PasswordResetToken` table holding a **sha256 hash** of the token (never the raw token), mirroring the `RefreshToken` hashing pattern in `auth.service.ts`. |
| Google session | OAuth **callback runs server-side through the same-origin `/api` proxy** (ADR-0001), so the refresh cookie it sets is first-party. The API 302-redirects the browser to `/dashboard`. |
| Frontend data | React Query / `apiFetch` only, per CLAUDE.md §3. Google button is a plain anchor navigation (full-page) to `/api/auth/google` — OAuth requires a real browser redirect, not `fetch`. |
| Styling | Tailwind utilities mapped to Heartwood tokens (`terra`, `ink`, `ink-2`, `surface`, `canvas`, `line`, `status-alert`). Reuse the `inputBase` pattern already in `login/page.tsx`. |
| Icons | **No icon library.** Google "G" is an inline raw multi-path SVG (the 4-color mark). |
| i18n | `next-intl`; add keys under `auth.*` in `messages/en.json` + `messages/he.json`. |
| Env validation | Extend `coreEnvSchema` in `apps/api/src/config/env.validation.ts` (Zod). |

**NEEDS CLARIFICATION (resolved in research.md):** OAuth callback topology under the proxy; behavior when a Google email matches an existing password account; reset-token lifetime & single-use; whether Google users get a usable password. All resolved — see `research.md`.

## 3. Constitution / CLAUDE.md Compliance Gate

| Principle | How this plan complies |
|---|---|
| SOLID / SRP | `MailerService` (sending only), `GoogleStrategy` (validation only), password-reset logic added as discrete `AuthService` methods. No business logic in controllers. |
| Separation of concerns | Token-hashing helper already exists in the service layer; reset-link URL building and token-expiry math go into `packages/utils` (pure), not inline in the service. |
| No `any` / no casting | DTOs via `createZodDto` over shared Zod schemas; Passport profile narrowed with a Zod schema, not `as`. |
| Multi-tenancy | New endpoints are `@Public()` (pre-auth), so no `TenantContext`. Google signup creates a Clinic + User exactly like `signup()` does today (transaction). |
| Client/Server boundary | New pages are Client Components (`"use client"`) under the `(auth)` group; thin shells where applicable. |
| Tailwind only | No new `*.module.css`. Existing token utilities reused. |
| No icon libs | Inline SVG only. |
| Testing (§5) | API Supertest E2E for all four endpoints (auth, validation, happy path, tenant-neutral); utils Jest unit tests; Cypress flows for login-with-Google entry point + forgot/reset. |
| Build gate (§7) | `pnpm turbo run typecheck` → tests → `pnpm turbo run build` must all pass. |

**Gate result: PASS** — no violations requiring justification.

## 4. Current-State Analysis (what already exists)

- `auth.controller.ts` — cookie helpers (`cookieOptions`, `indicatorCookieOptions`, `clear*`), per-route `@Throttle` overrides, `@Public()` decorator. **Reuse verbatim** for the Google callback and (where relevant) reset.
- `auth.service.ts` — `hashToken()` (sha256), `issueRefreshToken()`, `buildAuthSuccess()`, bcrypt `hashPassword/verifyPassword`. **Reuse**; add `requestPasswordReset`, `resetPassword`, `loginWithGoogle`.
- `auth.module.ts` — `PassportModule` + `JwtModule` already wired. Add `GoogleStrategy` + `MailerService` (or a `MailerModule`).
- `schema.prisma` — `User` (note: `passwordHash` is **required**, enum is `UserRole`), `RefreshToken` rotation infra.
- Frontend — `login/page.tsx` already renders a `/forgot-password` link. `forgot-password/page.tsx` exists as a **stub** (sets `submitted=true`, no API call). `/reset-password` does **not** exist. `GUEST_PATHS` in `lib/routes.ts` lists `/login`, `/signup`, `/forgot-password` — **must add `/reset-password`**.
- i18n — `auth.forgotPassword.*` keys already present; `auth.login.forgotPassword` present. Need new `auth.resetPassword.*` and `auth.login.continueWithGoogle` (+ `auth.login.or`).

## 5. Target Design

### 5.1 Database (Prisma) — `packages/db/prisma/schema.prisma`

```prisma
model User {
  // ... existing fields ...
  passwordHash  String?   // CHANGED: now nullable — Google-only users have no password
  googleId      String?   @unique   // NEW: Google "sub"; null for password-only users
  passwordResetTokens PasswordResetToken[]  // NEW relation
}

model PasswordResetToken {   // NEW
  id        String    @id @default(cuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  tokenHash String    @unique          // sha256 of the raw token (raw never stored)
  expiresAt DateTime
  usedAt    DateTime?                   // single-use: set when consumed
  createdAt DateTime  @default(now())

  @@index([userId])
}
```

Rationale for a separate table (vs. `resetToken`/`resetTokenExpiresAt` columns on `User`, as the prompt suggested): mirrors the existing `RefreshToken` design, keeps hashing/expiry/single-use consistent, allows the pruning cron (already established in 009-A) to GC expired rows, and avoids widening the hot `User` row. The plan notes this deviation explicitly. Two migrations: (a) make `passwordHash` nullable + add `googleId`, (b) add `PasswordResetToken`.

**Data-integrity guard:** `verifyPassword` must reject when `passwordHash` is null (Google-only account attempting password login) — return generic "Invalid credentials".

### 5.2 Shared Zod schemas — `packages/shared/src/auth/schemas.ts`

Add: `ForgotPasswordRequest { email }`, `ResetPasswordRequest { token, password }` (reuse the same password strength rule as `SignupRequest`). Export inferred types. Add unit tests in `schemas.test.ts`.

### 5.3 Backend (NestJS)

**Mailer** — `apps/api/src/mailer/mailer.service.ts` (+ `mailer.module.ts`):
- `sendPasswordResetEmail(to, resetUrl)`; transport from env (`SMTP_*`). In `test`/no-config, use a JSON/stream transport (no real send) so E2E asserts on a captured payload, not a network call.

**Password reset — `AuthService` + `AuthController`:**
- `POST /auth/forgot-password` `@Public()` — `requestPasswordReset(email)`: look up user; if found, create a hashed `PasswordResetToken` (raw token = `randomBytes(32).hex`, TTL from env, default 60 min), email `${WEB_APP_URL}/reset-password?token=<raw>`. **Always return 204** regardless of existence (no account enumeration). Throttle (e.g. 5/min/IP).
- `POST /auth/reset-password` `@Public()` — `resetPassword(token, newPassword)`: hash token, find live (`usedAt null`, `expiresAt >= now`) row; on miss → 400 generic. On hit: bcrypt-hash new password, set `usedAt`, **revoke all the user's refresh tokens** (force re-login everywhere), return 204. Throttle.

**Google OAuth — `GoogleStrategy` + two controller routes:**
- `GET /auth/google` `@Public()` `@UseGuards(AuthGuard('google'))` — kicks off the redirect to Google (`scope: ['email','profile']`).
- `GET /auth/google/callback` `@Public()` `@UseGuards(AuthGuard('google'))` — strategy's `validate()` returns a narrowed profile; `loginWithGoogle()` matches by `googleId`, else links by verified `email`, else creates Clinic+User in a transaction (same shape as `signup()`, `passwordHash: null`). Then set the refresh + indicator cookies (reuse `cookieOptions`) and **302-redirect to `/dashboard`** (or `/login?error=oauth` on failure). The access token is minted on the client's next `/auth/refresh` (memory-only model, ADR-0001) — so the callback does **not** need to return JSON.
- `redirect_uri` registered with Google = **web origin** `…/api/auth/google/callback`, which the Next rewrite proxies to the API, keeping cookies first-party. Document in ADR/quickstart.

**Env (`env.validation.ts`):** add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `WEB_APP_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM`, `PASSWORD_RESET_TTL_MINUTES` (default 60). OAuth/SMTP vars `.optional()` so the feature can be dark-launched and the existing suite still boots.

### 5.4 Frontend (Next.js)

- **Login page** — add a "Continue with Google" anchor (`<a href="/api/auth/google">`, full-page nav) with inline 4-color Google SVG, plus an "or" divider above the existing form. The `/forgot-password` link already exists.
- **`/forgot-password`** — wire the existing stub to `POST /api/auth/forgot-password` via `apiFetch`; keep the "if an account exists…" neutral success copy already present.
- **`/reset-password`** (NEW) — read `?token=` from the URL, render new-password + confirm fields (Tailwind, `inputBase` pattern), submit to `POST /api/auth/reset-password`; on success route to `/login`; handle expired/invalid-token error state.
- **Routing** — add `/reset-password` to `GUEST_PATHS` in `lib/routes.ts` so an unauthenticated user isn't bounced to login.
- **i18n** — add `auth.login.continueWithGoogle`, `auth.login.or`, full `auth.resetPassword.*` block, and any new error keys to `en.json` + `he.json`.

## 6. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| OAuth callback cookie not first-party | Route callback through `/api` proxy; register web-origin redirect URI (ADR-0001). |
| Account enumeration via forgot-password | Always 204; constant-ish work; throttle. |
| Reset token leakage | Store only sha256 hash; single-use; short TTL; revoke refresh tokens on reset. |
| Google email collides with existing password user | Link by verified email to the same User (research.md decision). |
| `passwordHash` nullability breaks existing login | Guard `verifyPassword` on null hash → generic 401; typecheck surfaces all call sites. |
| Real emails sent in CI | Stream/JSON transport in `test`; assert captured payload. |

## 7. Definition of Done

1. `pnpm turbo run typecheck` — zero errors.
2. Tests green: shared Zod unit tests; new `packages/utils` unit tests; `apps/api` Supertest E2E for all four endpoints (auth/public, DTO validation, happy path, enumeration-neutrality); Cypress flows (Google button present + navigates; forgot→success; reset happy + expired-token).
3. `pnpm turbo run build` succeeds.
4. Two Prisma migrations apply cleanly; ADR-0001 (or a short addendum) notes the OAuth callback topology.

## 8. Artifacts

- `plan.md` (this file)
- `research.md` — resolved decisions
- `data-model.md` — schema deltas
- `contracts/auth-extensions.md` — endpoint contracts
- `quickstart.md` — env setup + manual verification
- `tasks.md` — dependency-ordered tasks

## 9. Notes

- The `setup-plan.sh` script resolved the branch as `dev` and pointed at spec `001`; per the explicit request this feature lives in `specs/012-auth-extensions/`. Consider a real `012-auth-extensions` feature branch before implementation (`speckit.git.feature`).
- Prompt suggested `resetToken`/`resetTokenExpiresAt` columns on `User`; this plan uses a dedicated `PasswordResetToken` table instead (deviation justified in §5.1).
