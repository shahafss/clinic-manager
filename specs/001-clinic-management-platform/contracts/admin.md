# Contract: AdminModule (M10 — planned; was M9 before the 2026-05-25 dashboard renumbering)

Internal platform-oversight surface for `SYSTEM_ADMIN` users. Covers FR-035, FR-036.

## Access control

All `/admin/*` routes require:

1. A valid access token (`JwtAuthGuard`).
2. The `SYSTEM_ADMIN` role (`RolesGuard`) — `PRACTITIONER` tokens receive `403`.
3. Caller IP in the configured allowlist (middleware) — non-allowlisted IPs receive `403`
   even with a valid admin token.

These routes are not clinic-scoped: a System Admin sees platform-wide data.

## Endpoints

### GET /admin/clinics

List all registered clinics.

- Query: `page`, `pageSize`.
- Response `200`: `{ items: [{ id, name, createdAt, userCount, patientCount }], page,
pageSize, total }`.

### GET /admin/clinics/:id

Fetch one clinic's platform-level detail.

- Response `200`: clinic summary plus recent webhook errors and failed reminder-job counts.
- Errors: `404` if the clinic does not exist.

### GET /admin/metrics

Read-only platform health metrics.

- Response `200`: `{ monthlyActiveUsers, recentWebhookErrors, failedReminderJobs }`.

## Out of scope

Subscription billing and payment management are out of scope for this release (see the spec
Assumptions); the admin surface is read-only.

## Edge cases covered by E2E

- A `PRACTITIONER`-role token hitting any `/admin/*` route returns `403`.
- A `SYSTEM_ADMIN` token succeeds.
- A non-allowlisted IP is blocked with `403` even with a valid admin token.
