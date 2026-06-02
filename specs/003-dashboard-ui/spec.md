# Feature Specification: Dashboard UI (Heartwood "Bento" redesign)

**Feature Branch**: `003-dashboard-ui` _(directory label; branches are managed manually — see plan.md)_

**Created**: 2026-06-02

**Status**: Draft

**Input**: Design-team handoff (`design/`) — the "Heartwood Holistic / Direction B
(Bento)" prototype: a warm, earthy, animated control-center layout for the
authenticated landing page at `/dashboard`. This feature is the **frontend
implementation** of that design, replacing the placeholder/baseline dashboard UI
with the bento layout, wired to live clinic data.

## Context & Relationship to Existing Work

The dashboard's **read-aggregation backend** is already specified as Milestone 8
(M8) in the master plan (`specs/001-clinic-management-platform/plan.md`, "Addendum:
Milestone 8 — Clinic Dashboard") with endpoint contracts in
`specs/001-clinic-management-platform/contracts/dashboard.md`
(`GET /dashboard/metrics`, `/dashboard/agenda`, `/dashboard/activity`).

This feature (003) is the **UI layer** delivered on top of that backend. It does not
re-specify the M8 endpoints. Where the new design needs data the M8 contract does
**not** provide (revenue, treatment-mix, birthdays, follow-ups, action items, KPI
deltas/sparklines), this spec marks the surface as data-gapped and defers the data
source — see `research.md` for the resolution and `contracts/data-bindings.md` for the
per-widget mapping.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Glanceable clinical control center (Priority: P1)

After signing in, a practitioner lands on `/dashboard` and immediately sees a warm,
calm overview of their day: a greeting hero, the day's appointment list, and the
headline counts that describe clinic health — without navigating anywhere else.

**Why this priority**: `/dashboard` is the post-login landing route (`HOME_PATH`).
Today it shows only placeholder/baseline content. The day's agenda + headline counts
are the single highest-value glance for a practitioner starting their day, and they
are fully backed by the existing M8 endpoints.

**Independent Test**: Sign in as a practitioner with seeded appointments and patients;
confirm the hero greeting renders, the "Today's Snapshot" agenda lists today's
appointments in time order, and the headline counts (active patients, treatments this
week/month) render with live numbers — each with its own loading skeleton and inline
error/retry.

**Acceptance Scenarios**:

1. **Given** an authenticated practitioner, **When** they land on `/dashboard`, **Then** the hero shows today's weekday/date and a greeting, and the bento grid renders.
2. **Given** the clinic has appointments today, **When** the agenda widget loads, **Then** appointments appear ordered by start time, each with patient, treatment type, time, duration, and a status chip; cancelled/no-show appointments are excluded.
3. **Given** the clinic has patients and appointments, **When** the KPI tiles load, **Then** Active Patients and Treatments (week/month) show live counts from `GET /dashboard/metrics`.
4. **Given** any single widget's API call fails, **Then** only that widget shows an inline error with a retry control; the other widgets still render their data.
5. **Given** a widget is still loading, **Then** that widget shows a skeleton placeholder (not a blank tile and not a full-page spinner).
6. **Given** an empty clinic (no patients/appointments), **Then** counts render `0` and the agenda shows a calm empty state — never `null`, never an error.

---

### User Story 2 - Quick actions to the most-used flows (Priority: P2)

From the dashboard, the practitioner jumps straight into the actions they reach for
most — booking an appointment, adding a patient, generating an invoice — via the hero
quick-action buttons and the top navigation.

**Why this priority**: Navigation shortcuts make the landing page actionable. They are
pure routing (no mutations on this page), so they are low-risk and depend only on
routes that already exist from M3/M5 (and M10 for invoicing).

**Independent Test**: Click each quick-action button and each nav item; assert the URL
changes to the expected route.

**Acceptance Scenarios**:

1. **Given** the dashboard, **When** the practitioner clicks "New Appointment", **Then** they navigate to the calendar's new-appointment flow.
2. **Given** the dashboard, **When** they click "Add Patient", **Then** they navigate to the new-patient route.
3. **Given** the dashboard, **When** they click a top-nav item (Dashboard, Calendar, Patients, Treatment Types), **Then** they navigate to that route and the active item is visually indicated.
4. **Given** a quick action whose destination route does not yet exist (e.g. Generate Invoice before M10), **Then** the action is rendered per the data-bindings contract's resolution (hidden or disabled) rather than linking to a 404.

---

### User Story 3 - Faithful, accessible, localized visual system (Priority: P2)

The dashboard matches the Heartwood design (warm tokens, display/UI type pairing,
gentle entrance motion) while honoring the project's accessibility, i18n/RTL, and
reduced-motion commitments.

**Why this priority**: Visual fidelity is the explicit purpose of the handoff, but it
must not regress the constitution's styling discipline, the M7 i18n/RTL guarantees, or
accessibility. This is a quality gate on US1/US2, not independently shippable value.

**Independent Test**: Toggle `prefers-reduced-motion` and confirm entrance/draw
animations are disabled; switch locale to `he` and confirm the layout mirrors (RTL) and
all labels/numbers/dates are localized; run an axe pass with no serious violations.

**Acceptance Scenarios**:

1. **Given** `prefers-reduced-motion: reduce`, **Then** rise/fade/draw/count-up animations do not play and content is shown in its final state.
2. **Given** the `he` locale, **Then** all dashboard labels come from translation keys (no English string literals), numbers/dates use the locale formatter, and the bento grid mirrors correctly under `dir="rtl"`.
3. **Given** keyboard navigation, **Then** every interactive element (nav, quick actions, agenda rows, retry buttons) is reachable and has a visible focus ring.
4. **Given** the charts (sparkline, donut, progress ring, split bar), **Then** each exposes an accessible text alternative for its value (not conveyed by color alone).

---

### Edge Cases

- **No data source yet** — tiles whose data the M8 backend does not serve must render a defined, non-deceptive state (placeholder/"coming soon" or hidden), never fabricated numbers. Resolved per `contracts/data-bindings.md`.
- **Status vocabulary mismatch** — the design's chips ("Confirmed", "Checked in", "Pending") do not map 1:1 to the backend appointment-status enum (`SCHEDULED | CONFIRMED | COMPLETED | CANCELLED | NO_SHOW`). A single mapping must be defined and applied (no inline mapping in JSX).
- **SSR/hydration** — chart helpers that read the DOM (`getComputedStyle`, `getTotalLength`) and any random id generation must not cause hydration mismatches.
- **Long content** — the agenda and list tiles must scroll within their tile (the design uses internal scroll panels) rather than growing the page unbounded.
- **Slow network** — each widget independently shows a skeleton, then content or an inline retry.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-101**: The `/dashboard` route MUST render the Heartwood bento layout: a top navigation bar, a greeting hero band, and the tile grid, replacing the current placeholder/baseline dashboard content.
- **FR-102**: The "Today's Snapshot" agenda tile MUST display today's appointments from `GET /dashboard/agenda`, ordered by start time, each showing patient name, treatment type, time, duration, and a status chip; cancelled and no-show appointments MUST be excluded.
- **FR-103**: The headline KPI tiles MUST display live values from `GET /dashboard/metrics` (active patients; appointments this week / this month). Derived display labels (e.g. "Treatments") MUST map to defined metric fields.
- **FR-104**: Each data-backed widget MUST own its own React Query request, loading skeleton, empty state, and inline error/retry — a failure in one widget MUST NOT blank another.
- **FR-105**: Quick-action buttons and top-nav items MUST be navigation only (no mutations on the dashboard) and MUST route to existing application routes.
- **FR-106**: All user-facing text MUST be rendered through translation keys (`he` + `en`), and all numbers/dates through the locale formatter; no hardcoded English string literals in the dashboard components.
- **FR-107**: The layout MUST mirror correctly under `dir="rtl"` using CSS logical properties (no physical left/right that breaks RTL).
- **FR-108**: All entrance and chart animations MUST be disabled under `prefers-reduced-motion: reduce`, with content shown in its final state.
- **FR-109**: Charts (sparkline, donut, progress ring, split bar) MUST convey their values with an accessible text alternative and MUST render deterministically on the server and client (no hydration mismatch).
- **FR-110**: Widgets whose data is not provided by the M8 backend MUST render a defined non-deceptive state per `contracts/data-bindings.md`; the dashboard MUST NOT display fabricated/mock values in production.
- **FR-111**: All styling MUST use CSS Modules with the Heartwood design tokens; inline styles, Tailwind, and CSS-in-JS are forbidden. Each component MUST live in its own file with co-located `*.module.css`.

### Key Entities

This feature introduces **no new persistent entities**. It consumes existing
clinic-scoped read models exposed by the M8 dashboard endpoints (Patient,
Appointment, TreatmentType, SoapNote — all already tenant-scoped). The client-side
view-models it shapes are documented in `data-model.md`.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A practitioner landing on `/dashboard` sees today's agenda and headline counts populated from live data within one page load, with per-widget skeletons during fetch.
- **SC-002**: 100% of dashboard user-facing strings resolve from `he`/`en` message catalogs (zero hardcoded literals), verified by the i18n lint/grep gate established in M7.
- **SC-003**: The dashboard passes an automated accessibility check (axe) with no serious/critical violations and is fully keyboard-operable.
- **SC-004**: With `prefers-reduced-motion: reduce`, no animation plays; the layout renders identically in final state in both `en` (LTR) and `he` (RTL).
- **SC-005**: All three Definition-of-Done gates pass: `pnpm turbo run typecheck`, the feature's Cypress flows + util unit tests, and `pnpm turbo run build`.
- **SC-006**: No widget renders fabricated data; every tile is either wired to a real endpoint or shows its defined placeholder/hidden state.

## Assumptions

- The M8 dashboard backend (`/dashboard/metrics`, `/agenda`, `/activity`) is available
  (or lands alongside this UI). 003 does not re-implement it.
- M7 (i18n/RTL) and M7.5 (design-system foundation) infrastructure is in place; this
  feature adds its tokens/keys within those systems.
- Branch creation/switching is performed manually by the maintainer; this spec and
  plan live under `specs/003-dashboard-ui/` regardless of the current Git branch.
