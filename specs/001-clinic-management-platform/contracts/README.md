# API Contracts: Clinic Management Platform

These files describe the NestJS REST API exposed by `apps/api` — the single authoritative
business-logic surface. The Next.js frontend consumes only this API. Each domain module gets
one contract file; `auth` is shipped (M1), the rest are planned (M3–M10).

## Conventions

**Base URL**: `/` on the API host. OpenAPI/Swagger is generated at `/api/docs`.

**Authentication**: Bearer JWT access token (15 min lifetime) in the `Authorization` header.
A rotating refresh token (30 days) is delivered in an `httpOnly`, `Secure`, `SameSite=Lax`
cookie. Protected endpoints require a valid access token (`JwtAuthGuard`); role-restricted
endpoints additionally require a matching role (`RolesGuard`).

**Tenancy**: Every authenticated request resolves a request-scoped `TenantContext` from the
JWT. All clinic-scoped reads/writes are automatically filtered to the caller's `clinicId` by
a Prisma extension. There is no client-supplied `clinicId` parameter — it cannot be spoofed.

**Validation**: Request bodies are validated against Zod schemas from `packages/shared` via
`ZodValidationPipe`. The same schemas back the frontend forms, so the contract cannot drift.

**Standard responses**:

- `200 OK` / `201 Created` — success.
- `400 Bad Request` — DTO validation failure; body is the Zod error shape.
- `401 Unauthorized` — missing/invalid/expired access token.
- `403 Forbidden` — authenticated but role or tenancy forbids the action.
- `404 Not Found` — resource absent or not visible to the caller's clinic.
- `409 Conflict` — domain rule violation (duplicate, illegal state transition, double-book).
- `422 Unprocessable Entity` — a downstream provider rejected the request.
- `429 Too Many Requests` — rate limit exceeded (auth and webhook routes).

**Error body shape**:

```json
{ "statusCode": 409, "error": "Conflict", "message": "Treatment type name already exists" }
```

## Required test assertions (Constitution Principle V)

Every endpoint contract below ships with a Supertest E2E spec proving all five:

1. **Auth guard** — no/invalid token returns 401/403.
2. **Tenant isolation** — a user from clinic A cannot read or write clinic B's rows.
3. **DTO validation** — an invalid payload returns 400 with the expected error shape.
4. **Happy path** — request → DB row → response round-trip.
5. **Domain edge cases** — module-specific (listed per contract).

## Modules

| Contract                                   | Module                             | Milestone | Status     |
| ------------------------------------------ | ---------------------------------- | --------- | ---------- |
| [auth.md](./auth.md)                       | AuthModule                         | M1        | ✅ shipped |
| [patients.md](./patients.md)               | PatientModule                      | M3        | ⬜ planned |
| [treatment-types.md](./treatment-types.md) | TreatmentTypeModule                | M4        | ⬜ planned |
| [appointments.md](./appointments.md)       | AppointmentModule                  | M5        | ⬜ planned |
| [soap-notes.md](./soap-notes.md)           | SoapNoteModule                     | M6        | ⬜ planned |
| [dashboard.md](./dashboard.md)             | DashboardModule                    | M7        | ⬜ planned |
| [notifications.md](./notifications.md)     | NotificationModule + WebhookModule | M8        | ⬜ planned |
| [invoices.md](./invoices.md)               | InvoiceModule                      | M9        | ⬜ planned |
| [admin.md](./admin.md)                     | AdminModule                        | M10       | ⬜ planned |
