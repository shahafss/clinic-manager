# Implementation Plan: Calendar Page UI/UX Overhaul (Heartwood)

**Branch**: `refactor-to-tailwind` (user manages Git manually — no branch/commit automation) | **Date**: 2026-06-11 | **Spec**: _design-driven feature — no `spec.md`; source of truth is the high-fidelity prototype in_ `specs/008-calendar-redesign/reference-design/`

**Input**: Claude Design prototype (`Calendar.html`, `cal-core.jsx`, `cal-views.jsx`) + existing FullCalendar implementation under `apps/web/src/features/calendar/`.

---

## Summary

Re-skin the authenticated Calendar page to the Heartwood prototype **without
adopting the prototype's hand-rolled grid engine**. We keep our production
`FullCalendar` (timeGrid) instance and **all** existing data fetching, React
Query hooks, and appointment business logic in
[CalendarPageClient.tsx](apps/web/src/app/[locale]/(app)/calendar/CalendarPageClient.tsx).
We extract only the prototype's _visual language_ — toolbar grammar, event-block
styling, now-indicator, grid borders/shading, and the mobile Agenda↔Columns
toggle — and re-express every color, type, spacing, radius, and shadow value as a
**Heartwood design-system token** (Tailwind utility or CSS custom property). No
arbitrary hex codes, no standalone palette values.

Work is concentrated in five existing files plus a small set of new, single-
responsibility components:

| Area | File | Change |
| --- | --- | --- |
| Toolbar | `CalendarViewToolbar.tsx` | Rebuild to prototype grammar (title/subtitle block · pill prev/next · Today pill · segmented Day/Week toggle · circular `+`) |
| Event block | `CalendarEventBlock.tsx` | Re-skin: tinted bg + accent stripe + ink text + time/status row; container-query density |
| Grid chrome | `styles/vendor/fullcalendar.css` | Borders, column headers, today/weekend shading, slot lines, now-indicator dot |
| View shell | `CalendarView.tsx` | Surface FC `view.title` to toolbar; add mobile `weekMode` (agenda/columns) state |
| Agenda mode | `CalendarAgendaView.tsx` _(new)_ | Custom chronological week list, grouped by day, fed by the same `events` |
| Icons | `components/ui/icons/*` _(new)_ | `ChevronLeftIcon`, `ChevronRightIcon`, `PlusIcon`, `PinIcon` (existing convention) |

---

## Technical Context

**Language/Version**: TypeScript 5 (strict), React 18, Next.js 14 App Router.

**Primary Dependencies**: `@fullcalendar/react` + `@fullcalendar/timegrid` +
`@fullcalendar/interaction`, `next-intl` (he/en + RTL), `@tanstack/react-query`,
Tailwind CSS (Heartwood tokens via `tailwind.config.ts`).

**Storage**: N/A — **UI-only feature. No Prisma schema, DTO, or API change.**
Data continues to flow from `useAppointmentList` / `useTreatmentTypeList`.

**Testing**: Cypress E2E (`*.cy.ts`, co-located). No snapshot tests. Existing
calendar flows (create/view/edit/drag/resize/nav/view-toggle) must stay green;
new assertions cover the redesigned toolbar, event block, and the mobile
Agenda↔Columns toggle.

**Target Platform**: Web — desktop (≥1024px), tablet (~834px), mobile (≤640px).

**Project Type**: Web monorepo (`apps/web` frontend; no backend work this feature).

**Performance Goals**: No regression vs. current calendar; redesign is
CSS/markup only. Density decisions are CSS container-queries (no JS layout
measurement). Maintain 60fps drag/scroll.

**Constraints**:
- **Architecture boundary (NON-NEGOTIABLE):** FullCalendar stays the rendering &
  navigation engine. The prototype's `WeekView`/`DayView`/`MobileWeek*` React
  grids are **reference only** — not copied.
- **Token strictness (NON-NEGOTIABLE):** every extracted style maps to a
  Heartwood token (see `research.md` §Token Map). No raw hex, no `#RRGGBB`
  except per-event treatment colors (dynamic data, not design tokens) and pure
  `white` on terra fills.
- **Logic preservation:** zero changes to `CalendarPageClient` data flow,
  modal state machine, or React Query mutations.
- **RTL:** prototype is LTR; our calendar runs `dir="rtl"` for `he`. All new
  markup uses logical Tailwind utilities (`ms-*`/`me-*`/`text-start`/`ps-*`),
  never `left`/`right`.

**Scale/Scope**: ~5 touched files + ~5 new files. One route (`/calendar`).

---

## Constitution Check

_GATE: must pass before Phase 0 and re-checked after Phase 1 design._

| Principle | Status | Notes |
| --- | --- | --- |
| **I. Direct, Complete Code Output** | ✅ | Tasks emit complete files; no placeholders. |
| **II. Separation of Concerns** | ✅ | No date math / formatting inline in components. Reuse `@clinic/utils/date` (`fmtTime`-equivalents). Any new pure helpers (e.g. agenda day-grouping, treatment-color tinting) land in `packages/utils/`, unit-tested. The prototype's inline `tint()`/`ink()`/`fmtTime()` become tested utils, not inline component logic. |
| **III. SOLID & Simplicity** | ✅ | Re-skin existing components; one new view (`CalendarAgendaView`) with a single responsibility. No new abstraction layer over FullCalendar. |
| **IV. Type Safety** | ✅ | No `any`, no casts. Reuse `EventContentArg`, `schemas.AppointmentStatus`. Status→token map is a typed `Record<AppointmentStatus, …>`. |
| **V. Test-Backed Delivery** | ✅ | Cypress for the new UI flows; Jest for new utils. Feature is not "done" until §7 gates pass. |
| **VI. Multi-Tenant Isolation** | ✅ (N/A) | No API/service work; tenant scoping unchanged. |
| **VII. Component & Styling Discipline** | ✅ | **Tailwind utilities only** mapped to tokens; **no new `*.module.css`**. One component per `.tsx`. Dashboard stays Client Components + React-Query-only. FullCalendar's own DOM (unreachable by utilities) is themed in the single shared `styles/vendor/fullcalendar.css`. |

**Result: PASS** — no violations; Complexity Tracking table omitted.

> Styling note: the prototype's inline `style={{…}}` objects are a prototyping
> artifact and are explicitly forbidden in our codebase (§2 CLAUDE.md — "no
> inline styles"). The single permitted exception is the **dynamic per-event
> treatment color** (`backgroundColor`/accent stripe), which is runtime data,
> not a design decision — exactly as the current `CalendarEventBlock` already
> does via `style={{ backgroundColor: colorHex }}`.

---

## Project Structure

### Documentation (this feature)

```text
specs/008-calendar-redesign/
├── plan.md                      # This file (/speckit-plan output)
├── research.md                  # Phase 0 — token map + responsive strategy decisions
├── data-model.md                # Phase 1 — appointment→event view-model mapping (no schema)
├── quickstart.md                # Phase 1 — how to run & verify
├── contracts/
│   └── component-contracts.md    # Phase 1 — props/render contracts for touched components
├── reference-design/            # INPUT prototype (read-only; never imported)
│   ├── Calendar.html
│   ├── cal-core.jsx
│   └── cal-views.jsx
└── tasks.md                     # Phase 2 (/speckit-tasks — NOT created here)
```

### Source Code (repository root)

```text
apps/web/src/
├── app/[locale]/(app)/calendar/
│   ├── page.tsx                        # thin Server shell — UNCHANGED
│   ├── loading.tsx                     # skeleton — re-skin to match (optional)
│   └── CalendarPageClient.tsx          # data/logic owner — LOGIC UNCHANGED
├── features/calendar/
│   ├── components/
│   │   ├── CalendarView/CalendarView.tsx              # FC config + weekMode wiring
│   │   ├── CalendarViewToolbar/CalendarViewToolbar.tsx # rebuilt toolbar
│   │   ├── CalendarEventBlock/CalendarEventBlock.tsx    # re-skinned event block
│   │   ├── CalendarAgendaView/CalendarAgendaView.tsx    # NEW — mobile agenda list
│   │   └── CalendarWeekModeToggle/CalendarWeekModeToggle.tsx # NEW — Agenda↔Columns segmented control
│   └── hooks/useIsMobile.ts            # UNCHANGED
├── components/ui/icons/
│   ├── ChevronLeftIcon.tsx             # NEW (existing icon convention)
│   ├── ChevronRightIcon.tsx            # NEW
│   ├── PlusIcon.tsx                    # NEW
│   └── PinIcon.tsx                     # NEW
└── styles/vendor/fullcalendar.css      # grid chrome re-theme
packages/utils/src/
└── calendar/                           # NEW pure helpers (tint, status-token map input, agenda grouping) + Jest tests
```

**Structure Decision**: Reuse the established `features/calendar` layout and the
`components/ui/icons` convention. The only structural addition is two new
single-responsibility view components and a small `packages/utils/calendar`
helper module — consistent with Principle II (no inline logic in components).

---

## Architecture: how the prototype maps onto FullCalendar

The prototype builds three independent grids (`WeekView`, `DayView`,
`MobileWeekCombo`). FullCalendar already gives us week/day/3-day grids,
navigation, drag/resize, and the now-indicator. So the mapping is **visual, not
structural**:

| Prototype concept | Our realization |
| --- | --- |
| `Toolbar` (title/sub · prev/next · Today · Day/Week toggle · `+`) | Rebuilt `CalendarViewToolbar`, driven by FC API (`getApi().view.title`, `prev`/`next`/`today`/`changeView`). |
| `EventBlock` (tint bg, stripe, ink text, time+status) | `CalendarEventBlock` rendered via FC `eventContent`. |
| `NowLine` / faint now line | FC `nowIndicator` themed in `fullcalendar.css`. |
| `WeekView` 7-col grid + sticky day header + weekend shade + today tint | FC `timeGridWeek` themed in `fullcalendar.css`. |
| `DayView` grid (+ desktop summary rail) | FC `timeGridDay`. **Summary rail = out of scope / future** (see research.md — it duplicates data already in the agenda; flagged, not built). |
| `MobileWeekCombo` Columns mode (3-up scroll, 7 days) | FC `timeGridThreeDay` (existing mobile choice) — visible when `weekMode==='columns'`. |
| `MobileWeekCombo` Agenda mode (chronological week list) | **New** `CalendarAgendaView`, fed by the same `events`. |
| `density` (comfy 1.16) / `shadeWeekend` (locked on) | Hour-height token + weekend-shade CSS (no JS knob). |

### Mobile Agenda↔Columns — state model (the one genuinely new interaction)

FullCalendar stays mounted as the **single source of navigation + data window**
in every mode, so `datesSet → visibleWindow → useAppointmentList` keeps working
untouched. The toggle only swaps what is _visible_:

- New state in `CalendarView`: `weekMode: 'agenda' | 'columns'` (default
  `'agenda'`, matching the prototype's `initialWeekMode`). The
  `CalendarWeekModeToggle` segmented control renders **only when**
  `isMobile && currentView === 'week'`.
- **Columns mode** → FC view = `timeGridThreeDay`, FC visible.
- **Agenda mode** → FC view = `timeGridWeek` (kept mounted so its
  `activeStart`/`activeEnd` span the full 7-day window and the query fetches the
  week), FC **visually hidden** (`hidden`/`sr-only` wrapper), and
  `CalendarAgendaView` renders on top from the already-fetched `events` grouped
  by day across `[activeStart, activeEnd)`.
- Toolbar Prev/Next/Today always call the FC API → both modes navigate
  identically; the agenda re-derives from the new window.

This preserves **all** logic (Constraint: "Keep the Logic") while delivering the
prototype's mobile experience. Rationale and the rejected alternative
(unmounting FC in agenda mode) are in `research.md`.

---

## Phase 0 — Outline & Research

See [research.md](research.md). Resolves:

1. **Token Map** — exhaustive reference-value → Heartwood-token table (colors,
   type scale, spacing, radii, shadows). _The critical deliverable._
2. **Status color tokens** — replace the current raw-hex `STATUS_BG` with a
   typed token map. (`cal-data.js`, the prototype's authoritative
   `STATUS_COLORS`, is **absent** from the bundle → we propose a token palette
   and flag it for confirmation.)
3. **Event-block density** — reproduce the prototype's `tiny`/`small`
   height-thresholds with CSS container-queries (`container-type: size`) instead
   of JS pixel math, to satisfy Principle II.
4. **Mobile week strategy** — Agenda↔Columns via FC-kept-mounted (above);
   alternatives weighed.
5. **Now-indicator dot + label** — what's themeable on FC's
   `.fc-timegrid-now-indicator-*` DOM vs. dropped.
6. **RTL** — logical-property discipline for all extracted layout.

**Output**: `research.md` with every decision (Decision / Rationale /
Alternatives).

## Phase 1 — Design & Contracts

1. **[data-model.md](data-model.md)** — no DB entities. Documents the
   `AppointmentResponse → EventInput → CalendarEventBlock` view-model and the
   status→token mapping table. (`appointmentsToEvents` in `CalendarPageClient`
   stays the single mapping point.)
2. **[contracts/component-contracts.md](contracts/component-contracts.md)** —
   the UI contract: new/changed props for `CalendarViewToolbar`
   (`title`/`subtitle`/`isToday`), `CalendarWeekModeToggle`, `CalendarAgendaView`,
   and the FC `eventContent` render contract. Includes `data-cy` hooks for
   Cypress.
3. **[quickstart.md](quickstart.md)** — run/verify steps + the three §7 gates.
4. **Agent context** — update the plan pointer inside the `<!-- SPECKIT -->`
   markers in root `CLAUDE.md` to this plan.

**Output**: `data-model.md`, `contracts/component-contracts.md`, `quickstart.md`,
updated `CLAUDE.md`.

## Phase 2 — Task generation (handled by `/speckit-tasks`)

Not produced here. `/speckit-tasks` will decompose this plan into dependency-
ordered tasks roughly in this sequence:

1. Utils + tests (`packages/utils/calendar`: tint/status-input/agenda grouping).
2. Icon components.
3. `CalendarViewToolbar` rebuild + Cypress.
4. `CalendarEventBlock` re-skin + container-query CSS + Cypress.
5. `fullcalendar.css` grid chrome.
6. `CalendarWeekModeToggle` + `CalendarAgendaView` + `CalendarView` wiring + Cypress.
7. `loading.tsx` skeleton parity (optional).
8. Gates: typecheck → tests → `pnpm turbo run build`.

---

## Definition of Done (from constitution §7)

1. `pnpm turbo run typecheck` — zero errors.
2. Cypress calendar suite green (existing + new); new utils unit-tested.
3. `pnpm turbo run build` — succeeds (catches Next.js client/server boundary &
   bundling issues that typecheck/tests miss).

## Out of scope (flagged, not built)

- Desktop **day-view summary rail** (prototype `DayView` rail) — duplicates
  agenda data; revisit as a follow-up.
- Prototype mobile explorations `MobileWeekMicro` / `MobileWeekSwipe` /
  `MobileWeekStrip` — superseded by the chosen Combo (Agenda↔Columns).
- Self-hosting Bricolage/Hanken fonts (tracked separately in 006 research).
