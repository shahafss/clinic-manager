# Implementation Plan: Calendar Redesign — Plum & Crimson Calendar, Appointment Dialogs and Month View

**Branch**: `016-calendar-redesign` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/016-calendar-redesign/spec.md` (approved by the owner 2026-12-08), the approved mockup `apps/web/.impeccable/mocks/round5/app-mockups.html` (screens "לוח שנה", "דיאלוג תור", "טלפון"), and 015's foundation (`specs/015-app-redesign/`, merged to `master` in pull request 93).

## Summary

016 moves the calendar page and the appointment dialogs from Heartwood to Plum & Crimson, following the approved mockup, and adds the one new behaviour the owner asked for: a Month view (FullCalendar's own month grid, with dragging to another day on tablets and computers). On phones the calendar gets one view switch (Day, 3 days, List, Month), a floating new-appointment button, a full-screen new appointment with Save at the top and a bottom-sheet for the details. The status choice moves into the details dialog, and overlap refusals, silent today, are shown: inside the dialog for a save, as a toast for a drag or resize. Every flow of today stays; there is no backend change. Technically: one view-kind state replaces the two-level view state; a pure mapper and an id lookup replace the casts on FullCalendar's `extendedProps`; the 015 tint rule colours everything through two CSS custom properties; a native `<dialog>` frame gives focus trap, focus return, Escape and scroll lock; FullCalendar's stylesheet is rewritten with `pc` tokens; the Heartwood pieces only the calendar used are deleted.

## Technical Context

**Language/Version**: TypeScript 6.0 (strict), React 19.3, Next.js 16.5 (App Router), Node 20+. `CLAUDE.md` §2 still names Next.js 14 and React 18; the versions here are the ones in `apps/web/package.json`. `apps/web/AGENTS.md` applies.

**Primary Dependencies**: FullCalendar 6.1.22 (`core`, `react`, `timegrid`, `interaction`) **plus `@fullcalendar/daygrid` 6.1.22 as a new direct dependency** (same library and version, already in the lockfile through `timegrid`; owner approval and an agreed `pnpm install` moment, T003), next-intl 4.16, Tailwind CSS 3.4 (Preflight off), `@tanstack/react-query`, react-hook-form + Zod, `clsx`, 015's `components/ui/*` and `@clinic/utils/treatment-type` (`treatmentTint`).

**Storage**: N/A. Messages in `apps/web/messages/{he,en}.json`.

**Testing**: Jest in `packages/utils` for the new pure functions; Cypress in `apps/web/cypress/e2e` for flows (spec FR-030 lists the affected specs; research R16). Owner rule: every test task is `[ASK]` (asked before it is written or run; only the named files run; Cypress only on the test stack, never against the development API). No test is written or run in planning.

**Target Platform**: evergreen browsers, 360px phones to 1920px+ desktops; `apps/web` on Vercel.

**Project Type**: web application in a pnpm + Turborepo monorepo; 016 touches `apps/web` and `packages/utils`.

**Performance Goals**: SC-009: the week with its appointments appears no slower than before (10% tolerance on development timings), Month within the same tolerance of Week. `daygrid` is already loaded today as part of `timegrid`, so the bundle grows only by the new components.

**Constraints**: spec wins over mockup; behaviour unchanged except FR-003's list; existing hooks kept (FR-029); existing wording kept (FR-026); one look per screen and per component (FR-007, constitution VII); WCAG 2.1 AA (FR-027); no sideways scrolling from 360px (FR-025); Tailwind + `pc` tokens only, no new CSS Modules, no `any`, no casts, one component per file; client components import `@clinic/utils` by subpath only; git is the owner's; the dev servers on 3000/4000 are never stopped; `pnpm db:seed` is never run.

**Scale/Scope**: 1 page and its loading screen; 9 calendar components (4 new); 6 appointment components (2 new) plus 1 helper; 8 new building blocks and 3 extended; 6 new pure-function modules in `packages/utils`; 1 vendor stylesheet rewritten; 5 tokens; 10 message keys added and 1–2 deleted; about 15 deletions.

## Constitution Check

_GATE: passed before Phase 0 research; re-checked after Phase 1 design (below)._

| Principle | Status | How this plan complies |
|---|---|---|
| I. Direct, complete code | PASS | Tasks name exact files; complete files, no placeholders. |
| II. Separation of concerns (NON-NEGOTIABLE) | PASS | New logic goes to `packages/utils`: view kinds and breakpoint adaptation (`calendar/calendarView.ts`), the appointment → item mapper (`calendar/calendarItems.ts`, replacing today's inline `appointmentsToEvents` in the page), the block tier (`calendar/blockTier.ts`), month helpers (`calendar/monthGrid.ts`), the save-error classifier (`appointment/saveError.ts`), date / time split and join (`date/datetimeLocal.ts`). Each has a Jest task (`[ASK]`). In `apps/web` stay only: `tintStyle` (builds a two-property style object, no branching), `readApiError` (narrows a thrown value against the web app's own `ApiError` class; Complexity Tracking), and class-name maps (presentation data). |
| III. SOLID & simplicity | PASS | One view-kind state instead of two; one row component for List, phone Month and Day at a glance; one dialog frame for all dialogs; blocks only for what the calendar uses; FullCalendar kept (FR-004). |
| IV. Type safety (NON-NEGOTIABLE) | PASS | The five existing casts on `extendedProps` disappear (id lookup, R6); custom CSS properties are typed by a React `CSSProperties` augmentation, not cast; the status map is exhaustive over the status union; no `any`. |
| V. Test-backed delivery (NON-NEGOTIABLE) | PASS, gated by the owner | Jest for every new util; updates to seven Cypress specs and three new specs (R16). All `[ASK]`. |
| VI. Multi-tenant isolation | N/A | No backend change. |
| VII. Component & styling discipline | PASS with two recorded deviations | Thin `page.tsx` + `CalendarPageClient` (unchanged); React Query only; one component per file; Tailwind + `pc` tokens; no CSS Module; the calendar and its dialogs move whole (FR-007); the dialog over the dashboard is Plum & Crimson; `PatientForm` is not given a look switch (a separate form, R8). Deviations: the treatment tint's two custom properties in `style` (dynamic user colour; spec Assumptions) and the FullCalendar vendor stylesheet (library DOM). Both in Complexity Tracking. |
| Build gate | PASS | typecheck, lint, the agreed tests, then `pnpm turbo run build` are the last tasks. |

**Post-design re-check (after research.md, data-model.md, contracts/)**: unchanged. The design adds one dependency (same library, owner approval requested), no API, no CSS Module, no new route.

## Project Structure

### Documentation (this feature)

```text
specs/016-calendar-redesign/
├── spec.md                # approved spec
├── plan.md                # this file
├── research.md            # R0–R20
├── data-model.md          # tokens, display model, components, hooks summary, messages, deletions
├── quickstart.md          # how to see and check
├── contracts/
│   └── ui-contract.md     # views, toolbar, dialogs, hooks before/after, behaviour on refusal
├── checklists/requirements.md
├── hook-inventory.md      # T001 (before) and T087 (after)
├── baseline-performance.md# T002 (before) and T088 (after)
└── tasks.md               # /speckit-tasks output
```

### Source Code (repository root)

```text
apps/web/
├── package.json                                   # + @fullcalendar/daygrid ^6.1.22 (T003, owner approval)
├── tailwind.config.ts                             # + pc-cal-today, pc-cal-off, shadow-pc-dialog/-fab, rounded-pc-3xl, pc-dialog-in, pc-sheet-in
├── messages/{he,en}.json                          # data-model §5
└── src/
    ├── types/css-custom-properties.d.ts           # NEW: '--tint-bg', '--tint-fg' on React CSSProperties
    ├── lib/tintStyle.ts                           # NEW: shared by components/ui and features (not a feature file)
    ├── styles/
    │   ├── design-system/plum-crimson.css         # + 5 tokens (data-model §1)
    │   ├── tokens.css                             # − --header-height, --calendar-*, --color-status-*, --modal-*; --page-height re-pointed
    │   └── vendor/fullcalendar.css                # rewritten with pc tokens (R12)
    ├── components/ui/
    │   ├── Dialog/Dialog.tsx                      # NEW
    │   ├── SegmentedControl/SegmentedControl.tsx  # NEW
    │   ├── SelectField/SelectField.tsx            # NEW
    │   ├── TextAreaField/TextAreaField.tsx        # NEW
    │   ├── Checkbox/Checkbox.tsx                  # NEW
    │   ├── StatusDot/StatusDot.tsx                # NEW
    │   ├── TintSwatch/TintSwatch.tsx              # NEW
    │   ├── Fab/Fab.tsx                            # NEW
    │   ├── TextField/TextField.tsx                # type + date | time | number
    │   ├── InlineMessage/InlineMessage.tsx        # kind + warning
    │   ├── Icon/iconPaths.ts                      # + plus, right, left, down, clock, pencil, out
    │   └── icons/{PinIcon,ChevronLeftIcon,ExternalLinkIcon}.tsx   # DELETED (searched first)
    ├── app/[locale]/(app)/calendar/
    │   ├── CalendarPageClient.tsx                 # frame, items, dialogs, mutateAsync, refusals
    │   └── loading.tsx                            # restyled skeleton
    └── features/
        ├── calendar/
        │   ├── statusToken.ts                     # DELETED
        │   └── components/
        │       ├── CalendarView/                  # view kind, FullCalendar options, phone rows, FAB
        │       ├── CalendarViewToolbar/           # restyled, Month option, subtitle rule
        │       ├── CalendarColumnHeader/          # restyled
        │       ├── CalendarEventBlock/            # tiers, give-way, tint
        │       ├── CalendarMonthChip/             # NEW
        │       ├── CalendarMonthDots/             # NEW
        │       ├── CalendarMonthDayList/          # NEW
        │       ├── AppointmentListRow/            # NEW
        │       ├── CalendarAgendaView/            # restyled with AppointmentListRow
        │       ├── CalendarDayGlance/             # restyled with AppointmentListRow
        │       └── CalendarWeekModeToggle/        # DELETED
        ├── appointments/
        │   ├── lib/readApiError.ts                # NEW
        │   └── components/
        │       ├── AppointmentModal/              # blocks, date + time, phone full screen, refusals
        │       ├── AppointmentNewPatientForm/     # NEW
        │       ├── AppointmentDetailsModal/       # mockup layout, status here, sheet on phones
        │       ├── AppointmentStatusControl/      # SegmentedControl / chips
        │       ├── PatientPicker/                 # restyled
        │       └── PatientInitials/               # NEW
        ├── dashboard/components/DashboardHero.tsx # create handler → mutateAsync (look untouched)
        └── patients/components/PatientForm/PatientForm.tsx   # − compact prop

packages/utils/src/
├── calendar/{calendarView,calendarItems,blockTier,monthGrid}.ts (+ .test.ts [ASK])   # NEW
├── calendar/tintTreatmentColor.ts (+ .test.ts)                                      # DELETED
├── calendar/dayGlance.ts                                                            # countActiveVisits reads CalendarItem.isCancelled (T023a)
├── date/optionalDate.ts (+ .test.ts [ASK])                                          # NEW: normalizeOptionalDate (T025a)
├── calendar/index.ts                                                                # exports updated
├── appointment/saveError.ts (+ .test.ts [ASK]) and index.ts                         # NEW + export
└── date/datetimeLocal.ts (+ tests in datetimeLocal.test.ts [ASK])                   # + splitDatetimeLocal, joinDatetimeLocal

apps/web/cypress/e2e/
├── calendar-month.cy.ts, calendar-phone.cy.ts, appointment-overlap.cy.ts            # NEW [ASK]
└── calendar-toolbar, calendar-renders, calendar-agenda, calendar-event-block,
    appointment-lifecycle, new-patient-and-appointment, existing-patient-appointment  # UPDATED [ASK]
```

**Structure Decision**: the existing layout. Shared blocks in `apps/web/src/components/ui/` (as 015 R7); calendar pieces in `features/calendar/`; dialog pieces in `features/appointments/`; pure logic in `packages/utils/src/{calendar,appointment,date}`; FullCalendar's DOM styled only in `styles/vendor/fullcalendar.css`.

## Key Design Decisions (details in research.md)

1. **One view kind** (R1): `day | week | month | threeDay | list`, three per width class; the List and the phone Month keep FullCalendar mounted and hidden (now `inert` and `aria-hidden`) to drive dates and data.
2. **Month on tablet and computer** (R2): `dayGridMonth`, `dayMaxEvents: 3`, chips, "+N more" → that Day (owner decision O1, 2026-12-09), day → Day view, drag keeps the time, no selection, no resize.
3. **Month on phones** (R3): our dot grid and day list over the hidden month view; selected day = today or the 1st.
4. **Block** (R4): tiers by duration exactly as the mockup's generator; width give-way by container size; 64px hour as drawn (phones 88px, T063); full accessible name on every block.
5. **Colour** (R5): `treatmentTint` → `--tint-bg` / `--tint-fg` custom properties in `style` (the one inline style); statuses through `StatusDot` classes.
6. **No casts** (R6): `toCalendarItems` in utils, FullCalendar gets ids, everything else looks items up by id; typed callbacks out of `CalendarView`.
7. **Dialogs** (R7–R9): native `<dialog>` frame with three presentations; date and time as two fields; a Plum & Crimson new-patient form for the dialog; status in the details dialog; language-aware patient link.
8. **Refusals** (R10): a pure classifier of the 409 message; warning inside the dialog (series with the clash date), toast on drag / resize, error for anything else.
9. **Styles** (R12): FullCalendar's stylesheet rewritten with `pc` tokens; five new tokens.
10. **Clean-up** (R17): every Heartwood piece only the calendar or its dialogs used is deleted after a search.

## Implementation Phases (tasks.md expands these)

1. **Setup**: hook inventory and speed baseline before any change; the owner-approved dependency install.
2. **Foundation**: tokens, `tintStyle` and its type file, icons, `InlineMessage` warning, `TextField` types, the new blocks, the pure utils (with their `[ASK]` tests), messages.
3. **US1 (P1) week and day in the new look**: page frame, loading, toolbar, column header, vendor stylesheet, block, view-kind state for tablet/computer, Day at a glance.
4. **US2 (P1) dialogs and flows**: dialog frame use, new / edit dialog, new-patient form, details dialog with status, refusals in the page and the dashboard handler.
5. **US3 (P2) Month**: dependency in use, month view on tablet/computer with chips and drag; phone month dots and day list.
6. **US4 (P2) phone**: one switch, FAB, full-screen new / edit, details sheet, List restyle.
7. **US5 (P1) languages, widths, keyboard, contrast**: coordinator walks; fixes go back to the owning task's files.
8. **Clean-up (FR-031)**: deletions after searches.
9. **Tests (`[ASK]`)**: Jest files, Cypress updates and new specs.
10. **Polish and gates**: hook inventory after, speed after, typecheck, lint, build.

## Notes for the owner

### Approval needed at this gate

- **Dependency**: add `@fullcalendar/daygrid` `^6.1.22` to the web app (the same calendar library and version already in use; its month grid; nothing new is downloaded), then run `pnpm install` at a moment you choose (T003). Month view cannot be built without it.

- **Where Phase C runs** (decision): the owner's running dev server on port 3000 serves the main checkout (`/Users/shahaf/Desktop/Projects/ClinicManager`, branch `015-app-redesign`), not this worktree. This worktree has no `node_modules` and no built `packages/utils`, and git does not allow the same branch to be checked out in two places. Every browser check (`[COORD]`), T003's install, typecheck, lint and build must run where the 016 code is, and that code must be what the dev server shows. Options:
  - (a) **recommended**: the owner commits these planning documents on `016-calendar-redesign`, this worktree is released, and the main checkout switches to `016-calendar-redesign`. Phase C then runs there: one dev server, one install, and the owner tests at Phase D on the same server.
  - (b) `pnpm install` in this worktree and a second web dev server for it on another port, pointing at the running API on 4000. The owner's servers are untouched, but there are two web servers and two installs.
- **Hour height** (decision): 64px per hour as the mockup draws (today 112px on computers and 128px on phones). At 64px the owner's block rule looks as drawn (a 30-minute appointment is one line) and more of the day fits on screen, but a 15-minute step becomes 16px to drag or resize (today 28px, or 32px on phones). Decided after the phone check (T063): phones 88px, others 64px. Was: 64px on all widths as drawn. If the phone check (T063) shows that 3-day drag or resize is hard to hit, raise the phone height only, and tell the owner.

### Where the plan follows the mockup or the spec in a way you will see (no decision needed; say so if you disagree)

1. **Compact blocks (30–44 minutes) keep the treatment name where there is room**: the mockup's generator drops it, but FR-010 and US1 AS-3 keep it; it is the first thing to give way when narrow.
2. **Date and time are two fields** in the new-appointment dialog, as the mockup and FR-012 list them (today one "date & time" field).
3. **Status in words in the List rows** next to the dot (FR-009 names the List), where the mockup draws only the dot.
4. **The link to the patient's page keeps the language** (today it opens the patient page in Hebrew from the English calendar), as 015 did for the auth links.
5. **Phones keep the Today button** (in the title row; the mockup's phone toolbar omits it, but all of today's actions stay). On phones there is no separate Cancel in the full-screen dialog: Close does it, as drawn.
6. **Only Saturday is shaded** in Week and Day, as drawn (today Saturday and Sunday are both shaded).
7. **Wording**: the product keeps "פגישה" where the mockup says "תור" (FR-026). New Hebrew texts marked ✚ in data-model §5 and all new English are approved by you on the finished page.

8. **Keyboard booking**: the patient picker in the new-appointment dialog cannot be used by keyboard today; 016 makes it a proper combobox (Arrow keys, Enter, Escape), because FR-027 and SC-007 require every control to be operable by keyboard. Search and results are unchanged.
9. **Two success-criterion wordings were aligned with the requirements they measure** (spec.md, 2026-12-08, Phase B review): SC-003 now judges the block rule on blocks with room (FR-010 lets narrow blocks give way), and SC-004 says "at most three actions within the shown month" (a busy day's "+N more" is one more step than two).

### For before implementation

- `dev` (5ee3e00) does not have 015 yet; 015 is on `master` (pull request 93), and this branch is cut from `master`. Please bring `dev` up to date before Phase C if `dev` is where this feature will merge.

### Follow-ups seen while reading, not part of 016

- The calendar page's browser tab title is a static English "Calendar" (015 gave the new pages translated titles; the calendar's could follow).
- The appointment form's validation messages are English in both languages (the form schema's strings; same as 015's auth forms).
- `appointments.errors.invalidTransition` is unused (there is no status state machine).
- Showing a message when the week's appointments fail to load (today the grid simply stays empty; 016 keeps that).

### Risks

| Risk | Mitigation |
|---|---|
| A restyle changes behaviour (FR-002) | Handlers, payloads and query keys are named in contracts §6; the reviewer diffs each against `HEAD`; the view-kind refactor has its pure rules unit-tested (`[ASK]`). |
| FullCalendar month options behave differently from the docs (`dayMaxEvents` counting, focusability of "+N more") | T052, T064 check in the browser and fall back as research R2 / R15 say; if a look cannot be reached, work on that part stops and the gap goes to the owner (FR-004). |
| Container-query give-way cannot be written in Tailwind 3.4 | Fallback in the vendor stylesheet (R4), decided by T031 by compiling. |
| Native `<dialog>` top layer hides toasts | No toast is shown while a dialog is open (R7, R10). |
| A hook is lost | Inventory before (T001) and after (T087) against contracts §5. |
| Cypress specs wipe the database they run against | Never run against the development API; only `[ASK]` tasks, on the test stack. |
| The browser checks look at the wrong code (the dev server serves the main checkout, not this worktree) | Where Phase C runs is decided by the owner at this gate (Notes for the owner); no `[COORD]` browser check starts before that. |
| Installing the dependency disturbs the running dev servers | The install is its own task at a moment the owner agrees to (T003), as 015's T045a. |
| The build clashes with the dev server's `.next` | The coordinator runs the build once, last. |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Inline `style` with two CSS custom properties (`--tint-bg`, `--tint-fg`) on blocks, chips, rows, dots, swatches and initials (Principle VII: no inline styles) | A treatment colour is user data (any hex since before 015); Tailwind generates classes at build time. The spec's Assumptions allow exactly this ("except where a dynamic treatment colour requires it as today"), and 015's plan left it to this plan. Only the two variables are inline; every rule that uses them is a Tailwind class. | Runtime-generated CSS classes per colour (a `<style>` built from user data: more code, same effect); FullCalendar's own colour props (cover only FullCalendar's blocks) |
| `styles/vendor/fullcalendar.css`: plain CSS, not Tailwind (Principle VII) | FullCalendar renders its own DOM (grid lines, header cells, now-indicator, popover, month cells); utility classes cannot reach it. The file exists today; 016 rewrites it with `pc` tokens only. | Replacing the library (FR-004 forbids without the owner); `classNames` hooks on every FullCalendar part (many hooks, still needs rules for the parts without hooks, such as the popover) |
| `features/appointments/lib/readApiError.ts` narrows a thrown value in `apps/web` (Principle II: logic in `packages/utils`) | It depends on the web app's `ApiError` class (`instanceof`); the decision logic itself (`classifyAppointmentSaveError`) is in `packages/utils`. | Moving `ApiError` to `packages/utils` couples a pure package to the web client |
| Cypress specs in `apps/web/cypress/e2e/`, not next to the components (Principle VII "co-located") | The project's `specPattern`; every spec lives there (same row as 014 and 015). | A Cypress configuration change for one feature |
| Tests written after the code and only when the owner approves each `[ASK]` task; the Cypress part of the Definition of Done may stay open until CI runs the specs (Principle V) | The owner's standing rule; the specs wipe the database they run against and there is no local test stack | Writing tests first without asking breaks the owner's rule |
