# Phase 0 — Research & Decisions: Dashboard UI

**Feature**: 003-dashboard-ui | **Date**: 2026-06-02

This phase resolves every unknown raised by converting the `design/` prototype into a
constitution-compliant, data-backed Next.js feature. Each decision below removes a
"NEEDS CLARIFICATION" from the Technical Context in `plan.md`.

---

## D1. Data-source gap — what the design shows vs. what M8 serves (KEY DECISION)

**Unknown**: The Heartwood design renders many tiles, but the M8 dashboard backend
(`contracts/dashboard.md` in feature 001) exposes only three endpoints:
`/dashboard/metrics`, `/dashboard/agenda`, `/dashboard/activity`.

**Per-widget mapping** (full version in `contracts/data-bindings.md`):

| Design tile / value                        | M8 source                                                                    | Status                           |
| ------------------------------------------ | ---------------------------------------------------------------------------- | -------------------------------- |
| Hero greeting, weekday, date               | client clock + locale formatter                                              | ✅ no backend                    |
| Today's Snapshot (agenda list)             | `GET /dashboard/agenda`                                                      | ✅ backed                        |
| Active Patients (count)                    | `GET /dashboard/metrics.activePatients`                                      | ✅ backed                        |
| Treatments — week / month (counts)         | `metrics.appointmentsThisWeek/Month`                                         | ✅ backed (relabel)              |
| Hero summary "N appts / M SOAP today"      | agenda length + `metrics.soapNotesThisMonth` (today's SOAP needs derivation) | ⚠️ partial                       |
| Active Patients delta (+5%)                | — (no trend in M8)                                                           | ❌ gap                           |
| New vs Returning split                     | — (not in metrics)                                                           | ❌ gap                           |
| Treatments delta + sparkline (time-series) | — (M8 explicitly excludes trends)                                            | ❌ gap                           |
| Monthly Revenue (actual/expected/spark)    | — (revenue is invoicing = M10)                                               | ❌ gap                           |
| Treatment Mix donut (% per type)           | — (no per-type aggregation in M8)                                            | ❌ gap                           |
| Action Items — Missing SOAP notes          | — (derivable; not an M8 endpoint)                                            | ❌ gap                           |
| Action Items — Needs next appointment      | — (not in M8)                                                                | ❌ gap                           |
| Birthdays this week                        | — (needs Patient.dateOfBirth endpoint)                                       | ❌ gap                           |
| Follow-ups Needed (no visit 3+ mo)         | — (not in M8)                                                                | ❌ gap                           |
| Recent Activity feed                       | `GET /dashboard/activity` (design B omits the tile)                          | ⚠️ available, unused by design B |

**Decision**: Scope 003 as a **UI-layer feature wired to the existing M8 data only.**
The backed tiles (agenda + the metrics-driven KPIs) ship live. Every ❌-gap tile is
implemented as a **fully-styled component with a defined, non-deceptive placeholder
state** ("No data yet" / hidden behind a `dashboardWidgets` capability flag), never
fabricated numbers (FR-110). Each gap is logged as a backend delta for a future
**M8.1 dashboard-analytics** milestone (revenue, per-type mix, trends/deltas,
birthdays, follow-ups, action items), to be specified separately.

**Rationale**: The user's stated next step is "convert these JSX files into TSX,
integrate into the App Router, hook up the CSS" — a frontend slice. Inventing six new
aggregation endpoints (some depending on M10 invoicing that does not exist yet) would
balloon scope, violate the "single thin slice" discipline the master plan applies to
every milestone, and risk shipping fabricated medical/financial figures.

**Alternatives considered**:

- _Build all backend endpoints now_ — rejected: pulls invoicing (M10) and a new
  analytics surface into a UI feature; not a thin slice; revenue has no source model.
- _Drop the gap tiles from the design_ — rejected: loses design fidelity and the
  layout's visual balance; the maintainer should decide tile-by-tile, so we keep them
  as flagged placeholders that light up when M8.1 lands.

**Open question surfaced to the maintainer** (does not block this plan): confirm
whether gap tiles should ship as visible "coming soon" placeholders or be hidden until
M8.1. Default taken: hidden behind a capability flag, with the backed tiles always on.

---

## D2. Inline styles → CSS Modules

**Unknown**: The entire prototype styles via inline `style={{…}}` objects and a few
helper classes; the constitution mandates **CSS Modules only** (Principle VII), no
inline styles.

**Decision**: Move all static styling into co-located `[Name].module.css` files keyed
to the Heartwood tokens. Keep inline `style` **only** for genuinely dynamic, data-
derived values that cannot be a class (e.g. a sparkline path's computed `d`, a donut
segment's `stroke-dashoffset`, a per-row accent color from `treatmentType.color`,
staggered `animationDelay`). Dynamic color/length values are passed as **CSS custom
properties** on the element (`style={{ '--accent': color }}`) and consumed in the
module CSS, keeping the style attribute limited to data, not design.

**Rationale**: Honors Principle VII while accepting that SVG geometry and per-datum
colors are inherently runtime values. Tokens live in one place; the modules reference
`var(--terra)` etc.

**Alternatives**: keep inline styles (rejected — constitutional violation); Tailwind
(rejected — forbidden).

---

## D3. Design tokens — relationship to the existing M7.5 token set

**Unknown**: `clinic-tokens.css` defines a **new** warm palette (`--terra`, `--sage`,
`--canvas`, `--ink`, …). The master plan's M8 addendum assumed the existing M2/M7.5
token set (`--color-ink`, `--color-clay`, `--color-bone-soft`, `--font-serif`, …).

**Decision**: Adopt the Heartwood tokens as the **authenticated-app (dashboard) token
layer**, scoped under the dashboard root class (`.cm-root` → a real module/global
class), defined once in a dashboard-scoped tokens stylesheet. Reconcile naming with the
M7.5 convention where they overlap (document the crosswalk in `contracts/ui-components.md`).
The marketing surface keeps its M7.5 tokens unchanged. This supersedes the M8
addendum's "use the existing pastel palette" note (recorded in the 001 master-plan
addendum for 003).

**Rationale**: The design team's palette is the explicit, newer source of truth for the
dashboard; the marketing site is out of scope here. Scoping tokens under the dashboard
root prevents bleed into marketing pages.

---

## D4. Fonts — Bricolage Grotesque + Hanken Grotesk via `next/font`

**Unknown**: The tokens reference `"Bricolage Grotesque"` (display) and `"Hanken
Grotesk"` (UI). The prototype assumes they are simply available.

**Decision**: Load both with `next/font/google` (self-hosted, no layout shift),
exposing CSS variables (`--font-display`, `--font-ui`) wired to the token names, scoped
to the dashboard. Follow the M7.5 `next/font` pattern already established for the
marketing fonts.

**Rationale**: Avoids FOUT/CLS and the `node:`/network pitfalls of ad-hoc font loading;
matches the build-gate lesson (Principle / Definition of Done §3). No new runtime dep.

---

## D5. One-component-per-file — splitting the primitives bundle

**Unknown**: `clinic-primitives.jsx` defines ~10 components/hooks in one file and
exports via `Object.assign(window, …)`; `dashboard-b.jsx` references `SectionHead`,
`ActionGroup`, `Legend` that are **never defined**. The constitution requires exactly
one component per `.tsx` file and forbids globals.

**Decision**: Each primitive becomes its own file under
`apps/web/src/features/dashboard/components/` (or a shared `components/charts/`),
exported via normal ES modules. Author the three missing components (`SectionHead`,
`ActionGroup`, `Legend`) from their call sites; props inferred in
`contracts/ui-components.md`. Pure, non-component helpers (`cssVar`, the count-up math,
sparkline point math, donut segment math) move to `packages/utils` (Principle II) with
Jest tests; `useCountUp` stays a hook in the web app (it touches `requestAnimationFrame`).

**Rationale**: Satisfies one-file-per-component + Separation of Concerns; turns the
chart geometry into unit-testable pure functions.

---

## D6. Charts SSR / hydration safety

**Unknown**: `Sparkline` uses `Math.random()` for the gradient id and reads
`getTotalLength()`; `cssVar` calls `getComputedStyle`; several primitives flip a
mount-only `useState` to drive the entrance transition. Under Next.js SSR these risk
hydration mismatches and server-side `document`/`window` access.

**Decision**:

- Replace `Math.random()` ids with React `useId()` (stable across SSR/CSR).
- Compute sparkline/donut geometry from props with **pure math** (no
  `getTotalLength()` needed for the path `d`; use a fixed/derived dash length, or read
  length in `useEffect` for the draw animation only, guarded to client).
- `cssVar`/`getComputedStyle` only ever run in effects/event handlers (client), never
  during render; segment colors come from props/tokens, not computed reads, at render
  time.
- All these components are part of the dashboard client subtree (`"use client"`); the
  page shell stays a thin Server Component (Principle VII).

**Rationale**: Eliminates the known hydration-mismatch and `node:`/`document`-on-server
classes of bugs that only the production build catches (Definition of Done §3).

---

## D7. Appointment status vocabulary mapping

**Unknown**: Design chips use `"Confirmed" | "Checked in" | "Pending"`; the backend
enum is `SCHEDULED | CONFIRMED | COMPLETED | CANCELLED | NO_SHOW` (per M5/M8). They do
not align.

**Decision**: Define a single pure mapping `appointmentStatusToChip(status)` in
`packages/utils` returning `{ tone, labelKey }`, with `labelKey` resolved through i18n.
Map: `SCHEDULED → pending/neutral`, `CONFIRMED → confirmed`, `COMPLETED → done`,
`CANCELLED`/`NO_SHOW` never reach the agenda (excluded by the endpoint). "Checked in"
has no backend source and is dropped until a check-in state exists.

**Rationale**: No inline branching in JSX (Principle II); one source of truth; honors
the backend's actual enum.

---

## D8. Motion + count-up under reduced-motion

**Unknown**: Entrance (`cm-rise`/`cm-fade`), sparkline draw, donut sweep, and
`useCountUp` all animate unconditionally; the design CSS disables only `cm-rise`/
`cm-fade` under `prefers-reduced-motion`.

**Decision**: Gate **all** motion — including the chart draws and `useCountUp` — on
`prefers-reduced-motion`. `useCountUp` returns the final value immediately when reduced
motion is set (it already has a safety timeout; add an early-out). Extend the
reduced-motion media query in the dashboard CSS to cover the chart animations.

**Rationale**: FR-108 / SC-004; accessibility commitment; the existing handoff only
partially covers this.

---

## D9. Data fetching — React Query only, per widget

**Unknown**: The prototype reads a synchronous `window.CLINIC` global.

**Decision**: Three React Query hooks (`useDashboardMetrics`, `useDashboardAgenda`,
`useDashboardActivity`) call the same-origin `/api` proxy (CLAUDE.md §8) against the M8
endpoints, validated by the shared Zod response schemas. Each widget consumes its own
hook so loading/error states are independent (FR-104). No Server Components / Server
Actions for dashboard data (Principle VII).

**Rationale**: Matches the constitution's "dashboard data fetching is React Query ONLY"
rule and the M8 addendum.

---

## D10. Testing approach

**Decision**:

- **Utils (Jest)**: pure chart math (`sparklinePoints`, `donutSegments`,
  `progressFraction`, `splitBarPercents`), `appointmentStatusToChip`, count-up easing.
  Edge cases: single data point, all-equal data (flat line), zero total (donut/split),
  value > max (progress clamps to 1), empty arrays.
- **Web (Cypress)**: `dashboard.cy.ts` (renders, per-widget skeleton observable via
  `cy.intercept` delay, empty-state); `dashboard-quick-actions.cy.ts` (each nav/action
  routes correctly); `dashboard-rtl-motion.cy.ts` (he-locale mirrors; reduced-motion
  shows final state). No snapshot tests (Principle V).
- **A11y**: axe assertion within the render spec.

**Rationale**: Principle V obligations for the layers this feature touches (utils +
web). No new API endpoints are introduced by 003, so API E2E stays owned by M8.

---

## Summary of resolutions

All Technical Context unknowns are resolved: scope is a UI slice on M8 data (D1);
styling moves to CSS Modules + dashboard-scoped Heartwood tokens (D2, D3); fonts via
`next/font` (D4); primitives split one-per-file with pure math extracted to utils (D5);
charts made SSR/hydration-safe (D6); status mapping centralized (D7); motion fully
reduced-motion-gated (D8); data via React Query against M8 (D9); tests per D10. No new
runtime dependencies. No new persistent entities.
