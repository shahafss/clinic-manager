# Implementation Plan: Dashboard and Treatment Types Redesign — Plum & Crimson, and the End of Heartwood

**Branch**: `018-dashboard-treatments-redesign` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/018-dashboard-treatments-redesign/spec.md` (approved by the owner 2026-12-13, including the five clarify answers and the five Phase B gate decisions recorded under Clarifications; plan approved at the Phase B gate 2026-12-13), the approved mockup `apps/web/.impeccable/mocks/round5/app-mockups.html` (dashboard layout "א", "סוגי טיפול", the edit dialog, and the phone screens; sources `src/screens_c.html` lines 1–93, `src/screens_d.html` lines 170–227, `src/app.css`), 015's foundation, 016's dialogs and calendar block, and 017's patient page.

## Summary

018 moves the last two Heartwood screens — the dashboard (`/dashboard`) and treatment types (`/treatment-types`) — to Plum & Crimson following the mockup, and then deletes Heartwood from the codebase. The dashboard takes layout A: a plain heading (greeting, date and today's count, "מטופל חדש" and "תור חדש"), today's appointments with a "התור הבא" label, two number tiles, the treatment mix as a bar with a legend, a side column (needs attention with working buttons, follow-ups, birthdays), recent activity and a "coming soon" monthly-revenue tile; every invented figure goes. "פתח" on an unconfirmed appointment opens 016's details dialog on the dashboard itself; "הוסף סיכום" opens the patient's treatments section on 017's page. Treatment types gets the mockup's table (phone rows), a filter with counts, a real on/off switch that reports a failed change, and a new add/edit dialog with eight swatches, a custom code, the device's colour chooser and a preview drawn by the calendar's own appointment block. No backend, database or stored-data change. The pure logic moves to `packages/utils` with Jest tests, which also cover feature 010's never-written tests; the dashboard's queries are refreshed after appointment and summary changes. The clean-up deletes `tokens.css`, `dashboard.css`, the five Heartwood `design-system/*.css` files, the Heartwood Tailwind keys and three typefaces, after moving the four values other P&C screens still borrow from them and rewriting the `globals.css` base rules in P&C terms (research R21.1).

## Technical Context

**Language/Version**: TypeScript 6.0 (strict), React 19.3, Next.js 16.5 (App Router), Node 20+. `CLAUDE.md` §2 still names Next.js 14 / React 18; the versions here are `apps/web/package.json`'s (as 016/017). `apps/web/AGENTS.md` applies.

**Primary Dependencies**: next-intl 4.16, Tailwind CSS 3.4 (Preflight off), `@tanstack/react-query`, `clsx`, 015–017's `components/ui/*`, 016's `AppointmentDetailsModal`, `AppointmentModal`, `CalendarEventBlock`, `treatmentTint`, `tintStyle`; 017's `InitialsAvatar`, `AppointmentStatusBadge`, `patientAvatarTint`, `useSectionSpy`; `@clinic/utils/{dashboard,treatment-type,patient,date,calendar}`. No new dependency.

**Storage**: none changed (FR-002). Messages in `apps/web/messages/{he,en}.json` (data-model §6).

**Testing**: Jest in `packages/utils` for every new pure function and for the price helpers (FR-044); Cypress in `apps/web/cypress/e2e` (updates per research R22, two new specs: `dashboard-redesign.cy.ts`, `treatment-types.cy.ts`). `apps/web` has no React component-test runner, so 010's "component tests" become Jest tests of the pure logic plus Cypress (research R23). Owner rule: every test task is `[ASK]` — asked before it is written or run; only the named files run; Cypress only on the test stack, never against the development API. No test is written or run in planning.

**Target Platform**: evergreen browsers, 360px phones to 1920px+ desktops; `apps/web` on Vercel.

**Project Type**: web application in a pnpm + Turborepo monorepo; 018 touches `apps/web` and `packages/utils` only.

**Performance Goals**: SC-010: both pages ready no slower than before (10% tolerance, "data ready" metric from Resource Timing, research R24). No new request on first load; the appointment dialogs load on demand; three Heartwood typefaces stop downloading.

**Constraints**: spec wins over mockup; behaviour unchanged except the spec's listed changes; existing hooks kept (FR-041); one look per screen and component (FR-004); WCAG 2.1 AA (FR-037); no sideways scrolling from 360px (FR-036); Tailwind + `pc` tokens only, bracket sizes, no new CSS Modules, no `any`, no casts, one component per file; client components import `@clinic/utils` by subpath only (rebuild `@clinic/utils` before a web typecheck); git is the owner's; the dev servers on 3000/4000 are never stopped or restarted; `pnpm db:seed` is never run.

**Scale/Scope**: 2 pages (+ 2 `page.tsx` titles, 1 dashboard loading screen); dashboard: about 14 components (10 new or restyled, ~25 Heartwood files deleted: atoms, charts, skeletons, revenue, overlay, legend, quick action, section head, widget config, placeholder data, count-up); treatment types: about 9 components (all restyled or new; primitives, constants, list header, old switch/filter and 5 icons deleted); 1 new building block (`Switch`) and 5 extended (`Button` `sm`, `Badge` `info`/`warn`, `SegmentedControl` counts, `TextField` prefix/suffix, `Icon` `cake`); 3 utils modules extended and ~12 functions added, ~4 deleted; 3 small changes outside the areas (`useAppointments.ts` and `useSoapNotes.ts` invalidations, the patient page's hash jump); the Heartwood deletion (7 CSS files, Tailwind keys, 3 fonts, 4 borrowed values moved, `globals.css` base rules rewritten); about 90 message keys added or changed and about 60 deleted; 2 Cypress specs updated, 1 deleted, 2 new.

## Constitution Check

_GATE: passed before Phase 0 research; re-checked after Phase 1 design (below)._

| Principle | Status | How this plan complies |
|---|---|---|
| I. Direct, complete code | PASS | Tasks name exact files; complete files, no placeholders. |
| II. Separation of concerns (NON-NEGOTIABLE) | PASS | Inline logic moves to `packages/utils`: today's list filter/sort and count (`AgendaTile`, `DashboardHero`), birthday label (`BirthdaysTile`), treatment-type filter/counts (`TreatmentTypesPageClient`), hex clean-up (`TreatmentTypeColorPicker`), dialog validation, input clean-up and payload (`TreatmentTypeModal`); new logic (next appointment, attention rows, relative day, activity time, mix segments, swatch index, swatch keyboard moves (`swatchKeyIndex`), the two error-kind choices (`attentionOpenErrorKind`, `treatmentTypeSaveErrorKind`), preview item, price text, hash → section) is born there. Each has a Jest task (`[ASK]`). `apps/web` keeps only class maps, React state and the one DOM effect (hash jump). |
| III. SOLID & simplicity | PASS | `Switch` is the only new `components/ui` block (a generic control, also needed by 009-C's settings); tile frame, number tile and mix bar stay in the dashboard feature (one area each); the dialogs reuse 016's `Dialog`, `AppointmentModal`, `AppointmentDetailsModal` and `CalendarEventBlock` instead of copies; `ComingSoon layout="section"` draws the birthday empty row; `widgetConfig`'s gap-tile mechanism is deleted with the placeholder tiles it served. |
| IV. Type safety (NON-NEGOTIABLE) | PASS | `KpiTile`'s two `as unknown as` casts disappear (the number tile takes a `number`); the attention union is narrowed by `kind`; the dialog state is a discriminated union; `patientName` is merged by spread; no `any`. |
| V. Test-backed delivery (NON-NEGOTIABLE) | PASS, gated by the owner | Jest for every new or moved util and the price helpers; Cypress updates (R22) and two new specs. All `[ASK]`. No API change, so no Supertest. |
| VI. Multi-tenant isolation | PASS (not affected) | No API change; every request goes through existing tenant-scoped endpoints. |
| VII. Component & styling discipline | PASS with recorded deviations | Thin `page.tsx` + `*PageClient` (both `page.tsx` gain `generateMetadata`); React Query only; one component per file; Tailwind + `pc` tokens; no CSS Module; the pages move whole; Heartwood is removed (v1.4.0's goal). Deviations in Complexity Tracking: tint custom properties and the mix segment's `flex-grow` in `style`; Cypress specs not co-located. |
| Build gate | PASS | typecheck, lint, the agreed tests, then `pnpm turbo run build` are the last tasks. |

**Post-design re-check (after research.md, data-model.md, contracts/)**: unchanged. No dependency, endpoint, migration, CSS Module or route is added; one global CSS rule set (`globals.css` base rules) is rewritten in P&C terms rather than added.

## Project Structure

### Documentation (this feature)

```text
specs/018-dashboard-treatments-redesign/
├── spec.md                  # approved spec
├── plan.md                  # this file
├── research.md              # R0–R27
├── data-model.md            # what is read, pure view functions, client state, messages
├── quickstart.md            # how to see and check
├── contracts/ui-contract.md # both pages, dialogs, keyboard, hooks before/after, behaviour unchanged
├── checklists/requirements.md
├── hook-inventory.md        # before (planning, re-checked by T001) and after
├── baseline-performance.md  # T002 (before) and the after task
└── tasks.md                 # /speckit-tasks output
```

### Source Code (repository root)

```text
packages/utils/src/
├── dashboard/      todayAgenda.ts, attentionItems.ts, relativeDay.ts, activityWhen.ts,
│                   birthdayRelative.ts, mixSegments.ts, attentionOpenErrorKind.ts
│                   (+ tests, index.ts)                                              # NEW
│                   countUpValue.ts, chartGeometry.ts, appointmentStatusToChip.ts, minutesBetween.ts     # DELETED if unused
├── treatment-type/ treatmentTint.ts (TREATMENT_SWATCHES, swatchIndexOf, normalizeHex exported) # EXTENDED
│                   hexInput.ts, treatmentTypeList.ts, treatmentTypeForm.ts, swatchKeys.ts,
│                   saveError.ts, treatmentPreview.ts (+ tests)                      # NEW
│                   format.ts (formatDurationMin, addMinToTime deleted; format.test.ts NEW)
└── patient/        sectionFromHash.ts (+ test)                                      # NEW

apps/web/src/
├── app/[locale]/(app)/dashboard/       page.tsx (generateMetadata), loading.tsx (P&C)
├── app/[locale]/(app)/treatment-types/ page.tsx (generateMetadata), TreatmentTypesPageClient.tsx
├── app/[locale]/(app)/patients/[id]/PatientDetailPageClient.tsx   # hash jump effect only
├── app/[locale]/layout.tsx             # dashboard.css import and Heartwood font variables removed
├── app/fonts.ts                        # Manrope, Bricolage, Hanken removed
├── features/dashboard/
│   ├── DashboardPageClient.tsx, dashboardGridClasses.ts
│   ├── hooks/ the six hooks (keys built from lib/dashboardQueryKey.ts)
│   └── components/ NEW: DashboardHeading, DashboardCard, TileError, NumberTile,
│                   TreatmentMixBar, AttentionRow, DashboardAppointmentDialogs,
│                   DashboardAppointmentView
│                   RESTYLED (same file, same role): AgendaTile, AgendaRow, TreatmentMixTile,
│                   ActionItemsTile (needs attention), FollowupsTile, BirthdaysTile,
│                   ActivityTile, RevenueTile ("coming soon"), skeletons/*
├── features/treatment-types/components/
│                   TreatmentTypeTable, TreatmentTypeTableRow, TreatmentTypeMobileRow,
│                   TreatmentTypeEmptyState, TreatmentTypeDialog, TreatmentTypeColorPicker,
│                   TreatmentTypePreview, TreatmentSquare
├── lib/dashboardQueryKey.ts                       # NEW (data only)
├── features/appointments/api/useAppointments.ts   # + ['dashboard'] invalidation
├── features/soap-notes/api/useSoapNotes.ts        # + ['dashboard'] invalidation
├── components/ui/  Switch/ (NEW); Button (sm), Badge (info, warn), SegmentedControl (count),
│                   TextField (prefix, suffix), Icon/iconPaths (cake)
├── styles/         globals.css (P&C base rules), design-system/plum-crimson.css (+ --page-height)
│                   tokens.css, dashboard.css, design-system/{colors,typography,spacing,
│                   animations,utilities}.css  # DELETED (after the owner's 013 answer)
└── components/ui/icons/{Check,Close,Leaf,Pencil,Plus}Icon.tsx  # DELETED
apps/web/tailwind.config.ts             # Heartwood keys removed
apps/web/messages/{he,en}.json          # data-model §6
apps/web/cypress/e2e/                   # R22: design-tokens deleted, rtl-motion and navigation
                                        # updated, dashboard-redesign + treatment-types NEW
```

The four borrowed values outside the areas are converted before the deletion (research R21.1): Heartwood durations, spacing and `rounded-pill` in `GuestHeader.tsx`, `DrawerGuestContent.tsx`, `FaqItem.tsx`, `Hero.tsx`, `LanguageSwitcher.tsx` (→ the same values in brackets or Tailwind defaults), and `--page-height` (moved to `plum-crimson.css`).

## Key Design Decisions (details in research.md)

1. **Layout A as two stacks and a shared bottom row** (R1): from 1024px row 1 holds a wide stack (today's appointments, the two numbers, mix) and a side stack (needs attention, follow-ups, birthdays) that do not stretch each other; row 2 holds recent activity and monthly revenue side by side, as US1 scenario 2 says. Below 1024px the stacks dissolve (`display: contents`) and `order` gives FR-031's phone order, so each tile and hook exists once.
2. **Dashboard stays current** (R3): one `['dashboard']` key root; the four appointment mutations and the two summary mutations invalidate it. Inactive queries are only marked stale, so other pages make no extra requests.
3. **"פתח" opens the details on the dashboard** (R4): `GET /appointments/:id` on click (the button stays enabled, `aria-busy`), name merged from the action item, 016's details dialog → edit dialog with the calendar's own save and delete; the treatment-types list is read only once the dialog shows; 404 or already cancelled → toast and refresh; focus back to the button, or to the tile title when the row is gone (at once, or once the list refetches). The calendar is not changed.
4. **"הוסף סיכום" lands on the treatments** (R5): a link to `/patients/<id>#patient-section-appointments`; 017's page jumps to the section named in the address once the patient has loaded (its existing `jumpTo`).
5. **"התור הבא"** (R6): the first of today's shown appointments whose start is still ahead; an appointment that has started is never next; computed after mount from `useNow({ updateInterval: 60_000 })` (plain `useNow()` freezes at the first render), so it moves within a minute without a refetch and causes no hydration mismatch. Same clock for the greeting, "היום ב־…" and recent activity.
6. **Numbers and mix without decoration** (R8, R9, R13): plain figures (no count-up, no icons), the mix as a bar whose legend carries every number as text; the ring, sparkline, progress ring and all placeholder data are deleted.
7. **Switch that tells the truth** (R15): not optimistic; on failure an error toast and the real state; generic `Switch` block.
8. **The colour dialog** (R16–R18): the swatches are the tint rule's own saved colours (`TREATMENT_SWATCHES`); an old colour shows as its code and is saved back unchanged; the preview is 016's `CalendarEventBlock` fed by a pure preview item; a refused name explains itself (409 → "כבר יש סוג טיפול בשם הזה."); a price with agorot is no longer rounded on an untouched save.
9. **Heartwood deletion in order** (R21): move the four borrowed values, rewrite the `globals.css` base rules in P&C terms, then delete the files, imports, Tailwind keys and fonts; a repo-wide search proves nothing still refers to them. Waits for the owner's decision about the unmerged 013 branch (2026-12-13: delete fully).

## Implementation Phases (tasks.md expands these)

1. **Setup**: hook inventory re-check and speed baseline before any change.
2. **Foundation**: utils (dashboard, treatment-type, patient) with their `[ASK]` tests listed later; building blocks (`Switch`, `Button sm`, `Badge` tones, `SegmentedControl` counts, `TextField` adornments, `cake` icon); messages; dashboard query-key root and invalidations.
3. **US1 (P1) the day at a glance**: page frame and grid (layout A, phone order), heading with both quick actions (new appointment dialog), today's appointments with "התור הבא", number tiles, treatment mix, title.
4. **US2 (P1) every tile honest**: tile frame and states, the page's loading screen, needs attention with its two working buttons ("פתח" dialogs; "הוסף סיכום" + the patient page's hash jump), follow-ups, birthdays, recent activity, the "coming soon" revenue tile.
5. **US3 (P1) treatment types list**: page, heading, filter with counts, table and phone rows, switch with failure toast, states, title.
6. **US4 (P1) add / edit dialog**: dialog (centred / full screen), fields, validation, server refusal, colour picker, preview.
7. **US5 (P2) phones**: the coordinator walk of both pages and dialogs at 360/390px; fixes go to the owning task's files.
8. **US6 (P1) languages, widths, keyboard, contrast**: coordinator walks; fixes go back to the owning task's files.
9. **Clean-up (FR-043)**: delete the replaced dashboard and treatment-types files and message keys; then (after the owner's 013 answer) move the borrowed values and delete Heartwood.
10. **Tests (`[ASK]`)**: Jest, Cypress updates (R22), the two new specs, 010's tasks marked replaced.
11. **Polish and gates**: hook inventory after, speed after, typecheck, lint, build.

## Notes for the owner

### Decisions taken at the Phase B gate (owner, 2026-12-13: every recommendation approved)

1. **Heartwood vs the unmerged AI assistant (013)**: Heartwood is deleted fully in 018; the assistant is restyled in Plum & Crimson when 013 is merged (research R21.2).
2. **Prices with agorot**: the dialog opens ₪280.50 as "280.5" and the list shows "₪280.50"; whole-shekel prices look as today (FR-024a).
3. **Save errors in the treatment window**: "כבר יש סוג טיפול בשם הזה." for a name in use, "השמירה נכשלה. נסו שוב." otherwise (FR-006).
4. **Preview for short treatments**: exactly the calendar's block; under 30 minutes no time and no dot (FR-029).
5. **010's English-only duration helpers**: deleted, not tested; the new duration and price tests count in their place (FR-044).

### Where the plan follows the mockup or the spec in a way you will see (no decision needed; say so if you disagree)

1. **The side column moves below from 1024px down**: under 1024px every tile is one column in the phone order (needs attention second), with the two numbers side by side; tablets keep the initials circles, phones drop them (FR-031).
2. **Rows on the dashboard are not clickable** (as today); the actions are the buttons, the "פתח לוח שנה" link and the heading buttons.
3. **"פתח" opens the details right on the dashboard**, the same window as in the calendar (with status change and edit); you stay on the dashboard afterwards.
4. **Status names on today's appointments use the patients pages' words** (017: "אושר"), as the mockup draws; the calendar keeps "מאושר".
5. **The birthday line reads "גיל 40"** instead of today's "מלאו 40" (past tense for a birthday still ahead, and gender-free).
6. **Follow-up rows show the phone number under the name** (today's content) where the mockup draws "last visit: August"; the "4 weeks or more" subtitle is your answer.
7. **The revenue tile uses the mockup's longer sentence on every width** (the phone mockup draws a shorter one); it wraps on phones.
8. **On computers, when the right-hand column (needs attention, follow-ups, birthdays) is longer than the left one, the left one ends with empty space below the treatment mix** before the bottom row (recent activity beside monthly revenue). Tiles are never stretched.
9. **The new appointment window from "תור חדש" and the details window from "פתח" load when first opened**, so the dashboard's first load stays as light as today.
10. **Durations are written in the page's language** ("45 דקות"); the old English-only duration helper is deleted rather than tested (FR-044 covers the price helpers and the new duration logic instead).
11. **"נסה שנית" becomes "נסו שוב"** on every tile (gender-free, the same as the error messages). All new Hebrew (✚) and changed (✎) texts in data-model §6 are approved by you on the finished pages.
12. **The swatch names** (ירוק, כחול, סגול, חום, ורוד, טורקיז, אדום, אפור) are only read out by screen readers; they are not shown.

### Follow-ups seen while reading, not part of 018

- New clinics get three starter treatment types at sign-up in colours that are not among the eight swatches (`#3B82F6`, `#A855F7`, `#22C55E`, `apps/api/src/auth/auth.service.ts`), so their edit windows open with no swatch marked (they still show as soft tints). Changing the starter colours is a small server change outside this feature (no backend change here); worth a follow-up.
- Birthdays read one day early when the API runs on a computer set to Israel time (`apps/api/src/dashboard/dashboard.service.ts:277`, local midnight written through `toISOString()`); correct when the server runs in UTC. Seen on the development machine; a small server fix.
- Saving a treatment type or adding a patient does not refresh the dashboard's numbers at once (up to 30 seconds, as today); not asked by the spec.
- (Fixed here after all, T067, owner 2026-12-16: the dashboard wrote times in the web server's zone, UTC on the live site.)
- Fixed here after all (T072): "today" for the dashboard's list and birthdays was the UTC day (`todayIsoDate()`), so between midnight and 02:00/03:00 Israel time the dashboard showed yesterday's list. It is the Israel day now. `todayIsoDate()` itself is unchanged for its other users (the date-of-birth limits).
- The price list writes digits with English grouping and a leading "₪" in both languages (`formatPriceCents`, today's behaviour, kept).
- The calendar page has no address for "open this appointment"; a deep link would let other pages link to it.
- The server's action-items list can carry a third kind ("reminder failed") that nothing produces yet; it will need a row when 009-C's reminders arrive.
- The AI assistant (013) needs its own Plum & Crimson restyle when merged (owner decision 1, 2026-12-13).

### Risks

| Risk | Mitigation |
|---|---|
| A restyle changes behaviour (FR-002) | Handlers and payloads listed in contracts §6–§7; the reviewer diffs each against `HEAD`; moved inline logic has unit tests (`[ASK]`). |
| Deleting Heartwood changes a P&C screen | R21.1's scan lists every borrowed value; each is converted to the same value first; the `globals.css` rewrite is checked by computed styles and a walk of every route at two widths before and after (T003, T053); `pnpm turbo run build` last. |
| The added invalidation causes extra requests | Invalidation of inactive queries only marks them stale; checked in the speed task (request counts per page before and after). |
| Hydration mismatch from time-based text | Greeting, date, count line and "התור הבא" render their time-dependent part after mount only (existing `useMounted` pattern). |
| A hook is lost or doubled at a width | Inventory before (T001) and after; one DOM order; `useIsMobile` decides table vs rows so each hook renders once. |
| Cypress specs wipe the database they run against | Never run against the development API; only `[ASK]` tasks, on the test stack. |
| The build clashes with the dev server's `.next` | The coordinator runs the build once, last (as 016/017). |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Inline `style` with the tint custom properties (`--tint-bg`, `--tint-fg`) on treatment badges, the treatment square, the colour-chooser square and mix segments (Principle VII) | A treatment colour is user data (any hex); same helper (`tintStyle`) and rule as 016/017. Swatches use fixed tint classes, not `style`. | Runtime-generated classes per colour (more code, same effect) |
| Inline `style={{ flexGrow: count }}` on each mix-bar segment (Principle VII) | The share is data; a flex-grow equal to the count draws exact proportions with 2px gaps. | Percent width classes (rounding, and the gaps break the sum); an SVG (more code for a bar) |
| `PatientDetailPageClient` reads `window.location.hash` in an effect (Principle II) | Reading the address is I/O; the decision (`sectionFromHash`) is pure and in utils with a test. | Parsing in the component (logic in a component) |
| Cypress specs in `apps/web/cypress/e2e/`, not next to the components (Principle VII "co-located") | The project's `specPattern` (as 014–017). | A Cypress configuration change for one feature |
| Not a violation, recorded for clarity: tests are written after the code and only when the owner approves each `[ASK]` task | The owner's standing rule; Cypress wipes the database it runs against. 018 is not done until the agreed tests are green and the build passes. | — |
