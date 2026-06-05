# Quickstart — Dashboard API (M8 backend)

How to build, run, and verify the `DashboardModule` locally. Definition of Done
(CLAUDE.md §7) = the three gates pass **in order**.

## Prerequisites

- `pnpm install` done; Postgres reachable; `pnpm --filter @clinic/db prisma migrate dev` applied (no new migration for M8).
- An authenticated session (the web proxy or a bearer token) for manual calls.

## Run

```bash
pnpm turbo run dev          # all apps
# or just the API:
pnpm --filter api dev
```

## Manual smoke (authenticated)

```bash
# metrics
curl -s localhost:3001/dashboard/metrics -H "Authorization: Bearer $TOKEN" | jq
# agenda (today, then an explicit day)
curl -s localhost:3001/dashboard/agenda -H "Authorization: Bearer $TOKEN" | jq
curl -s "localhost:3001/dashboard/agenda?date=2026-05-25" -H "Authorization: Bearer $TOKEN" | jq
# activity (default 10, then capped)
curl -s "localhost:3001/dashboard/activity?limit=5" -H "Authorization: Bearer $TOKEN" | jq

# expected failures
curl -s -o /dev/null -w "%{http_code}\n" localhost:3001/dashboard/metrics            # 401 (no token)
curl -s -o /dev/null -w "%{http_code}\n" "localhost:3001/dashboard/agenda?date=bogus"  -H "Authorization: Bearer $TOKEN"  # 400
curl -s -o /dev/null -w "%{http_code}\n" "localhost:3001/dashboard/activity?limit=99" -H "Authorization: Bearer $TOKEN"   # 400
```

Then open `/dashboard` in the web app — the four widgets should fill with real
data (no more placeholder data from `placeholderData.ts`).

## Verification checklist (maps to contract guarantees)

- [ ] **G1** all three endpoints 401 without a token.
- [ ] **G2** soft-deleted patient excluded from `activePatients`.
- [ ] **G3/G4** `CANCELLED`/`NO_SHOW` excluded from week/month counts.
- [ ] **G5** `soapNotesThisMonth` counts only this clinic, this month.
- [ ] **G6** empty clinic → all `0`, agenda/activity → `[]`.
- [ ] **G7** bad `?date=` → 400; **G11** `?limit` out of `1..25` → 400.
- [ ] **G8** agenda excludes cancelled/no-show; ordered `startsAt ASC`.
- [ ] **G9** agenda `patient.firstName/lastName` populated from `fullName`.
- [ ] **G10** late-evening Asia/Jerusalem appt lands on today's agenda.
- [ ] **G12** activity newest-first, ties stable, soft-deleted patients absent.
- [ ] **G-ISO** clinic A's responses never expose clinic B data.

## Definition of Done gates (run in order)

```bash
pnpm turbo run typecheck                 # 1. zero TS errors
pnpm --filter @clinic/utils test         # 2a. Jest: dateRanges, mergeActivityFeed, splitFullName
pnpm --filter api test:e2e               # 2b. Supertest: dashboard.e2e-spec.ts (Auth/Isolation/DTO/Happy + edges)
pnpm --filter web test:e2e               # 2c. Cypress (Feature 003 dashboard specs now hit real API)
pnpm turbo run build                     # 3. production build (catches client-bundle/boundary errors)
```

A green run of all three gates = M8 backend complete.
