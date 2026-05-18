# Contract: AuthModule (M1 — shipped)

Email + password authentication, JWT access tokens, rotating refresh tokens, and the
signup flow that atomically creates a clinic and its first practitioner.

## Endpoints

### POST /auth/signup

Public. Creates a `Clinic` and its first `User` (role `PRACTITIONER`) atomically.

- Request: `{ email, password, fullName, clinicName }`.
- Response `201`: `{ accessToken, user: { id, email, fullName, role, clinicId } }`;
  sets the refresh-token cookie.
- Errors: `400` invalid email / weak password; `409` email already registered.

### POST /auth/login

Public. Authenticates an existing user.

- Request: `{ email, password }`.
- Response `200`: `{ accessToken, user }`; sets the refresh-token cookie.
- Errors: `400` malformed body; `401` wrong credentials.

### POST /auth/refresh

Public (authenticated by the refresh cookie). Rotates the refresh token.

- Request: refresh-token cookie.
- Response `200`: new `{ accessToken }`; sets a new refresh-token cookie.
- Errors: `401` missing/expired token. Reuse of a revoked token revokes the whole family.

### POST /auth/logout

Authenticated. Revokes the current refresh token and clears the cookie. Response `200`.

### GET /auth/me

Authenticated. Returns the current user `{ id, email, fullName, role, clinicId }`.
Errors: `401` when unauthenticated.

### POST /auth/forgot-password

Public. Triggers a password-reset email. Always responds `200` (no account enumeration).

## Edge cases covered by E2E

- Signup: duplicate email, weak password, invalid email format.
- Login: wrong password, locked account.
- Refresh: rotation succeeds; reuse-detection revokes the token family.
- Guard probe: unauthenticated `GET /auth/me` returns 401.
