# M6 Design — SOAP Notes, Patient Profile & UX / Routing Refactor

**Milestone**: M6 (Phase 7 in `tasks.md`)
**Date**: 2026-05-24
**Status**: design ready · implementation pending
**Parent plan**: [plan.md](./plan.md) · [spec.md](./spec.md)
**Constitution**: v1.2.0

M6 closes User Story 2 (Maintain Patient Records) by delivering the clinical
workflow on the patient profile, AND folds in three structural UX / routing
improvements agreed in the 2026-05-24 product discussion. M6 ships as one
milestone because the four pieces share the same surface (the authenticated
shell + the patient profile) and are cheaper to test together than apart.

---

## 1. Scope (four work areas)

| #   | Area                        | Surface                      | New API?               |
| --- | --------------------------- | ---------------------------- | ---------------------- |
| 1   | Routing flattening          | App Router folder layout     | No                     |
| 2   | Global patient search       | `SiteHeader` (authed only)   | No (reuses M3)         |
| 3   | Calendar-modal patient link | `AppointmentModal`           | No                     |
| 4a  | Patient Appointment History | Patient profile              | No (reuses M5)         |
| 4b  | SOAP Notes                  | Patient profile + API module | Yes (`SoapNoteModule`) |
| 4c  | Attachments UI              | Patient profile              | No (reuses M3)         |

Areas 1, 2, and 3 are **frontend-only**. Area 4b is the only new NestJS module.

---

## 2. Area 1 — Routing flattening (route groups)

### 2.1 Today

```text
apps/web/src/app/
├── (marketing)/        ← public, Server Components
│   ├── layout.tsx
│   └── page.tsx                          → /
├── (auth)/             ← /login, /signup, /forgot-password (no shared layout)
└── (dashboard)/        ← authenticated route group
    ├── layout.tsx                        ← shared authed shell
    └── dashboard/                        ← LITERAL segment ⇒ URL prefix /dashboard
        ├── page.tsx                      → /dashboard
        ├── calendar/page.tsx             → /dashboard/calendar
        ├── patients/page.tsx             → /dashboard/patients
        ├── patients/[id]/page.tsx        → /dashboard/patients/[id]
        ├── patients/new/page.tsx         → /dashboard/patients/new
        └── treatment-types/page.tsx      → /dashboard/treatment-types
```

The literal `dashboard/` folder nested **inside** the `(dashboard)` route group
is the source of the deep URL prefix.

### 2.2 Target

Rename the route group to `(app)` (the wider name fits — not every authed page
is a "dashboard"), then **delete the literal `dashboard/` segment** and lift its
children up to the route-group root. The `/dashboard` URL is preserved as the
landing/home so existing post-login redirects keep working.

```text
apps/web/src/app/
├── (marketing)/                  ← unchanged
├── (auth)/                       ← unchanged
└── (app)/                        ← renamed from (dashboard)
    ├── layout.tsx                ← unchanged behavior; same shared shell
    ├── dashboard/page.tsx        → /dashboard           (home / landing)
    ├── calendar/page.tsx         → /calendar
    ├── treatment-types/page.tsx  → /treatment-types
    └── patients/
        ├── page.tsx              → /patients
        ├── new/page.tsx          → /patients/new
        └── [id]/page.tsx         → /patients/[id]
```

The `*PageClient` / `*.module.css` co-located siblings move with each page.
The "SPA inside Next.js" rule (Constitution VII) is preserved unchanged: every
moved `page.tsx` stays a thin Server Component shell that owns only `metadata`
and renders its existing `*PageClient`.

### 2.3 Middleware (`apps/web/src/middleware.ts`)

The current matcher protects `/dashboard/:path*`. After flattening, the protected
set spans multiple top-level segments. To keep this list in one place:

```ts
// apps/web/src/lib/routes.ts  (new, shared by middleware + nav links)
export const APP_ROUTE_SEGMENTS = ['dashboard', 'calendar', 'patients', 'treatment-types'] as const;

export const HOME_PATH = '/dashboard'; // post-login landing
export const LOGIN_PATH = '/login';
export const GUEST_PATHS = ['/login', '/signup', '/forgot-password'] as const;
```

`middleware.ts` then iterates `APP_ROUTE_SEGMENTS` to decide protection, and the
exported Next.js `config.matcher` lists `${seg}/:path*` for each segment.
**Adding a future authenticated route is a one-line change in `routes.ts`.**

The existing refresh-cookie heuristic (presence ⇒ likely-authenticated) is kept
verbatim — auth verification still happens client-side via `useCurrentUser`.

### 2.4 Internal link audit

The grep already shows the files referencing `/dashboard/…` literals
(`PatientsPageClient`, `NewPatientPageClient`, `PatientDetailPageClient`,
`PatientTable`, `PatientProfile`, `PatientForm`, `middleware.ts`). The refactor
rewrites every such `href`/`router.push` to the flattened path. The
`SiteHeader` nav (if it gains in-app links) and `useCurrentUser`'s post-login
redirect both source their paths from `routes.ts`.

### 2.5 Cypress migration

Every spec that visits `/dashboard/…` must be updated in the same change
(`patients-crud`, `calendar-renders`, `appointment-lifecycle`,
`new-patient-and-appointment`, `existing-patient-appointment`, `signup-login`,
`global-header`). This is a mechanical sed-style rewrite, but it is in-scope for
M6 and listed explicitly in the task plan so the suite stays green at every
commit.

### 2.6 Breaking-change implications

This is an internal URL change before public launch — no SEO impact, no
external bookmarks to preserve. No HTTP 301 redirects are added. The `dashboard`
landing route is preserved at `/dashboard` so the `LOGIN_PATH → HOME_PATH`
redirect in `useCurrentUser` and middleware is a no-op change.

---

## 3. Area 2 — Global patient search

### 3.1 Behavior

A combobox in the `SiteHeader`, visible only to authenticated practitioners:

1. Practitioner types ≥ 2 characters → debounced (250 ms) request fires.
2. Server returns up to 8 patients matching name or phone (the existing M3
   `GET /patients?q=…&pageSize=8` already supports this).
3. Results render in a listbox below the input; arrow keys navigate, Enter or
   click navigates to `/patients/[id]`, Escape closes.
4. The header version is compact (icon-collapse on mobile expands to a modal).

### 3.2 Component shape

```text
apps/web/src/components/GlobalPatientSearch/
├── GlobalPatientSearch.tsx            "use client" — owns input + open state
├── GlobalPatientSearch.module.css
├── GlobalPatientSearchResults.tsx     "use client" — listbox; one file per component
└── GlobalPatientSearchResults.module.css
```

- Auth gating: `SiteHeader` renders `<GlobalPatientSearch />` only when
  `useCurrentUser` resolves a user. (Matches the existing auth-aware action
  slot pattern from M2.)
- Data: `useQuery(['patients', 'search', q], () => fetchWithAuth(\`/patients?q=\${encodeURIComponent(q)}&pageSize=8\`), { enabled: q.length >= 2, staleTime: 30_000 })`.
React Query only — no `useEffect` for fetching (Constitution VII).
- Debounce: a small reusable hook `useDebouncedValue<T>(value, ms)` in
  `apps/web/src/lib/useDebouncedValue.ts`. The hook is a glue primitive (it
  owns a `useEffect` + `setTimeout`); it has no pure-logic counterpart in
  `packages/utils` because there is nothing branching to test outside React.
- Accessibility: WAI-ARIA combobox pattern — `role="combobox"`, `aria-expanded`,
  `aria-controls`, `aria-activedescendant`; results `role="listbox"` with
  `role="option"` children; `data-testid="global-patient-search"` and
  `data-testid="global-patient-search-result"` for Cypress.
- Reuses the M3 endpoint as-is. **No backend changes.**

### 3.3 SiteHeader integration

`SiteHeader` is already a client component. Insert `<GlobalPatientSearch />`
between the nav links and the auth-aware action slot, gated by the same
`useCurrentUser` resolution that drives the avatar. On routes where the user
is unauthenticated (e.g. `/login`), the search renders nothing — header stays
clean.

---

## 4. Area 3 — Calendar modal patient link

### 4.1 Today

`apps/web/src/features/appointments/components/AppointmentModal/AppointmentModal.tsx`
opens on calendar event click (edit mode) and on calendar date-select
(create mode). In edit mode it shows the patient name as plain text.

### 4.2 Change

In edit mode, render the patient name as a Next.js `<Link href={\`/patients/\${patientId}\`}>`(flattened
URL from §2). Clicking closes the modal and navigates to the profile. The
modal already has the`patientId` in its loaded appointment, so no new data
fetching is needed. Style with an existing link CSS Module class — no new tokens.

In create mode no link is shown (the patient is being chosen).

### 4.3 Tests

Covered by `appointment-lifecycle.cy.ts` extension (one new assertion: clicking
the patient name in the edit-mode modal lands on `/patients/[id]`) plus a small
unit-style render assertion in the existing `AppointmentModal` Cypress flow.
No new utils, no new endpoint.

---

## 5. Area 4 — Core clinical workflow on the patient profile

### 5.1 Patient Appointment History (4a)

A new read-only section on `PatientProfile` listing the patient's appointments
in reverse-chronological order.

- **API**: reuses `GET /appointments?patientId=:id` (M5).
- **Hook**: `usePatientAppointmentHistory(patientId)` in
  `apps/web/src/features/patients/api/usePatientAppointmentHistory.ts` —
  a React Query wrapper around `useAppointments` configured with a wide date
  window and `patientId` filter (or a thin dedicated query if the existing
  hook does not accept "all history"; choose at implementation time —
  the contract endpoint accepts `patientId` and a windowed query already).
- **Component**: `PatientAppointmentHistory` in
  `apps/web/src/features/patients/components/PatientAppointmentHistory/` —
  one component per file; each row shows date, treatment-type color tag,
  status tag, and a slot for "Add SOAP Note" / "View SOAP Note" (see §5.2).
- No new entities; no new endpoints.

### 5.2 SOAP Notes (4b)

The only new NestJS module in M6. Persists structured treatment notes attached
to a patient and optionally to a specific appointment.

#### Data model (already in `data-model.md` §SoapNote)

- `SoapNote` Prisma model: `id`, `patientId` (FK), `appointmentId` (nullable
  unique FK — enforces one note per appointment), `authorId` (FK → User),
  `subjective`, `objective`, `assessment`, `plan`, `createdAt`, `updatedAt`.
- Tenant scoping: SoapNote is reached via `patientId`; `clinicId` is enforced
  by the tenant Prisma extension (auto-applied filter on `patient.clinicId`).
  Cross-clinic appointment linkage rejected in the service.
- Migration: add `SoapNote` model, generate migration, update the seed to
  attach one example note to a seeded appointment so the patient profile is
  non-empty in dev.

#### Pure logic — `packages/utils/src/soap/validateSoap.ts`

```ts
export interface SoapInput {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export interface SoapValidationError {
  field: keyof SoapInput;
  code: 'empty' | 'too_long';
}

export interface SoapValidationResult {
  ok: boolean;
  trimmed: SoapInput;
  errors: SoapValidationError[];
}

export function validateSoap(input: SoapInput, maxLen?: number): SoapValidationResult;
```

- Pure (no I/O, no `Date.now()`); reused by the Zod schema's `.transform`/`.refine`
  step on the API side and by the React Hook Form resolver on the web side.
- Jest spec `validateSoap.test.ts` covers: empty/whitespace each field; trims
  preserving inner whitespace; respects max length; mixed errors aggregated.

#### Shared contract — `packages/shared/src/schemas/soap-note.ts`

```ts
export const soapNoteSectionsSchema = z.object({
  subjective: z.string().trim().min(1),
  objective: z.string().trim().min(1),
  assessment: z.string().trim().min(1),
  plan: z.string().trim().min(1),
});

export const createSoapNoteSchema = soapNoteSectionsSchema.extend({
  appointmentId: z.string().cuid().optional(),
});

export const updateSoapNoteSchema = soapNoteSectionsSchema.partial();

export const soapNoteResponseSchema = z.object({
  id: z.string().cuid(),
  patientId: z.string().cuid(),
  appointmentId: z.string().cuid().nullable(),
  authorId: z.string().cuid(),
  subjective: z.string(),
  objective: z.string(),
  assessment: z.string(),
  plan: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
```

Re-exported from `packages/shared/src/schemas/index.ts`. Types inferred via
`z.infer` — no hand-written DTO interfaces (Constitution IV).

#### API — `apps/api/src/soap-notes/`

Per `contracts/soap-notes.md`, one module:

- `GET /patients/:patientId/soap-notes` — list (most-recent-first).
- `GET /soap-notes/:id` — fetch one.
- `POST /patients/:patientId/soap-notes` — create (optional `appointmentId`).
- `PATCH /soap-notes/:id` — update SOAP sections (`createdAt` preserved).

`SoapNoteController` is route + DTO binding only. `SoapNoteService` holds:

- Cross-clinic appointment-link rejection (the referenced `appointmentId` must
  resolve under the same `clinicId` — the tenant Prisma extension already
  filters reads to clinic-scoped rows, so a foreign-clinic `appointmentId`
  resolves to nothing → service throws `ConflictException`).
- `409` when a SOAP note already exists for the requested `appointmentId`
  (DB-level `@unique` on `appointmentId` is the safety net; the service
  pre-checks for a nicer error).
- `authorId` resolved from `TenantContext`'s user.

The five required E2E assertions (auth, tenant isolation, DTO validation,
happy path, edge cases). Edge cases: one-per-appointment enforcement,
cross-clinic appointment rejection, empty SOAP sections rejected, update
preserves `createdAt`.

#### Frontend — `apps/web/src/features/soap-notes/`

```text
features/soap-notes/
├── api/useSoapNotes.ts                 React Query: list + create + update
├── components/
│   ├── SoapNoteForm/SoapNoteForm.tsx          "use client" — RHF + Zod resolver
│   ├── SoapNoteForm/SoapNoteForm.module.css
│   ├── SoapNoteList/SoapNoteList.tsx          read-only list on patient profile
│   ├── SoapNoteList/SoapNoteList.module.css
│   ├── SoapNoteItem/SoapNoteItem.tsx          one note (expand/collapse)
│   └── SoapNoteItem/SoapNoteItem.module.css
```

- The form opens in two contexts: (a) from a row in the appointment history
  list ("Add SOAP Note" for that appointment), in which case `appointmentId`
  is prefilled and locked; (b) from a "Add SOAP Note" button on the patient
  profile (no appointment), unlinked. Edit re-opens the same form with the
  saved values.
- All four SOAP sections are textareas; client-side validation via
  `soapNoteSectionsSchema` (the same Zod schema the API uses) — no duplicated
  rules (Constitution IV).

### 5.3 Attachments UI (4c)

The M3 task list ticked `AttachmentUploader` (T031) as complete and the
backend presign + list endpoints already exist (`contracts/patients.md`).
M6 finishes the UX:

- Wire `AttachmentUploader` into `PatientProfile` if it is not already
  mounted; add an `AttachmentList` component that calls
  `GET /patients/:id/attachments` and renders rows with filename, MIME icon,
  size, and a download link. Co-located CSS Modules per component.
- No backend changes; the work is component composition + a thin React Query
  hook (`usePatientAttachments`).
- The existing M3 Supertest spec already proves the API contract; M6 adds a
  Cypress assertion that an uploaded file appears in the list on reload.

---

## 6. Constitution Check (M6 re-evaluation)

| Principle                                   | Status  | M6-specific notes                                                                                                                                                                                                                                        |
| ------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I. Direct, Complete Code Output             | ✅ PASS | Process principle.                                                                                                                                                                                                                                       |
| II. Separation of Concerns (NON-NEGOTIABLE) | ✅ PASS | SOAP validation in `packages/utils/src/soap/validateSoap.ts`; routing constants in `apps/web/src/lib/routes.ts`; no inline date/business math in components.                                                                                             |
| III. SOLID & Simplicity                     | ✅ PASS | One `SoapNoteModule`; one component per file; no popover/combobox library — the global search uses a hand-rolled WAI-ARIA combobox; `const` only.                                                                                                        |
| IV. Type Safety (NON-NEGOTIABLE)            | ✅ PASS | All DTOs inferred from `packages/shared` Zod schemas (`soapNoteSectionsSchema` reused by API + form resolver); `APP_ROUTE_SEGMENTS` typed as `readonly tuple`; no `any`, no casts.                                                                       |
| V. Test-Backed Delivery (NON-NEGOTIABLE)    | ✅ PASS | `validateSoap.test.ts` (utils ≥ 80%); `soap-notes.e2e-spec.ts` with five assertions (api ≥ 75%); Cypress: `soap-note-form.cy.ts`, `global-patient-search.cy.ts`, `routing-flattening.cy.ts`, plus updates to existing specs hitting `/dashboard/…` URLs. |
| VI. Multi-Tenant Isolation                  | ✅ PASS | `SoapNoteService` uses `TenantContext`; cross-clinic appointment link rejected; tenant Prisma extension auto-filters by `patient.clinicId`.                                                                                                              |
| VII. Component & Styling Discipline         | ✅ PASS | Route group renamed (still `(app)`); every moved `page.tsx` stays a thin Server Component shell over a `*PageClient`; new components are co-located with `*.module.css`; pastel tokens reused; no inline styles, no CSS-in-JS.                           |
| Technology Stack & Project Structure        | ✅ PASS | No new deps for routing/search/modal-link (Next `Link` + native combobox); SOAP module slots into existing NestJS layout.                                                                                                                                |
| Development Workflow & Build Commands       | ✅ PASS | The final `pnpm turbo run build` gate (constitution v1.1.0) catches client-bundle drift introduced by any routing change.                                                                                                                                |

**Result**: No violations. Complexity Tracking remains empty.

---

## 7. Test plan (per area)

| Area                 | Layer 1 (Jest unit)                  | Layer 2 (Supertest E2E)                                 | Layer 3 (Cypress)                                                                                                                                                                                                                                                                                             |
| -------------------- | ------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Routing flattening | —                                    | —                                                       | Update all `/dashboard/…` specs; add `routing-flattening.cy.ts` covering: `/calendar`, `/patients`, `/patients/[id]`, `/treatment-types`, and `/dashboard` all load when authed; unauthenticated visit to each is redirected to `/login?next=…` (cookie-presence heuristic exercised against a fresh visitor) |
| 2 Global search      | —                                    | — (reuses M3 `patients.e2e-spec.ts`)                    | `global-patient-search.cy.ts` — type, see results, arrow-down + Enter navigates to `/patients/[id]`; Escape closes; ≤2 chars shows no listbox                                                                                                                                                                 |
| 3 Modal link         | —                                    | —                                                       | Extension to `appointment-lifecycle.cy.ts` — open edit modal, click patient name, land on `/patients/[id]`                                                                                                                                                                                                    |
| 4a History           | —                                    | — (M5 endpoint)                                         | Covered in `soap-note-form.cy.ts` setup (history list visible on the profile)                                                                                                                                                                                                                                 |
| 4b SOAP              | `validateSoap.test.ts` (utils ≥ 80%) | `soap-notes.e2e-spec.ts` (five assertions + edge cases) | `soap-note-form.cy.ts` — open form from appointment history, fill, save, reload, assert visible                                                                                                                                                                                                               |
| 4c Attachments       | —                                    | — (M3 endpoints)                                        | Extension to `patients-crud.cy.ts` — upload a file, reload, see it in the list                                                                                                                                                                                                                                |

**Aggregate gate**: `pnpm turbo run lint typecheck test test:e2e:api test:e2e:web build` green.

---

## 8. Implementation order (dependency-ordered)

The task list in `tasks.md` Phase 7 (T119+) follows this order. At a high level:

1. **Story setup** — add the SoapNote Prisma model + migration + seed; create
   `apps/web/src/lib/routes.ts` (the shared route constants).
2. **Tests first** (Constitution V) — `validateSoap.test.ts`; `soap-notes.e2e-spec.ts`;
   `soap-note-form.cy.ts`; `global-patient-search.cy.ts`; `routing-flattening.cy.ts`;
   updates to every existing Cypress spec referencing `/dashboard/…`. All red.
3. **Pure logic** — `validateSoap` in `packages/utils`; `soapNoteSectionsSchema`
   in `packages/shared`.
4. **Routing flattening** — rename `(dashboard) → (app)`, delete the inner
   `dashboard/` segment, lift children, update `middleware.ts` + every
   internal `/dashboard/…` reference (use `apps/web/src/lib/routes.ts`).
5. **API — SOAP module** — `SoapNoteService` + `SoapNoteController` +
   `SoapNoteModule` (registered in `app.module.ts`); DTOs via `createZodDto`.
6. **Frontend — SOAP** — `useSoapNotes` hook; `SoapNoteForm`, `SoapNoteItem`,
   `SoapNoteList` components.
7. **Frontend — patient profile enrichment** —
   `PatientAppointmentHistory` (reuses M5 list); `AttachmentList` + finish
   `AttachmentUploader` wiring on `PatientProfile`.
8. **Frontend — global search** — `useDebouncedValue` hook;
   `GlobalPatientSearch` + `GlobalPatientSearchResults`; mount in `SiteHeader`
   under the `useCurrentUser` auth gate.
9. **Frontend — appointment modal link** — `<Link>` to `/patients/[id]` in
   `AppointmentModal` (edit mode).
10. **Verification** — `typecheck → unit → api e2e → web e2e → build`.

---

## 9. Definition of Done (M6)

A milestone-level Definition of Done in addition to the constitution gates:

1. `pnpm turbo run typecheck` — zero errors; no `any`, no casts introduced.
2. `pnpm turbo run test` green; `packages/utils` coverage ≥ 80% (includes
   `validateSoap`).
3. `pnpm --filter api test:e2e` green; `soap-notes.e2e-spec.ts` proves the
   five required assertions; `apps/api` coverage ≥ 75%.
4. `pnpm --filter web test:e2e` green; every spec that previously hit
   `/dashboard/…` now hits the flat URL and passes; new specs
   `soap-note-form.cy.ts`, `global-patient-search.cy.ts`, and
   `routing-flattening.cy.ts` pass.
5. `pnpm turbo run build` succeeds.
6. Manual smoke (see `quickstart.md`): an authenticated practitioner can
   search for a patient from the header, click into the profile, see
   appointment history, add a SOAP note from an appointment row, upload an
   attachment, and reach the patient profile by clicking the patient name in
   the calendar's appointment modal — all using the new flat URLs.
