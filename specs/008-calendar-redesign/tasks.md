---
description: 'Task list for the Calendar Page UI/UX Overhaul (Heartwood)'
---

# Tasks: Calendar Page UI/UX Overhaul (Heartwood)

**Input**: Design documents from `/specs/008-calendar-redesign/`

**Prerequisites**: plan.md ✅, research.md ✅, data-model.md ✅, contracts/component-contracts.md ✅, quickstart.md ✅
_(No `spec.md` — this is a design-driven feature; the prototype in `reference-design/` is the source of truth. User stories below are derived from the four redesign pillars in `plan.md`.)_

**Tests**: MANDATORY per Constitution Principle V. New pure utils get Jest unit tests; new/changed UI flows get co-located Cypress specs. No snapshot tests. No API work this feature (UI-only), so no Supertest tasks.

**Architecture guardrails (apply to EVERY task)**:
- Keep `FullCalendar` as the engine. Do **not** import or copy the prototype's `cal-*.jsx` grids.
- **No** changes to data fetching / React Query / modal logic in `CalendarPageClient.tsx`.
- Tailwind utilities mapped to Heartwood tokens only (research.md §1). No arbitrary hex; the **only** inline `style` permitted is the dynamic per-event treatment color.
- RTL: logical utilities (`ms/me/ps/pe/text-start`), never `left/right`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no incomplete dependencies)
- **[Story]**: US1–US4 (see phases)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Pure helpers + icons that the story phases consume. All different files → parallelizable.

- [x] T001 [P] Create `packages/utils/src/calendar/tintTreatmentColor.ts` — pure fn returning the prototype's tint string `color-mix(in srgb, ${hex} 15%, var(--surface))` for fills, plus a solid pass-through for the accent stripe; export from `packages/utils/src/calendar/index.ts` and the package barrel.
- [x] T002 [P] Create `packages/utils/src/calendar/groupEventsByDay.ts` — pure fn `groupEventsByDay(events, rangeStart, rangeEnd): Array<{ day: Date; events: EventInput[] }>`; chronological, includes empty days. No `any` (type the event shape it needs).
- [x] T003 [P] Jest tests `packages/utils/src/calendar/tintTreatmentColor.test.ts` — valid hex, short hex, edge/empty input.
- [x] T004 [P] Jest tests `packages/utils/src/calendar/groupEventsByDay.test.ts` — multi-day spread, empty days, single day, range boundaries, sort order.
- [x] T005 [P] Create icon `apps/web/src/components/ui/icons/ChevronLeftIcon.tsx` (path `M15 5l-7 7 7 7`, existing `SVGProps`+`size` convention).
- [x] T006 [P] Create icon `apps/web/src/components/ui/icons/ChevronRightIcon.tsx` (path `M9 5l7 7-7 7`).
- [x] T007 [P] Create icon `apps/web/src/components/ui/icons/PlusIcon.tsx` (path `M12 5v14M5 12h14`).
- [x] T008 [P] Create icon `apps/web/src/components/ui/icons/PinIcon.tsx` (path from `cal-core.jsx` `CAL_ICONS.pin`).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared design constants used by multiple stories. **⚠️ Complete before US1–US4.**

- [x] T009 Confirm/define the appointment-status → token map (research.md §2; prototype `cal-data.js` was absent). Create `apps/web/src/features/calendar/statusToken.ts` exporting `STATUS_TOKEN: Record<schemas.AppointmentStatus, string>` (CSS-var refs: SCHEDULED→`var(--mist)`, CONFIRMED→`var(--status-ok)`, COMPLETED→`var(--clay)`, CANCELLED→`var(--ink-3)`, NO_SHOW→`var(--status-warn)`). Exhaustive over the union, no cast.
- [x] T010 Add the missing UI strings to `he`/`en` i18n message catalogs for any new toolbar/agenda labels (e.g. agenda "visits", week-mode toggle "Agenda"/"Columns") under `calendar.*`.

**Checkpoint**: utils, icons, status tokens, and i18n keys ready.

---

## Phase 3: User Story 1 — Toolbar overhaul (Priority: P1) 🎯 MVP

**Goal**: Replace the toolbar with the prototype grammar — title/subtitle block · circular prev/next · Today pill (active = terra-soft) · segmented Day/Week toggle · circular terracotta `+`.

**Independent Test**: On `/calendar`, the toolbar shows the current range title + subtitle; prev/next/Today navigate; Day/Week toggle switches view and shows the active segment; `+` opens the create modal. All existing `data-cy` hooks still resolve.

- [x] T011 [US1] In `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, derive `title`/`subtitle`/`isToday` from the FC API inside `datesSet` (`getApi().view.title`, active range vs. today) and pass them to the toolbar. Keep forwarding `arg` to the parent `onDatesSet` (query-window contract unchanged).
- [x] T012 [US1] Rebuild `apps/web/src/features/calendar/components/CalendarViewToolbar/CalendarViewToolbar.tsx` per contracts §1: new props (`title`, `subtitle`, `isToday`); token-mapped Tailwind layout; icons from Phase 1; preserve all existing `data-cy` and add `calendar-toolbar-title`. No inline styles, RTL-safe.
- [x] T013 [US1] Update/extend Cypress spec `CalendarViewToolbar.cy.tsx` (co-located): asserts title/subtitle render, Today active state, view-toggle active state, `+` fires `onNewAppointment`, nav callbacks fire.

**Checkpoint**: Toolbar matches the prototype and all navigation/creation flows pass.

---

## Phase 4: User Story 2 — Event block redesign (Priority: P1)

**Goal**: Re-skin `CalendarEventBlock` (rendered via FC `eventContent`) to the prototype block — tinted fill + treatment accent stripe + ink text + `type · room` subtitle + time/status row; cancelled = faded + struck-through; density via container-queries.

**Independent Test**: Events render with tinted backgrounds + colored stripe + readable ink text; short events collapse gracefully; narrow columns swap status pill → dot; cancelled events appear faded/struck-through.

- [x] T014 [US2] Rebuild `apps/web/src/features/calendar/components/CalendarEventBlock/CalendarEventBlock.tsx` per contracts §4: use `tintTreatmentColor` (T001) for fill via inline `style`; solid `colorHex` stripe; ink/token text; time row + status dot from `STATUS_TOKEN` (T009); cancelled styling. Preserve `data-cy` hooks. Reuse `@clinic/utils/date` for time formatting (no inline date math).
- [x] T015 [US2] In `apps/web/src/styles/vendor/fullcalendar.css`, add `container-type: size` to the event wrapper and density `@container` rules (tiny <42px hides time/status; small <60px hides subtitle) replacing the prototype's JS thresholds; keep the existing `≤8rem` pill↔dot rule.
- [x] T016 [US2] Update Cypress spec `CalendarEventBlock.cy.tsx`: patient/treatment text present, status pill vs. dot at container widths, cancelled appearance, treatment color applied.

**Checkpoint**: Event blocks match the prototype across heights/widths and statuses.

---

## Phase 5: User Story 3 — Grid chrome (Priority: P2)

**Goal**: Theme FullCalendar's grid DOM to the prototype — hairline borders, themed column headers with today highlight + day-number pill, weekend shading, hour/half-hour slot lines, terracotta now-indicator with dot.

**Independent Test**: Week/day grids show `--line` borders, today column tinted with terracotta day-number, weekends shaded, distinct hour vs. half-hour lines, and a terracotta now-indicator dot+line. Verified in he (RTL) and en (LTR).

- [x] T017 [US3] Extend `apps/web/src/styles/vendor/fullcalendar.css`: `.fc-col-header-cell` (transparent + bottom border, today → `--terra-soft`, today day-number → terra pill), `.fc-day-today` column tint (token-derived `color-mix`), weekend columns (`.fc-day-sat`/`.fc-day-sun` shade), `.fc-timegrid-slot-lane` hour line + minor half-hour line, now-indicator dot via `.fc-timegrid-now-indicator-arrow`. Tokens / token-derived `color-mix` only — no hex.
- [x] T018 [US3] Cypress assertions in `CalendarView.cy.tsx` (or a `calendar-grid.cy.ts`): today column carries the today marker class/styling; now-indicator present; RTL renders without left/right leakage.

**Checkpoint**: Grid chrome matches the prototype in both directions.

---

## Phase 6: User Story 4 — Mobile Agenda ↔ Columns (Priority: P2)

**Goal**: On mobile week, add a segmented Agenda↔Columns toggle. Columns = FC `timeGridThreeDay` (visible). Agenda = FC `timeGridWeek` kept mounted but hidden, with a custom `CalendarAgendaView` painting the week list. FullCalendar stays the single navigation + data-window source (no logic change).

**Independent Test**: At ≤640px with Week selected, the toggle appears; Agenda shows a chronological week list grouped by day (clicking a card opens the same details modal); Columns shows the 3-up grid; prev/next/Today navigate in both modes; toggling does not trigger redundant refetches.

- [x] T019 [US4] Create `apps/web/src/features/calendar/components/CalendarWeekModeToggle/CalendarWeekModeToggle.tsx` per contracts §2 (segmented control, same styling as Day/Week toggle, `data-cy` hooks).
- [x] T020 [US4] Create `apps/web/src/features/calendar/components/CalendarAgendaView/CalendarAgendaView.tsx` per contracts §3: consume `events` + range + `groupEventsByDay` (T002); render prototype agenda cards (accent stripe, time/duration, status chip via `STATUS_TOKEN`, patient, `type · room`); `onEventClick(id)` bubbles to the existing modal path. Tokens only, RTL-safe.
- [x] T021 [US4] Wire `CalendarView.tsx`: add `weekMode` state (default `agenda`); render `CalendarWeekModeToggle` only when `isMobile && currentView==='week'`; map `columns→timeGridThreeDay` (visible) / `agenda→timeGridWeek` (mounted, `hidden`) with `CalendarAgendaView` overlaid; resolve agenda click id → existing `onEventClick`. Do not alter the `datesSet→onDatesSet` query contract.
- [x] T022 [US4] Cypress spec `CalendarAgendaView.cy.tsx` + mobile-viewport flow in `CalendarView.cy.tsx`: toggle visibility gated by breakpoint+week, agenda grouping/empty-day, card click opens modal, navigation works in both modes.

**Checkpoint**: Mobile week delivers both modes with all logic preserved.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [x] T023 [P] Re-skin `apps/web/src/app/[locale]/(app)/calendar/loading.tsx` skeleton to match the new toolbar/grid silhouette (tokens only).
- [x] T024 [P] Token-compliance sweep (quickstart.md §Token-compliance): grep the touched components + `fullcalendar.css` for stray hex; confirm only per-event `colorHex` inline style remains.
- [x] T025 Run `pnpm turbo run typecheck` — zero errors.
- [x] T026 Run `pnpm --filter web test:e2e` (Cypress) + `pnpm --filter @clinic/utils test` (Jest) — all green; existing calendar flows still pass.
- [x] T027 Run `pnpm turbo run build` — REQUIRED final gate (catches Next.js client/server boundary & bundling issues).
- [ ] T028 Execute `quickstart.md` manual verification in he (RTL) and en (LTR). ← Requires running dev server; manual step for the developer.

---

## Phase 8: Desktop Day-view design-fidelity pass (post-review)

**Trigger**: side-by-side review of the prototype vs. the live desktop Day view
surfaced four deviations. All fixes are token-only (Heartwood); no arbitrary
Tailwind values or hardcoded colors.

- [x] T029 [US-DAY] **Day-at-a-glance rail** — new `CalendarDayGlance/CalendarDayGlance.tsx`
  (visit count, day label, per-appointment cards: time/duration, accent stripe,
  patient, treatment, status dot). Pure presentation over the fetched `events`
  (new utils `countActiveVisits` + `durationMinutes`). Wired into `CalendarView`
  for `!isMobile && currentView==='day'` as an inline-end flex rail; width via new
  `--calendar-rail-width` token. `CalendarPageClient` hooks untouched.
- [x] T030 [US-DAY] **Integrated toolbar title** — `CalendarView.handleDatesSet`
  now derives the Day-view title `"Thursday Jun 11"` (util `formatCalendarDayTitle`)
  instead of FC's `view.title`, and hides FC's redundant single-day column header
  via `dayHeaders={currentView !== 'day'}`. Subtitle falls back to month+year.
- [x] T031 [US-DAY] **Event-block fidelity** — `CalendarEventBlock` reworked to the
  prototype grammar: patient `text-ink` bold vs. treatment `text-ink-2`; bottom row
  = 24h time range (`cm-num`) + status **dot** (removed the textual status pill);
  inset rounded accent stripe; tinted fill + 38% tinted border (new optional
  `tintTreatmentColor(hex, percent)` arg); cancelled → muted + line-through.
  Restored `border-style: solid` (Preflight is off) via a `.cal-event-block` rule.
- [x] T032 [US-DAY] **Taller, scrollable grid** — `--calendar-hour-height` 13rem→7rem
  (112px/hr, matches prototype) and removed FC `expandRows` so the grid respects
  the slot height and scrolls vertically inside its card. Gutter axis switched to
  24h via `slotLabelFormat`.
- [x] T033 New Jest tests (`dayGlance.test.ts`, `formatAgendaDay.test.ts`, extended
  `tintTreatmentColor.test.ts`) + new `calendar-day-glance.cy.ts`; updated
  `calendar-event-block.cy.ts` (status-dot, `opacity-60`). Gates: typecheck ✓,
  Jest 279/279 ✓, `pnpm turbo run build` ✓.

**Deferred to Phase 9 (now addressed)**: now-indicator time pill, treatment-derived
subtitle tint, add-button terra glow. **Permanently out**: event "· room" (no `room`
field in the data model — confirmed by the user as not relevant).

---

## Phase 9: Desktop Week-view design-fidelity pass (post-review)

**Trigger**: review of the live desktop Week view vs. the prototype surfaced six
deviations (plus three confirmed carry-overs from Phase 8). Root causes for two
of them: with Preflight disabled, native `<button>`s render the UA default
(dark/outset) border, and FC paints a solid coloured rectangle behind the custom
event block (square corners poking past the rounded block). Token-only fixes.

- [x] T034 [US-WEEK] **Column header** — new `CalendarColumnHeader/CalendarColumnHeader.tsx`
  rendered via FC `dayHeaderContent`: short weekday over a large day number, today's
  number in a filled terra circle. CSS reduced to the cell shell + `terra-soft`
  today highlight. New utils `formatCalendarWeekdayShort` / `formatCalendarDayNumber`.
- [x] T035 [US-WEEK] **Toolbar borders + controls** — added explicit `border-solid`
  to the nav circles / Today pill / toggle track and `border-0` to the toggle
  segments + `+` button (kills the UA default border). `+` button gains a
  token-derived terra glow (`.cal-add-btn-glow`).
- [x] T036 [US-WEEK] **Now indicator** (reworked after review). FC injects its CSS at
  runtime, so single-class overrides lost: recolour via FC's own
  `--fc-now-indicator-color` on `.fc.fc-theme-standard` (terra); thicken the
  full-width line to 2px (`!important`); draw the **dot on the line's start**
  (`::before`, grid edge — fixes the "stuck far-left" dot from the broken
  `position:relative`); render the **live time as plain terra text** (not a pill)
  in the gutter via the repurposed arrow `::after`, fed by `--cal-now-label`
  (refreshed each minute in `CalendarView`).
- [x] T037 [US-WEEK] **Event corners** — neutralised FC's own event background/border/
  shadow (`.fc .fc-timegrid-event, .fc .fc-v-event`) and matched its clip radius to
  the block's `--r-sm`, so only the rounded `CalendarEventBlock` shows.
- [x] T038 [US-WEEK] **Axis time position** — hour labels sit ON the gridline (between
  rows) via `vertical-align:top` (`!important`, `.fc`-scoped to beat FC's
  runtime-injected `vertical-align:middle`) + `translateY(-50%)` on the slot-label
  cushion, matching the prototype gutter.
- [x] T039 **Phase-8 carry-overs** — treatment-derived subtitle tint
  (`inkTreatmentColor`), add-button glow, and the now-pill (above) are now in.
- [x] T040 New util tests (`inkTreatmentColor`, `formatCalendarWeekdayShort`,
  `formatCalendarDayNumber`). Gates: typecheck ✓, Jest 284/284 ✓,
  `pnpm turbo run build` ✓.
- [x] T041 Now-indicator + gutter polish (2nd review): un-clip the dot
  (`.fc-timegrid-now-indicator-container { overflow: visible }`); add a faint
  terra **connector** line (`line::after`) from the dot back to the gutter
  (clipped at the calendar edge by FC's scroller-harness); remove the gutter's
  horizontal cell borders (`.fc-timegrid-slot-label { border-color: transparent }`,
  grid columns keep the separator); add a soft blurred surface backing behind the
  live time (`backdrop-filter`) so it stays legible over round-hour labels. Gates ✓.
- [x] T042 Pixel-alignment pass (3rd review): drop the slot-label cell's 1px top
  border (`border: 0`) so hour labels land exactly on the gridline (was 1px low);
  centre the now-dot on the 2px line (`margin-top: -4px`) and make the connector
  the same 2px so it's collinear; remove the `.fc-timegrid-body` left border
  (the stray gutter-edge line, which also shifted the body 1px out of column
  alignment with the header). Gates ✓.

---

## Dependencies & Execution Order

### Phase order
- **Setup (P1)** → **Foundational (P2)** → **US1–US4 (P3–P6)** → **Polish (P7)**.
- Foundational blocks all stories (status tokens + i18n + utils/icons consumed throughout).

### Story dependencies & file-contention notes
- **US1, US2** (both P1) are largely independent (different files) — US1 touches Toolbar + `CalendarView` (`datesSet` plumbing); US2 touches EventBlock + `fullcalendar.css`.
- **US3** also edits `fullcalendar.css` → sequence **after US2** to avoid same-file conflicts (or coordinate one editor).
- **US4** edits `CalendarView.tsx` (also touched by US1) → sequence **after US1**.
- Recommended serial order for a single developer: **US1 → US2 → US3 → US4**.

### Within each story
- Tests written alongside; verify they fail before implementation where practical.
- Utils/icons (Setup) before the components that import them.

### Parallel opportunities
- All of Phase 1 (T001–T008) is parallel.
- US1 and US2 can run in parallel across two developers (disjoint files, mind the `fullcalendar.css` and `CalendarView.tsx` sequencing above).

---

## Parallel Example: Phase 1 Setup

```bash
Task: "tintTreatmentColor util + test (T001, T003)"
Task: "groupEventsByDay util + test (T002, T004)"
Task: "ChevronLeftIcon / ChevronRightIcon / PlusIcon / PinIcon (T005–T008)"
```

---

## Implementation Strategy

### MVP (P1 stories)
1. Phase 1 Setup → Phase 2 Foundational.
2. US1 (Toolbar) → validate independently.
3. US2 (Event block) → validate independently.
4. **STOP & VALIDATE**: the core calendar already looks redesigned on desktop.

### Incremental delivery
- Add US3 (grid chrome) → desktop/tablet fully themed.
- Add US4 (mobile Agenda↔Columns) → mobile experience complete.
- Polish → gates (typecheck → tests → build) → quickstart verification.

---

## Notes
- [P] = different files, no incomplete dependencies.
- Never copy `reference-design/cal-*.jsx`; extract visual intent only.
- The single allowed inline style is the dynamic treatment color; everything else is token-mapped Tailwind.
- Definition of Done (constitution §7): typecheck → tests/coverage → `pnpm turbo run build`, in order.
- Open decision: confirm the status→token palette (T009) — flagged because the prototype's `cal-data.js` was not included in the reference bundle.
