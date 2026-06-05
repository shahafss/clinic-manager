---
description: 'Task list — Feature 004 Calendar UX (Mobile-First, Fixed Hour Grid)'
---

# Tasks: Calendar UX — Mobile-First, Fixed Hour Grid (Feature 004)

**Input**: Design documents from `/specs/004-calendar-ux/`

**Prerequisites**: [plan.md](./plan.md) (required), [research.md](./research.md) (D1–D8),
[data-model.md](./data-model.md) (N/A — no entities),
[contracts/calendar-view.contract.md](./contracts/calendar-view.contract.md) (G1–G8),
[quickstart.md](./quickstart.md) (verification).

**No `spec.md`** — this feature was driven from the maintainer's UX brief. The three "Core
Issues" in the brief are treated as user stories; the contract's behavioural guarantees
(G1–G8) are the acceptance criteria.

**Tests**: MANDATORY per Constitution Principle V. This is a frontend-only UX refactor over the
M5 calendar, so the test surface is **Cypress E2E** (desktop + a new mobile-viewport spec) +
axe. No new `packages/utils` pure helper ships (the `useIsMobile` hook is covered by the
responsiveness Cypress specs, not Jest), so there is no new Jest layer; no API endpoint changes,
so there is no new Supertest layer.

**Tech (from plan.md)**: TypeScript 5 `strict`, React 18, Next.js 14 App Router,
`@fullcalendar/{react,core,timegrid,interaction}` `^6.1.20`, `next-intl`, CSS Modules + Heartwood
tokens. **No new runtime dependencies.**

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: `US1` = fixed 1-row-per-hour grid (Issues 1 & 3); `US2` = mobile readability +
  overlaps (Issue 2). Setup / Foundational / Polish carry no story label.
- Exact file paths are included in every task. All paths are repo-relative under
  `apps/web/src/` unless noted.

## Story → Issue → Guarantee map

| Story         | Brief issue                                                       | Acceptance (contract) |
| ------------- | ----------------------------------------------------------------- | --------------------- |
| **US1**       | Issue 1 (one row per hour) + Issue 3 (desktop = mobile structure) | G1, G2, G8            |
| **US2**       | Issue 2 (readable mobile blocks + graceful overlaps)              | G4, G5, G6            |
| Cross-cutting | RTL + default-view responsiveness                                 | G3, G7                |

---

## Phase 1: Setup — Constants / Tokens / i18n (Shared, do FIRST)

**Purpose**: Land every design token and translation key the components will consume, so no
later task hardcodes a px/hex value (Constitution VII — stylelint-enforced) or an English
literal (M7 rule).

- [x] T001 Add the Feature-004 calendar tokens to the `:root` block of `apps/web/src/styles/tokens.css` under the existing `/* ─── Calendar (M4) ─── */` group: `--calendar-hour-height: 3.5rem`, `--calendar-hour-height-mobile: 4.5rem`, `--calendar-event-min-height: 2.5rem`, `--calendar-event-title-size: var(--font-size-sm)`, `--calendar-event-subtitle-size: 0.78rem`, `--calendar-event-gap: 2px`, `--calendar-badge-dot-size: 0.5rem`, `--calendar-more-link-fg: var(--color-primary-600)` (per plan.md § Design Tokens).
- [x] T002 In the same `:root` block of `apps/web/src/styles/tokens.css`, redefine the deprecated tokens as aliases (research D5): `--calendar-slot-height: var(--calendar-hour-height)` and `--calendar-event-font-size: var(--calendar-event-title-size)`; add a `/* deprecated — remove after one release */` comment above them.
- [x] T003 [P] Add the calendar i18n keys to `apps/web/messages/he.json` under the existing `"calendar"` namespace: `"moreLink"` (Hebrew `"+{count} נוספים"`) and `"statusDotLabel"` (Hebrew label that wraps the status text for the dot's `aria-label`, e.g. `"סטטוס: {status}"`).
- [x] T004 [P] Mirror the same two keys (`moreLink`, `statusDotLabel`) into `apps/web/messages/en.json` under `"calendar"` (English `"+{count} more"` / `"Status: {status}"`) so the `he.json` authoritative key set stays fully mirrored (M7 rule; `IntlMessages` typecheck).

**Checkpoint**: `pnpm --filter web typecheck` passes (the `IntlMessages` augmentation sees the
new keys); no component changes yet.

---

## Phase 2: Foundational — Hook + Toolbar extraction (Blocking prerequisites)

**Purpose**: The responsive hook and the toolbar extraction are consumed by BOTH stories, so
they land before US1/US2. Honors the one-component-per-file rule by giving the toolbar its own
file before `CalendarView` grows.

- [x] T005 Create the SSR-safe responsive hook at `apps/web/src/features/calendar/hooks/useIsMobile.ts`: a `matchMedia('(max-width: 640px)')` subscription that returns `false` until mounted (no hydration mismatch), reads the `640px` breakpoint via a local `const` mirroring `--bp-mobile-max`, and cleans up its listener on unmount. No `any`, no casts (Principle II/IV; research D2).
- [x] T006 Create the presentational toolbar component `apps/web/src/features/calendar/components/CalendarViewToolbar/CalendarViewToolbar.tsx` (ONE component per file): lift the today/prev/next nav, the view label, and the week/day toggle JSX out of `CalendarView`. Props per the contract: `currentView`, `viewLabel`, `onToday`, `onPrev`, `onNext`, `onWeekView`, `onDayView`. Pure props-in / callbacks-out; no FullCalendar API access; strings via `useTranslations('calendar')`.
- [x] T007 Create `apps/web/src/features/calendar/components/CalendarViewToolbar/CalendarViewToolbar.module.css`: move the toolbar styles out of `CalendarView.module.css`, add responsive `flex-wrap` for narrow widths, and use only Heartwood tokens + logical properties (`gap`, `padding-inline`, `text-align: start`) — no raw px/hex, RTL-safe.

**Checkpoint**: hook + toolbar compile in isolation; `CalendarView` not yet rewired.

---

## Phase 3: US1 — Fixed 1-Row-Per-Hour Grid (Issues 1 & 3)

**Goal**: The visible grid renders exactly one labelled row per hour (no unlabelled half-hour
"dead row"), 15-minute drag/resize precision is preserved, and desktop + mobile share the
identical grid structure (only row-height value + default view differ).

**Independent test (acceptance)**: G1 (one labelled row per hour, no minor row), G2 (drag/resize
snaps to :15), G8 (identical grid props/token across breakpoints).

- [x] T008 [US1] Wire the fixed-grid FullCalendar props in `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`: add `slotDuration="01:00:00"`, `slotLabelInterval="01:00:00"`, `snapDuration="00:15:00"`, `expandRows={true}`, and `slotEventOverlap={false}` to the `<FullCalendar>` element (research D1, D6). Keep the existing `scrollTime`, `nowIndicator`, `stickyHeaderDates`, and editable/select wiring intact.
- [x] T009 [US1] In `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, replace the inline toolbar JSX with `<CalendarViewToolbar ... />` (import from Phase 2), passing the existing handlers (`handleToday`/`handlePrev`/`handleNext`/`handleWeekView`/`handleDayView`), `currentView`, and `viewLabel`. Confirm the file now declares exactly one component (one-component-per-file rule).
- [x] T010 [US1] In `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, consume `useIsMobile()` to drive `initialView` (`timeGridDay` on mobile, `timeGridWeek` on desktop) so the grid props are shared but the default view adapts (G3). Keep `currentView` state in sync with the resolved initial view.
- [x] T011 [US1] Update `apps/web/src/features/calendar/components/CalendarView/CalendarView.module.css`: change the `.fc-timegrid-slot` height override from `--calendar-slot-height` to `--calendar-hour-height`, and add a `@media (max-width: 640px)` block that raises it to `--calendar-hour-height-mobile` (G8 — same selector, value flips at the breakpoint). Keep all values as tokens.

**Checkpoint**: open `/he/calendar` on desktop — each hour is a single labelled row with no
empty half-hour row; dragging an event still snaps to quarter-hours. Resize across 640px — the
grid skeleton is unchanged.

---

## Phase 4: US2 — Readable Mobile Appointment Blocks + Overlaps (Issue 2)

**Goal**: On mobile the patient name and treatment type are clearly readable without opening the
modal, short appointments stay legible, the status shows as a dot on narrow columns, and
overlapping appointments degrade gracefully to a "+N more" popover.

**Independent test (acceptance)**: G4 (full patient name, not empty-ellipsized), G5 (dot+aria
on narrow / pill on wide), G6 ("+N more" popover on overlap).

- [x] T012 [US2] Rewrite `apps/web/src/features/calendar/components/CalendarEventBlock/CalendarEventBlock.tsx` to render BOTH a text status pill (`.badge`, existing) AND a status dot (`.badgeDot`, new) — visibility is chosen in CSS (container query), not JS, to avoid width measurement (research D3). Give the dot an `aria-label` built from `useTranslations('calendar')('statusDotLabel', { status: tStatus(status) })` so the status stays screen-reader accessible (research D8). Keep the data-driven `backgroundColor` inline style (pre-existing, unavoidable) and the existing patient-name / treatment-name logic.
- [x] T013 [US2] Rewrite `apps/web/src/features/calendar/components/CalendarEventBlock/CalendarEventBlock.module.css`: set `container-type: inline-size` on `.block`; give `.block` a `min-height: var(--calendar-event-min-height)` with overflow fade; make `.title` a 2-line clamp (`-webkit-line-clamp: 2`) at `--calendar-event-title-size`; keep `.subtitle` a 1-line clamp at `--calendar-event-subtitle-size`; replace the raw `2px` gap with `--calendar-event-gap`; add the `.badgeDot` rule (size `--calendar-badge-dot-size`, the status hue via the existing inline color) and a `@container (max-width: <threshold>)` rule that shows `.badgeDot` / hides `.badge` on narrow columns and the inverse on wide. Tokens + logical properties only (G5, G7).
- [x] T014 [US2] In `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, add overlap handling: `eventMaxStack={useIsMobile() ? 2 : undefined}` and `moreLinkClick="popover"`, plus a `moreLinkContent` that renders the localized `calendar.moreLink` count (research D4, G6).
- [x] T015 [US2] In `apps/web/src/features/calendar/components/CalendarView/CalendarView.module.css`, theme the FullCalendar overflow affordances with Heartwood tokens: `.fc-more-link` (color `--calendar-more-link-fg`) and the `.fc-popover` surface (background, border, radius, shadow tokens), using logical properties so the popover mirrors correctly in `dir="rtl"` (G7).
- [x] T016 [US2] Verify/adjust `apps/web/src/app/[locale]/(app)/calendar/CalendarPageClient.module.css`: confirm `.page { height: 100vh; overflow: hidden }` still frames the taller hour rows (FullCalendar's internal scroller + `scrollTime` keep it bounded — research D6); add only a minor mobile padding tweak if needed. No structural change.

**Checkpoint**: open `/he/calendar` at 390×844 — Day view is default, the 15-min appointment
shows the full patient name + treatment on separate lines, the status is a dot, and two
overlapping appointments produce a tappable "+N more" popover.

---

## Phase 4.2: Geometry, Views & Layout Hotfix (added after browser review)

**Purpose**: The fixed grid was geometrically too cramped for the "always readable" goal.
Mimic Google Calendar's geometry — much taller hour rows, no 7-column week on phones — and
streamline the top-level layout.

- [x] T012a [US2] Drastically increase hour-row height in `apps/web/src/styles/tokens.css`: `--calendar-hour-height: 13rem` (208px) / `--calendar-hour-height-mobile: 14rem` (224px) so a 15-min appointment (¼ row) fits 3 lines; the existing `.fc-timegrid-slot` override + mobile `@media` apply it on both breakpoints.
- [x] T012b [US2] Replace the 7-day mobile week with a 3-day grid in `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`: register `views={{ timeGridThreeDay: { type: 'timeGrid', duration: { days: 3 } } }}` and a `resolveConcreteView(intent, isMobile)` so "week" → `timeGridThreeDay` on mobile / `timeGridWeek` on desktop, "day" → `timeGridDay`; never render 7 narrow columns on a phone.
- [x] T012c [US2] Refine `CalendarEventBlock` typography/padding via tokens in `apps/web/src/styles/tokens.css`: `--calendar-event-title-size: var(--font-size-base)`, `--calendar-event-subtitle-size: var(--font-size-sm)`, `--calendar-event-padding: var(--space-2)`, `--calendar-event-gap: var(--space-1)` — maximises the now-larger blocks.
- [x] T012d Refactor the page header/toolbar: remove the standalone `<h1>` title + page button from `apps/web/src/app/[locale]/(app)/calendar/CalendarPageClient.tsx` (drop dead `.header`/`.title`/`.newAppointmentBtn` CSS), add a `+` button (data-cy `open-create-appointment`, localized `calendar.newAppointment` aria-label) to the end group of `CalendarViewToolbar`, threaded via a new optional `onNewAppointment` prop on `CalendarView`/`CalendarViewToolbar`. Functionality (opens create modal) unchanged.

---

## Phase 4.3: Layout & Scroll Fix (added after browser review)

**Purpose**: The full-bleed calendar used `height: 100vh`, which — stacked under the sticky
`AppHeader` — pushed the document past the viewport so the **window** scrolled instead of the
grid. Fix with a reusable header-height/page-height token pair.

- [x] T012e Add layout tokens to `apps/web/src/styles/tokens.css`: reuse the existing `--header-height: 4rem` and add `--page-height: calc(100dvh - var(--header-height))` (dvh for mobile-chrome awareness).
- [x] T012f Pin the header in `apps/web/src/components/AppHeader/AppHeader.module.css`: `height: var(--header-height)` + `box-sizing: border-box`, vertical padding dropped (`padding: 0 40px` / mobile `0 20px`) so `align-items: center` handles vertical centering at a deterministic height.
- [x] T012g Fix the scroll container in `apps/web/src/app/[locale]/(app)/calendar/CalendarPageClient.module.css`: replace `height: 100vh` with `height: var(--page-height)` (vh fallback line first), keep `overflow: hidden` so the window cannot scroll — only FullCalendar's internal `.fc-scroller` scrolls. Toolbar + AppHeader stay fixed; `.wrapper`/`.calendarBody` (`flex: 1; min-height: 0`) feed FC's liquid `height="100%"`.

---

## Phase 5: Testing & Polish (Cross-cutting — last per requested progression)

**Purpose**: Lock the behaviour with Cypress (desktop + mobile + RTL), run the manual
verification script, and pass the three Definition-of-Done gates in order.

### Automated tests

- [ ] T017 [P] [US1] Extend `apps/web/cypress/e2e/calendar-renders.cy.ts` (desktop): assert exactly one labelled slot row per hour and that no unlabelled minor `.fc-timegrid-slot` row exists (G1); assert the default view is Week (G3); assert a drag still snaps to a :15 boundary (G2).
- [ ] T018 [P] [US2] Create `apps/web/cypress/e2e/calendar-mobile.cy.ts` with `cy.viewport(390, 844)`: assert Day view is the default (G3); assert an event block renders the full patient name (not ellipsized to empty) (G4); assert the status renders as `.badgeDot` with a non-empty `aria-label` (G5); seed ≥3 overlapping appointments and assert a "+N more" link opens a popover (G6).
- [ ] T019 [P] Add an RTL assertion pass (in `calendar-mobile.cy.ts` or `calendar-renders.cy.ts`) under `he`: assert the grid, the status dot inline position, and the popover mirror correctly with no horizontal overflow (G7); extend the existing axe check to cover the popover and the dot's label.

### Manual verification (quickstart.md)

- [ ] T020 [P] Manual check — run `pnpm turbo run dev`, open `http://localhost:3000/he/calendar` on a desktop viewport, seed two overlapping appointments + one 15-min appointment, and walk quickstart steps 1–3 + 9 (one row per hour, :15 snap, Week default, structural parity across 640px).
- [ ] T021 [P] Manual check — in DevTools at 390×844 (or a real phone), walk quickstart steps 4–8 (Day default, readable 15-min block, status dot + screen-reader label, overlap popover, RTL mirroring).

### Gates & cleanup (Constitution §7 — in order)

- [ ] T022 Gate 1 — run `pnpm turbo run typecheck` and confirm zero TypeScript errors across the changed files (`useIsMobile.ts`, `CalendarViewToolbar.tsx`, `CalendarView.tsx`, `CalendarEventBlock.tsx`).
- [ ] T023 Gate 2 — run `pnpm --filter web test:e2e` and confirm `calendar-renders.cy.ts` + `calendar-mobile.cy.ts` are green and axe is clean; verify the pre-existing dev-branch failure count is unchanged (22 pass / 8 fail baseline — do not expect an all-green suite).
- [ ] T024 Gate 3 — run `pnpm turbo run build` and confirm the production build succeeds with no errors (catches client-bundle / server-boundary issues typecheck misses, per CLAUDE.md §7).
- [ ] T025 [P] Polish — grep `apps/web/src/features/calendar` for any remaining raw px/hex or physical directional CSS (`left:`/`right:`/`margin-left` etc.) introduced by this work and convert to tokens / logical properties; confirm every touched `.module.css` is co-located with its component and each `.tsx` declares exactly one component.

---

## Dependencies & Execution Order

- **Phase 1 (Setup, T001–T004)** → blocks everything. Tokens and i18n keys must exist before any
  component references them. T003/T004 are `[P]` (different files); T001/T002 edit the same file
  (sequential).
- **Phase 2 (Foundational, T005–T007)** → blocks US1 and US2 (both consume `useIsMobile` and
  `CalendarViewToolbar`). T005/T006/T007 are different files but T007 styles T006 (do T006→T007;
  T005 is independent, `[P]` with T006).
- **Phase 3 (US1, T008–T011)** → depends on Phase 2. T008/T009/T010 edit the same
  `CalendarView.tsx` (sequential); T011 edits `CalendarView.module.css` (`[P]` with the TSX
  edits once T008 lands the props).
- **Phase 4 (US2, T012–T016)** → depends on Phase 1 (tokens/i18n) and Phase 2 (hook). T012/T013
  (block component + its CSS) are independent of T014/T015 (overlap config + popover CSS). T014
  edits `CalendarView.tsx` — sequence it after the Phase 3 edits to the same file to avoid
  conflicts. T016 is independent (`[P]`).
- **Phase 5 (Testing & Polish, T017–T025)** → after US1 + US2 land. T017–T021 and T025 are `[P]`
  (different files / read-only). T022→T023→T024 are the ordered gates (must run in sequence).

### Story independence

- **US1** can be implemented and demoed without US2 (grid is correct; blocks still use the old
  single-line style). **US2** depends on US1 only for the shared `CalendarView.tsx` edits being
  in place; its readability/overlap behaviour is otherwise independent. Recommended order:
  **US1 → US2** (MVP = US1, which alone resolves the "dead row" complaint).

## Parallel execution examples

- **Setup**: run T003 + T004 together (he.json / en.json are different files).
- **Foundational**: run T005 (hook) alongside T006 (toolbar TSX); then T007 (toolbar CSS).
- **US1**: after T008, run T011 (CSS) in parallel with T009/T010 (same-file TSX, sequential).
- **US2**: run T012+T013 (block + block CSS) in parallel with T016 (page CSS); fold T014/T015 in
  after the US1 `CalendarView.tsx` edits.
- **Testing**: run T017 + T018 + T019 + T020 + T021 + T025 in parallel; then the ordered gates
  T022 → T023 → T024.

## Implementation strategy (MVP-first)

1. **MVP** = Phase 1 + Phase 2 + **US1**: removes the dead row and aligns desktop/mobile grid
   structure — the single highest-value fix. Shippable on its own.
2. **Increment 2** = **US2**: mobile readability + graceful overlaps (the reason the calendar is
   "unusable on mobile" today).
3. **Close-out** = Phase 5 gates green, in order; deprecated token aliases (T002) scheduled for
   removal one release later.

---

---

## Phase 4.4 (Functional Polish)

Post-MVP functional fixes raised during UI/UX review of the Calendar and Treatment Types
surfaces. Each ships with the same gates as the rest of the feature (typecheck → tests → build)
and follows the project rules: one component per file, CSS Modules only, all new strings keyed in
both `he.json` and `en.json`.

### Fix 1 — Sync calendar selection with modal duration

- [x] T026 Add a pure `minutesBetween` selection-duration calculation to the calendar `select`
      flow: `CalendarPageClient.handleDateSelect` computes `minutesBetween(arg.startStr, arg.endStr)`
      and stores it on the create-modal state.
- [x] T027 Thread the selected duration into `AppointmentModal` via a new optional
      `initialDurationMin` prop so a dragged selection seeds the duration field instead of the
      hard-coded fallback.

### Fix 2 — Read-only appointment details modal

- [x] T028 Add a `PencilIcon` to `apps/web/src/components/ui/icons/` (matches `ExternalLinkIcon`
      pattern) for the Edit affordance.
- [x] T029 Add `formatDateLong` / `formatTimeRange` presentation helpers to
      `packages/utils/src/date/display.ts` (no date math inline in the component) with Jest coverage.
- [x] T030 Create `AppointmentDetailsModal` component + co-located `.module.css` rendering the
      appointment read-only (patient, treatment type, date, time range, duration, status, notes) with
      an Edit icon button.
- [x] T031 Add a `view` mode to `CalendarPageClient`'s modal state; `eventClick` opens the details
      modal, and its Edit button transitions to the existing `AppointmentModal` in edit mode.
- [x] T032 Add `appointments.details.*` i18n keys to `en.json` + `he.json`.

### Fix 3 — Treatment Types mobile responsiveness

- [x] T033 Make `TreatmentTypesPage.module.css` collapse the two-column grid to a single column
      below the mobile breakpoint (form stacks under the list).
- [x] T034 Refactor `TreatmentTypeList.module.css` so each row reflows into a tappable card layout
      on small screens (swatch + details wrap, action button gets a comfortable tap target).

### Gates

- [x] T035 Gate 1 — `pnpm turbo run typecheck` zero errors.
- [~] T036 Gate 2 — `pnpm --filter @clinic/utils test` green (220 passed, incl. new
  `display.test.ts`). The affected Cypress spec (`appointment-lifecycle.cy.ts`) was updated to the
  new details→edit flow and `cypress/tsconfig.json` typechecks clean, but the live
  `pnpm --filter web test:e2e` run was NOT executed here — it needs the full running stack
  (web:3000 + api + seeded Postgres). Run it locally against the known 22/8 baseline.
- [x] T037 Gate 3 — `pnpm turbo run build` succeeds.

---

## Total: 25 tasks (+12 in Phase 4.4)

- Setup (T001–T004): 4 · Foundational (T005–T007): 3 · US1 (T008–T011): 4 · US2 (T012–T016): 5 ·
  Testing & Polish (T017–T025): 9.
- Parallel opportunities: T003/T004; T005‖T006; T011‖T009-10; T012-13‖T016; T017–T021+T025.
- **No code is written by this document** — it is the executable breakdown only.
