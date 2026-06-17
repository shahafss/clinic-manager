# Quickstart — Auth Extensions

## 1. Env vars (apps/api)
```
# Google OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback   # WEB origin, proxied
WEB_APP_URL=http://localhost:3000                                     # for reset links

# Mailer (SMTP)
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASSWORD=...
MAIL_FROM="ClinicManager <no-reply@clinic.example>"
PASSWORD_RESET_TTL_MINUTES=60
```
OAuth/SMTP vars are `.optional()` in `env.validation.ts` so the app boots without them (feature dark until configured).

## 2. Google Cloud console
- Authorized redirect URI = the **web origin** callback: `https://<web-domain>/api/auth/google/callback` (dev: `http://localhost:3000/api/auth/google/callback`). The Next.js `/api` rewrite proxies it to the API → cookie stays first-party (ADR-0001).

## 3. Migrations
```
pnpm --filter @clinic/db prisma migrate dev   # A: passwordHash nullable + googleId ; B: PasswordResetToken
```

## 4. Manual verification
- **Google:** Login → "Continue with Google" → consent → lands on `/dashboard` authenticated. Repeat with same Google account → no duplicate user/clinic.
- **Forgot:** `/forgot-password` with a real address → neutral success; with an unknown address → identical response (no enumeration); mail captured in dev transport.
- **Reset:** open emailed link → set new password → redirected to `/login` → old sessions invalidated → new password works, old fails.

## 5. Gates
```
pnpm turbo run typecheck
pnpm --filter api test:e2e
pnpm --filter web test:e2e
pnpm turbo run build
```
