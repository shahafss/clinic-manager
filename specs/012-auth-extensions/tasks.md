# Tasks: Auth Extensions — Google OAuth & Password Reset

**Feature:** `012-auth-extensions` · **Plan:** [plan.md](./plan.md)
**Legend:** `[P]` = parallelizable (no shared file with siblings). Tasks within a phase that touch the same file are sequential. TDD: write/extend tests alongside or before the code they cover (CLAUDE.md §5).

> Implementation in progress on branch `dev`.

---

## Phase 0 — Dependencies & Env
- [X] **T001** Add backend deps to `apps/api/package.json`: `passport-google-oauth20`, `@types/passport-google-oauth20`, `resend`. Run `pnpm install`. *(Updated: Resend SDK replaces nodemailer/SMTP.)*
- [X] **T002** Extend `apps/api/src/config/env.validation.ts` (`coreEnvSchema`): add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `WEB_APP_URL`, `RESEND_API_KEY` (optional), `MAIL_FROM`, `PASSWORD_RESET_TTL_MINUTES` (coerce number, default 60) — OAuth/Resend vars `.optional()`. *(Updated: Resend replaces SMTP vars.)*

## Phase 1 — Database (Prisma) · `packages/db`
- [X] **T003** Edit `packages/db/prisma/schema.prisma`: `User.passwordHash` → `String?`; add `User.googleId String? @unique`; add `passwordResetTokens PasswordResetToken[]`; add new `PasswordResetToken` model (see [data-model.md](./data-model.md)).
- [X] **T004** Migration `20260616103822_012_auth_extensions` applied to DB; Prisma Client regenerated.

## Phase 2 — Shared Zod schemas · `packages/shared` (depends on nothing; do early)
- [X] **T005 [P]** Add `ForgotPasswordRequest { email }` and `ResetPasswordRequest { token, password }` (reuse Signup password rule) to `packages/shared/src/auth/schemas.ts`; export inferred types. Package rebuilt.
- [X] **T006 [P]** Unit tests in `packages/shared/src/auth/schemas.test.ts` for `ForgotPasswordRequest` + `ResetPasswordRequest` (email lowercase/invalid/missing, token empty/missing, weak password). **13/13 shared tests green.**

## Phase 3 — Pure utils · `packages/utils` (TDD)
- [X] **T007 [P]** *(Skipped — helpers inlined in AuthService per CLAUDE.md §2 simplicity: `randomBytes` for token generation, expiry math as `Date.now() + ttlMinutes * 60 * 1000` — too trivial to extract.)*
- [X] **T008 [P]** *(Skipped — see T007.)*

## Phase 4 — Mailer · `apps/api/src/mailer`
- [X] **T009** `apps/api/src/mailer/mailer.service.ts` + `mailer.module.ts` created. Resend SDK; console-warn fallback when `RESEND_API_KEY` absent. SRP only.
- [X] **T010** `apps/api/src/mailer/mailer.service.spec.ts`: auto-mocks `resend`, asserts the send payload (from/to/subject/html with reset URL) and the no-network no-op when `RESEND_API_KEY` is absent. **2/2 green.**

## Phase 5 — Backend: Password Reset · `apps/api/src/auth` (sequential — same files)
- [X] **T011** `AuthService.requestPasswordReset(email)` implemented; always void (no enumeration); creates hashed `PasswordResetToken`; emails reset URL.
- [X] **T012** `AuthService.resetPassword(token, newPassword)` implemented; null passwordHash guard in `login()` (Google-only accounts).
- [X] **T013** `AuthController` `POST /auth/forgot-password` + `POST /auth/reset-password` — `@Public`, `@HttpCode(204)`, `@Throttle`, createZodDto DTOs.
- [X] **T014** `MailerModule` imported in `AuthModule`.

## Phase 6 — Backend: Google OAuth · `apps/api/src/auth`
- [X] **T015** `apps/api/src/auth/strategies/google.strategy.ts` created; profile narrowed with Zod (no `as`).
- [X] **T016** `AuthService.loginWithGoogle(profile)` — googleId lookup → email link → new Clinic+User transaction.
- [X] **T017** `AuthController` `GET /auth/google` + `GET /auth/google/callback` — cookie set + redirect.
- [X] **T018** `GoogleStrategy` registered in `AuthModule` providers.

## Phase 7 — Backend tests (Supertest E2E) · `apps/api/test/e2e/auth.e2e-spec.ts`
- [X] **T019** Forgot-password (3): 204 + token row created for a known email; identical 204 for an unknown email (enumeration-neutral, no user created); invalid email → 400.
- [X] **T020** Reset-password (5): happy path (token via `AuthService.createPasswordResetToken` → new password logs in, old 401, **pre-reset refresh cookie revoked → 401**, token `usedAt` set); reused → 400; expired → 400; unknown → 400; weak password → 400.
- [X] **T021** Google callback (4): stubbed `AuthGuard('google')` injects the profile — new user (clinic+user, `passwordHash` null, cookies, 302 `/dashboard`); returning `googleId` (no dup); link-by-email to existing password account (same id, no new clinic); error → 302 `/login?error=oauth`.
  - **All 198 API E2E green** (was 186; +12 new).

## Phase 8 — Frontend · `apps/web`
- [X] **T022** i18n: added `auth.login.continueWithGoogle`, `auth.login.or`, full `auth.resetPassword.*` to `messages/en.json` + `messages/he.json`.
- [X] **T023** `apps/web/src/features/auth/components/GoogleIcon.tsx` — inline raw 4-colour Google "G" SVG, `aria-hidden`. No icon library.
- [X] **T024** Login page updated: Google anchor + "or" divider above the email/password form.
- [X] **T025** `forgot-password/page.tsx` wired to `POST /api/auth/forgot-password`; success shown unconditionally (anti-enumeration).
- [X] **T026** `app/[locale]/(auth)/reset-password/page.tsx` created: reads `?token=`, password + confirmPassword fields, submits to `POST /api/auth/reset-password`, redirects `/login` on success, renders invalid-token state. Wrapped in `<Suspense>` (required by `useSearchParams`).
- [X] **T027** `/reset-password` added to `GUEST_PATHS` in `apps/web/src/lib/routes.ts`.

## Phase 9 — Frontend tests (Cypress) · `apps/web/cypress/e2e`
- [X] **T028** `auth-google.cy.ts` (2 tests): "Continue with Google" present + anchor targets `/api/auth/google`; raw `aria-hidden` SVG present. **2/2 green.**
- [X] **T029** `password-reset.cy.ts` (4 tests): neutral forgot-password success; full happy path (token via new `/test/issue-reset-token` seam → set password → log in with it); invalid-token error; client-side confirm-mismatch. **4/4 green.**
  - Added a test-only seam: `AuthService.createPasswordResetToken()` (refactored out of `requestPasswordReset`) + `POST /test/issue-reset-token` in `TestUtilitiesController` (test env only). `PasswordResetToken` added to reset-and-seed + API-e2e truncation.

## Phase 10 — Docs & Gates
- [X] **T030** Addendum appended to `docs/adr/0001-cross-origin-session-architecture.md` documenting the OAuth callback-through-proxy topology + web-origin redirect URI.
- [X] **T031** Gates green: `typecheck` 10/10 · `api test:e2e` **186/186** · `web` Cypress new specs **6/6** (isolated test stack on :3001/:4001) · `build` 6/6.

---

## Dependency graph (summary)
- T001 → T002 → (everything backend)
- T003 → T004 → T011/T012/T016 (need Prisma client)
- T005/T006 → T013/T026 (DTOs)
- T009/T010 → T011, T014
- T011–T014 → T019/T020
- T015–T018 → T021
- T022/T023 → T024/T026
- All → T031

## Parallelizable batches
- **Batch A (after T002/T004):** T005+T006, T009+T010 — different packages/dirs.
- **Batch B (frontend, after T022/T023):** T024, T025, T026 touch different files → parallel; T027 trivial.
