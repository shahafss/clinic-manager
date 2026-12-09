# Research: Calendar Redesign (016)

**Feature**: `016-calendar-redesign` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

Every decision below is technical and settled by reasoning from the spec, the approved mockup (`apps/web/.impeccable/mocks/round5/`), 015's foundation and the code. Product and design choices were settled in the spec (owner, 2026-12-08) and are not reopened here. Where a decision follows the mockup in a way the owner may notice, plan.md "Notes for the owner" lists it.

---

## R0. Facts about the codebase that the plan depends on

| Fact | Where | Consequence |
|---|---|---|
| FullCalendar 6.1.22: `core`, `react`, `timegrid`, `interaction` are direct dependencies of `apps/web`; `@fullcalendar/daygrid` 6.1.22 is already in the pnpm store and the lockfile as a dependency of `timegrid`, but `apps/web` cannot import it | `apps/web/package.json`, `node_modules/.pnpm/@fullcalendar+daygrid@6.1.22…` | Month view needs `@fullcalendar/daygrid` as a direct dependency (R2). Same version, nothing new is downloaded, but `package.json` and the lockfile change: owner approval (T003). |
| The calendar page is `CalendarPageClient` (state for the four dialogs, the mutations, `appointmentsToEvents` inline) over `CalendarView` (FullCalendar, view state, toolbar, phone List, Day at a glance) | `app/[locale]/(app)/calendar/`, `features/calendar/` | The view state is rewritten around one view kind (R1); the event mapping moves to `packages/utils` (R6). |
| View state today: `currentView: 'week' \| 'day'` plus, on phones, `weekMode: 'agenda' \| 'columns'`; the List keeps FullCalendar mounted but hidden (`sr-only`) so `datesSet` keeps driving the data window | `CalendarView.tsx` | Kept as a pattern for the phone List and the phone Month (R1, R3); the hidden calendar is also made `inert` and `aria-hidden` so screen readers no longer read a calendar that is not shown. |
| Phone breakpoint 640px: `useIsMobile()` (matchMedia) and a direct `window.innerWidth <= 640` read before FullCalendar mounts | `features/calendar/hooks/useIsMobile.ts`, `CalendarView.tsx` | Unchanged (spec Assumptions). |
| FullCalendar callbacks read `event.extendedProps` with casts (`as schemas.AppointmentResponse`, `as string \| undefined`) in five places | `CalendarPageClient.tsx`, `CalendarEventBlock.tsx`, `CalendarAgendaView.tsx`, `CalendarDayGlance.tsx` | Replaced by an id lookup (R6): no casts remain (Principle IV). |
| Treatment colours today: `tintTreatmentColor` / `solidTreatmentColor` / `inkTreatmentColor` (`color-mix` strings over Heartwood variables) applied with inline `style`; a missing colour falls back to `#6B7280` | `packages/utils/src/calendar/tintTreatmentColor.ts`, the three calendar components | Replaced by 015's `treatmentTint` (R5); the three functions and their test are deleted (R17). |
| Status colours today: `STATUS_TOKEN` maps statuses to Heartwood variables, applied with inline `style` | `features/calendar/statusToken.ts` | Replaced by the 015 `pc-status-*` colours as classes in a new `StatusDot` block (R5); the file is deleted. |
| The edit dialog's status control applies the status at once through `POST /appointments/:id/status` (`useApplyAppointmentStatus`), with a local `displayStatus`; any status may be applied at any time (no state machine) | `AppointmentModal.tsx`, `packages/utils/src/appointment/status.ts` | The control moves to the details dialog unchanged in behaviour (R9). |
| Saves go through the parent: `CalendarPageClient` and `DashboardHero` call `mutate(values, { onSuccess: close })`; there is no `onError` anywhere, so a refused save leaves the dialog open with no message and a refused drag only snaps back | both parents | R10 adds the messages. |
| Overlap refusals: HTTP 409 through `AllExceptionsFilter`, body `{ statusCode: 409, error: 'Conflict', message }`. Single appointment, move, resize, edit: `message = 'This time slot overlaps an existing appointment'`. Weekly series: `message = 'Recurring series overlaps an existing appointment on <ISO date-time>'`. A Prisma unique violation also maps to 409 (`'Resource already exists'`) | `apps/api/src/appointments/appointment.service.ts`, `apps/api/src/common/filters/` | The client tells an overlap from other 409s by the message text and reads the clash date from the series message (R10). No backend change. |
| `fetchWithAuth` throws `ApiError(status, body, message)` for non-2xx responses | `apps/web/src/lib/dashboard-api.ts` (`fetchWithAuth`), `apps/web/src/lib/api-client.ts` (`ApiError`) | The dialog reads `status` and `body.message` from it (R10). |
| Messages already exist for the overlap (`appointments.errors.doubleBooking`), the List ("רשימה" / "Agenda"), Day / Week, "+N more", the status names and every dialog label | `apps/web/messages/{he,en}.json` | Reused as they are (FR-026). New texts are listed in data-model §5. |
| The new-patient form inside the new-appointment dialog is `PatientForm` with `compact`; the same component is the Heartwood new-patient page | `features/patients/components/PatientForm/PatientForm.tsx` | R8: a separate Plum & Crimson form for the dialog; `compact` is removed. |
| The details dialog's patient link is `next/link` with `/patients/<id>`: in English it drops the `/en` prefix, so the patient page opens in Hebrew | `AppointmentDetailsModal.tsx` | R9: the language-aware `Link` from `@/i18n/routing` (015's ButtonLink), as 015 did for the auth links (D10). Listed for the owner. |
| `--header-height` is a 015 alias kept only for the calendar; `--page-height` is built from it and is used by 015 screens too | `apps/web/src/styles/tokens.css` | R17: `--page-height` is re-pointed at `--pc-header-h` and the alias is deleted. |
| `apps/web/src/styles/vendor/fullcalendar.css` themes FullCalendar's own DOM with Heartwood variables; it also holds the event block's container queries and three `cal-*` helper classes | that file, imported once from `globals.css` | R12: rewritten with `pc` tokens; the `cal-*` classes go. |
| The 015 building blocks exist: `Button`, `ButtonLink`, `TextField` (`text \| email \| password`), `Card`, `InlineMessage` (`error \| success \| info`), `ErrorTooltip`, `Spinner`, `Icon` (16 icons), `ComingSoon`, `CenteredMessage`, `PastelBand`; 015 FR-016 left the dialog frame, select and date fields and status badges to "the first screen that uses them" | `apps/web/src/components/ui/` | R7, R8: 016 builds them, following the mockup. |
| 015 left the html root on the Heartwood beige until the calendar, patients, dashboard and treatment-types pages move | 015 plan "Follow-ups" | Unchanged: the calendar page paints its own `pc-ground`. |

---

## R1. One view kind (FR-015, FR-020)

**Decision**: replace `currentView` + `weekMode` with one state value `CalendarViewKind = 'day' | 'week' | 'month' | 'threeDay' | 'list'`.

- Tablet and computer offer `day`, `week`, `month`; default `week`.
- Phone (≤ 640px) offers `day`, `threeDay`, `list`, `month`; default `day`.
- FullCalendar view per kind: `day` → `timeGridDay`, `week` → `timeGridWeek`, `threeDay` → `timeGridThreeDay` (the existing custom 3-day view), `list` → `timeGridWeek` (mounted, hidden, drives the data window, as today), `month` → `dayGridMonth` (shown on tablet and computer; mounted and hidden on phones, R3).
- When the breakpoint flips: before the user chooses a view, the default of the new width applies (as today). After a choice, the kind is carried over: `week` ↔ `list` (today a phone "Week" opens the List), `threeDay` → `week`, `day` and `month` stay.
- These rules are pure functions in `packages/utils/src/calendar/calendarView.ts`: `calendarViewsFor(isPhone)`, `defaultCalendarView(isPhone)`, `fullCalendarViewName(kind)`, `adaptCalendarView(kind, isPhone)`. Jest tests are an `[ASK]` task.
- Switching views keeps the date in view (FullCalendar's `changeView` keeps its current date).
- The hidden calendar behind the List and the phone Month is wrapped in an element with `inert` and `aria-hidden="true"` and the existing visually-hidden sizing, so it is neither focusable nor read.

**Alternatives**: keep the two-level state and add `month` (rejected: the phone switch is one level, and the two states encode the same thing twice); unmount FullCalendar for the List and compute the window ourselves (rejected: it duplicates FullCalendar's date maths and Today / Previous / Next).

## R2. Month view on tablet and computer (FR-015 to FR-019)

**Decision**: FullCalendar's own month grid, `@fullcalendar/daygrid` (same library, spec Assumptions), view `dayGridMonth`, with:

- `fixedWeekCount: false` (4 to 6 week rows, as the mockup draws a 5-row December), `showNonCurrentDates: true` (neighbouring days shown muted), `firstDay` from the locale as today (Sunday first in Hebrew).
- `dayMaxEvents: 3` in the month view's options: three chips, then FullCalendar's "+N more" link (`moreLinkContent` reuses `calendar.moreLink`), which opens that day in Day view (`moreLinkClick` set inside `views.dayGridMonth` to a function that calls the same `openDay` as the day number). Owner decision O1, 2026-12-09, replacing the original popover because FullCalendar's popover is not keyboard-complete (R15). The time grid keeps `moreLinkClick: 'popover'` for its phone overlap limit. T052 confirms in the browser that the number counts events and not rows; if it counts rows, `dayMaxEventRows: 4` is used instead.
- Month's weekday row shows the weekday name only (the mockup's `.mh`), through a month-specific `dayHeaderContent`; the Week / Day `CalendarColumnHeader` (weekday + large date) is not used in Month. Month cells are not shaded on Saturday (the mockup's `.mc` has no shading); the existing `.fc-day-sat` / `.fc-day-sun` rules are limited to the time grid.
- `eventDisplay: 'block'` in month, so timed events are chips, not dots; `eventContent` renders `CalendarMonthChip` (patient name, start time, tint; cancelled muted).
- Day number → Day view: `navLinks: true` with `navLinkDayClick`, both set **inside `views.dayGridMonth` only** (set globally they would turn the Week and 3-day column headers into links and extra Tab stops, a behaviour change), calling `changeView('timeGridDay', date)` and setting the view kind to `day`. Empty area of a day → Day view: the interaction plugin's `dateClick`, acting only when `view.type === 'dayGridMonth'`.
- No range selection in month (`selectable: false` for `dayGridMonth` in `views`), so clicking a day never opens a new appointment there.
- Dragging (tablet and computer, owner 2026-12-08): `editable` stays on; `eventDurationEditable: false` for `dayGridMonth`. FullCalendar moves a timed event between days by whole days, keeping its time of day; `eventDrop` goes through the same handler as Week and Day (same overlap check, snap-back and toast, R10).
- Title: FullCalendar's `view.title` (month and year). Previous / Next / Today move by month (FullCalendar does this per view).
- "Range contains today" (the Today button state and the subtitle) is computed from `view.currentStart` / `view.currentEnd`, not from `start` / `end`, because the month's visible range includes neighbouring days. For Day and Week both pairs are equal, so nothing changes there.
- Height: the grid fills the calendar box; when the rows cannot hold three chips (short windows), the month body scrolls inside the box (FR-025). T052 checks 1280×720 and 1280×800.

**Alternatives**: a hand-built month grid (rejected: FR-004 and the spec's Assumptions say restyle the library; FullCalendar already gives drag, "+N more", Today / Previous / Next and the data window); `dayMaxEvents: true` (height-based; rejected because FR-016 fixes three).

## R3. Month view on phones (FR-021)

**Decision**: a custom grid of day cells with coloured dots, and below it the selected day's appointments; FullCalendar stays mounted and hidden in `dayGridMonth` (as the List does with `timeGridWeek`) so `datesSet`, Previous / Next / Today and the data window work unchanged.

- `CalendarMonthDots` (new, `features/calendar/components/`): 7 columns, weekday initials row, one cell per day of FullCalendar's visible range (`datesSet` start to end); days outside the month (`view.currentStart` / `currentEnd`) muted; today's number on the teal circle; the selected day ringed; each cell is a button (44px tall at least) with an accessible name (date and appointment count).
- Dots: the first three appointments of the day in start-time order, one 6px dot each in the treatment's foreground colour; a cancelled appointment's dot is drawn at reduced opacity. No dragging on phones (FR-018).
- Selected day: today when today is in the shown month, otherwise the first day of the month; choosing a cell selects it; moving to another month re-applies the rule. Pure helpers in `packages/utils/src/calendar/monthGrid.ts`: `monthGridDays(rangeStart, rangeEnd)`, `isInMonth(day, monthStart, monthEnd)`, `initialMonthSelection(monthStart, monthEnd, today)`; Jest `[ASK]`.
- The list below: a heading with the day in the List's existing heading format (`formatAgendaDayHeading`, today marked by the List's existing date circle; no new wording) and the day's count with the existing `agendaVisits` word, then `AppointmentListRow`s (R14), or `calendar.agendaNoEvents` when empty. Choosing a row opens the details sheet.

**Alternatives**: FullCalendar's month grid with dot rendering (rejected: day-grid cells lay events in rows, not inline dots, and the selected-day list is not a FullCalendar concept).

## R4. The appointment block (FR-010, SC-003)

**Decision**: one component, three duration tiers, and width-based give-way.

- Tier by duration (pure `appointmentBlockTier(durationMin)` in `packages/utils/src/calendar/blockTier.ts`, Jest `[ASK]`): `short` (< 30 min): one line, patient name then treatment name; no time, no dot. `compact` (30–44): one line, patient name, treatment name, then time range and status dot at the end; the treatment name is the first to give way by width (FR-010: blocks of 30 minutes or more "also" show time and dot; US1 AS-3 "by name where there is room"). `full` (≥ 45): patient name; second line "treatment · time range" and the status dot at the end. This follows the mockup's `event()` function in `build_round5.py`, except that `compact` keeps the treatment name where there is room, as the spec requires.
- Width give-way (narrow columns, overlapping blocks side by side, phone 3 days): the block is a size container (`container-type: inline-size`); below a first width threshold the treatment name hides, below a second the time range hides; the patient name never hides and truncates with an ellipsis. Thresholds are set by T031 so that the phone 3-day view at 390px matches the mockup's phone drawing (treatment hidden in all tiers, time hidden in `compact`) and the 1280px week shows everything; they are written into data-model §2.3.
- Implementation of the container rules: Tailwind 3.4 arbitrary at-rule variants (`[@container(max-width:…)]:hidden`) if they compile; otherwise the two rules live in the calendar stylesheet (R12) as today's `cal-event-*` rules do. T031 decides by compiling.
- Hour height: 64px per hour on tablet and computer, as the mockup draws (phones 88px (T063): a 30-minute visit is a 44px drag and resize target) (today 112px desktop, 128px phone). A 30-minute block is then one line, as the owner's rule and the mockup expect; at 112px the `compact` tier would have room for the `full` layout, contradicting FR-010's drawing. `eventMinHeight: 20` keeps 5–15-minute blocks one readable line (edge case).
- Selected / focused: FullCalendar's focus state gets the mockup's `.sel` look (2px ring in the block's text colour) through the vendor stylesheet.
- Accessible name and hover text (FR-010, US1-7): rendered inside `eventContent` on every render (not in `eventDidMount`, which runs once per element and would keep a stale status or name): the block root carries `title` from `calendar.blockLabel` (patient, treatment, time range, status), the visible text is `aria-hidden`, and a visually hidden span holds the same label, so FullCalendar's focusable event element gets all four as its name however small the block; the status dot keeps its own `aria-label` (`calendar.statusDotLabel`).

**Alternatives**: tiers by rendered height (today's container queries on height; rejected: the owner's rule is by duration, and SC-003 tests durations); a 112px hour (rejected above).

## R5. Treatment tint and status colours without per-element colour classes (FR-009)

**Decision**: compute the tint with 015's `treatmentTint(colorHex)` and hand it to the element as two CSS custom properties, `--tint-bg` and `--tint-fg`, through the `style` attribute; everything else is Tailwind (`bg-[var(--tint-bg)] text-[var(--tint-fg)]`, the dot ring `shadow-[0_0_0_1.5px_var(--tint-bg)]`).

- This is the one inline style in 016. The constitution forbids inline styles; the spec's Assumptions allow one "where a dynamic treatment colour requires it as today", and 015's plan left exactly this to the calendar's plan. A treatment colour is user data (any hex), so no class can be generated for it at build time. Complexity Tracking records it.
- Typing without casts: a declaration file `apps/web/src/types/css-custom-properties.d.ts` augments React's `CSSProperties` with `'--tint-bg'?: string; '--tint-fg'?: string;`. One helper builds the object: `tintStyle(tint: TreatmentTint): CSSProperties` in `apps/web/src/lib/tintStyle.ts` (a two-property object, no branching; presentation glue, not logic). It lives in the app's shared `lib/`, not in `features/calendar/`, because shared building blocks (`TintSwatch`) and the appointments feature use it too, and `components/ui` must not depend on a feature.
- A missing treatment type or colour uses the neutral pair (015 rule); today's `#6B7280` fallback goes.
- Cancelled appointments: `pc-fill` ground, `pc-quiet` text, patient name struck through; the dot keeps its status colour (FR-016 "muted", US1-5).
- Status dots: a new block `components/ui/StatusDot/StatusDot.tsx` maps each status to `bg-pc-status-*` (a constant map, exhaustive over the status union) and always carries a label (visually hidden or `aria-label`), so colour is never the only signal (FR-009).
- FullCalendar is given no `backgroundColor` / `borderColor` for events; our block draws its own ground, and the vendor stylesheet clears FullCalendar's event chrome (as today).

**Alternatives**: one CSS class per saved colour injected at runtime (rejected: a style element built from user data, more code); `backgroundColor`/`textColor` through FullCalendar's event props (rejected: covers FullCalendar's blocks only, not the List, the dots, the dialogs or the chips, and still needs the ring colour).

## R6. Appointment data for the views without casts (Principle II, IV)

**Decision**: a pure mapper and an id lookup.

- `toCalendarItems(appointments, treatmentTypes)` in `packages/utils/src/calendar/calendarItems.ts` returns `CalendarItem[]`: `{ id, start, end, durationMin, patientName, treatmentName, colorHex, status, isCancelled }` (patient name falls back to "—" as today; the treatment name from the type list, raw as today). Jest `[ASK]`.
- `CalendarView` receives `items` and builds FullCalendar's events as `{ id, start, end, title: treatmentName }` only; it keeps a `Map<string, CalendarItem>` and hands the item to the block, chip, List and Day at a glance by id. No component reads `extendedProps`.
- `CalendarView`'s outward callbacks become typed: `onOpenAppointment(id)`, `onMoveAppointment(id, startIso, revert)`, `onResizeAppointment(id, durationMin, revert)`, `onSelectRange(startIso, durationMin)`, `onNewAppointment()`. `CalendarPageClient` keeps a `Map` of the fetched appointments by id for the dialogs.
- The treatment colour for the dialogs comes from the same list (`useTreatmentTypeList`), as today.

**Alternatives**: a Zod parse of `extendedProps` (rejected: parsing our own objects to get types back); keeping the casts (rejected: Principle IV, and the files are being rewritten anyway).

## R7. Dialog frame and the other new building blocks (FR-001, FR-014, FR-022; 015 FR-016)

**Decision**: 016 builds, in `apps/web/src/components/ui/`, the blocks 015 left to "the first screen that uses them", following the mockup:

| Block | Purpose | Notes |
|---|---|---|
| `Dialog` | frame for every calendar dialog | native `<dialog>` with `showModal()` (focus contained by the browser, top layer above the header and FullCalendar's popover), rendered through a portal into `document.body`, because a top-layer dialog still inherits CSS from its DOM ancestors and the dashboard's `.cm-root h2` rule would give it the Heartwood display font (FR-007); browser `<dialog>` defaults reset (Preflight is off); an `initialFocusRef` so forms open on their first field; variants `center` (desktop and tablet; widths 520 / 440px; radius 14px; the mockup's dialog shadow), `fullscreen` (phone new / edit), `sheet` (phone details: bottom, radius 18px top, grab bar); Escape (`cancel` event) and Close call `onClose`; backdrop click closes only the details dialog and sheet (`closeOnBackdrop`; today's new / edit overlay does not close on the backdrop, and entries must not be lost), counted only when both pointerdown and click land on the dialog; on open it remembers `document.activeElement` and gives focus back on close; while open it locks page scrolling (a class on `<html>`, removed on close); `aria-labelledby`; `pc-ui` scope; entry motion 150–200ms, `motion-reduce` none. Rest attributes go to the `<dialog>` (so `data-cy` stays on the dialog). |
| `SegmentedControl` | the view switch and the status choice | a labelled group of buttons with `aria-pressed`; the current option's look is the mockup's `.seg > .on`; options may be disabled; full-width on phones |
| `SelectField` | treatment type | native `<select>` (keeps `cy.select()` and phone pickers), field look of `TextField`, chevron icon, optional leading colour mark (`TintSwatch`), `ErrorTooltip` |
| `TextAreaField` | notes | `TextField` look, min 3 lines, optional `hint` after the label ("(optional)") |
| `Checkbox` | "Repeat weekly" | native checkbox styled as the mockup's `.chk` (18px box, teal when checked), 44px row on phones |
| `StatusDot` | status colour with a label | R5 |
| `TintSwatch` | small square colour mark (treatment) | uses `tintStyle` |
| `Fab` | phone floating action button | 54px teal circle, end side, 18px from the bottom, `aria-label` required |

Existing blocks extended: `TextField.type` adds `'date' | 'time' | 'number'`; `InlineMessage` adds `kind: 'warning'` (`pc-warn-bg` / `pc-warn`, alert icon), as the mockup's `.msg.warn`; `Icon` adds the mockup's `plus`, `right`, `left`, `down`, `clock`, `pencil`, `out` shapes (copied from `ICONS` in `build_round5.py`; `right`/`left` imply direction and are flipped with `rtl:` where they mean previous / next).

Toasts sit below a modal dialog's top layer. 016 never shows a toast while a dialog is open (dialog errors are shown inside the dialog, R10), so this needs no workaround.

**Alternatives**: keep the hand-rolled `div role="dialog"` overlays (rejected: no focus trap, no focus return, no Escape, no scroll lock: FR-014); a dialog library (rejected: new dependency for what `<dialog>` gives).

## R8. The new-appointment and edit dialog (FR-012, FR-022)

**Decision**: `AppointmentModal` keeps its props, its form schema rules, its defaults and its hooks; markup moves to the blocks of R7, in the mockup's order: patient, treatment type, a row of date / time / duration, notes "(optional)", "Repeat weekly" (new only), the warning message (R10), footer.

- **Date and time** become two fields, as FR-012 lists them ("date, time"): `<input type="date">` and `<input type="time" step="900">`. The form keeps `startsAt` semantics: pure `splitDatetimeLocal(value)` and `joinDatetimeLocal(date, time)` in `packages/utils/src/date/datetimeLocal.ts` (Jest `[ASK]`) convert the existing `datetime-local` start values (`initialStartsAt`, the edited appointment) to the two fields and back; `datetimeLocalToIso` stays the last step. The existing label `field.startsAt` ("תאריך ושעה") is no longer shown; two new labels are needed (data-model §5). Hooks: `appointment-starts-at` stays on the date input (it plays the "when" role and is the first of the two), new `appointment-start-time` on the time input.
- **Treatment type** stays a native `<select>` (`treatment-type-select`), with the selected type's `TintSwatch` inside the field, as the mockup's colour mark. Option text keeps today's "name (N min)" with the preset translation.
- **Patient** stays `PatientPicker` (search, list, "create new patient"), restyled as a `TextField`-look input and a menu-look list (015 search results look); hooks unchanged. Today it cannot be used by keyboard (options are `div`s with `onMouseDown` only, "create new patient" acts only on `onMouseDown`, the list closes 200ms after blur, and the dialog's `<label htmlFor="patientId">` points at an input with no `id`), so booking fails FR-027 / SC-007. 016 makes it an accessible combobox (T041): `role="combobox"` input with `id="patientId"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`; `role="listbox"` / `role="option"` list; Arrow keys move, Enter chooses, Escape closes; "create new patient" works on click and Enter; mouse choice keeps `onMouseDown` with `preventDefault` so the blur timer does not race it. Search, results, hooks and outcomes are unchanged; this is an accessibility fix required by FR-027, not new behaviour.
- **Date-of-birth clean-up** (empty string → `undefined`) is inline in `PatientForm` today; both forms need it, so it becomes a pure `normalizeOptionalDate(value)` in `packages/utils/src/date/` (T025a) used by `PatientForm` and `AppointmentNewPatientForm`, instead of a second inline copy (Principles II, III).
- **New patient inside the dialog**: a new Plum & Crimson component `features/appointments/components/AppointmentNewPatientForm/AppointmentNewPatientForm.tsx` with the same fields, ids (`fullName`, `phone`, `email`, `mainComplaint`, `notes`, `dateOfBirth`), Zod schema (`schemas.createPatientSchema`), mutation (`useCreatePatient`), date-of-birth sanitising, generic error text and hooks (`patient-form-submit`) as `PatientForm` in create mode; it calls `onCreated(patient)` exactly as today. `PatientForm` stays Heartwood for the new-patient page and loses its `compact` prop (its only user moves). This keeps one look per component (constitution VII) without a look switch inside a shared form.
- **Phone (≤ 640px)**: the same component renders `Dialog variant="fullscreen"`: a 60px top bar with Close, the title and Save (`type="submit" form="appointment-form"`, hook `appointment-modal-submit`); no footer; in edit mode Delete sits at the end of the form. In the new-patient view the top bar's Save submits the patient form (`form="new-patient-form"`, hook `patient-form-submit`), and Close returns to the appointment (as Cancel does today in that view). Desktop keeps the footer: Cancel (`appointment-modal-cancel`) and Save; Delete at the footer's start in edit mode. On phones there is no separate Cancel button (the mockup draws only Close; Close plays that role).
- **Submitting**: `onSubmit` returns a promise; the dialog shows the loading Save button while it runs and catches the failure (R10). The status control leaves this dialog (R9).
- Validation messages are today's (the form schema's English strings, shown in both languages as today; listed in 015's follow-ups), shown as `ErrorTooltip`s through the field blocks.

**Alternatives**: one `datetime-local` field (rejected: FR-012 names date and time as the mockup lays them out); a custom treatment dropdown with colour marks in the options (rejected: new keyboard and screen-reader behaviour for no stored-data gain; the selected value shows its mark).

## R9. The details dialog and sheet (FR-011, FR-022)

**Decision**: `AppointmentDetailsModal` becomes the mockup's details dialog: header with the patient's initials (015's `fullNameInitials` from `@clinic/utils/dashboard`) on the treatment tint, the patient name as `h2`, "treatment · N min" below (existing `details.durationValue`); a definition list with date (`formatDateLong`), time range (`formatTimeRange`) and notes (`details.noNotes` when empty); the status choice; a footer with the way to the patient's page and Edit.

- **Status**: `AppointmentStatusControl` moves here (hook `appointment-status-control` on its group, `status-btn-<STATUS>` on each option, current option `aria-pressed="true"` and disabled, as today). Choosing applies `useApplyAppointmentStatus` at once with the local `displayStatus`, exactly the edit dialog's behaviour today; on failure the previous status is restored and `appointments.errors.saveFailed` shows inside the dialog. Layout: `SegmentedControl` across the dialog on tablet and computer; on phones the mockup's wrapping 36px chips.
- **Patient link**: `ButtonLink` (language-aware `Link` from `@/i18n/routing`) to `/patients/<id>` with `data-testid="appointment-patient-link"` and the existing label `modal.viewPatientProfile`; it still closes the dialog on click.
- **Edit**: `Button variant="secondary"` with the pencil icon and the existing label `details.edit` (`appointment-details-edit`).
- **Phone**: `Dialog variant="sheet"`, status chips 36px tall (FR-022), the two footer actions side by side at full width, 44px.

## R10. Showing refusals (FR-013, SC-005)

**Decision**: one pure classifier and three places that show its result.

- `classifyAppointmentSaveError({ status, message })` in `packages/utils/src/appointment/saveError.ts` (Jest `[ASK]`): `{ kind: 'seriesOverlap', clashAt: string }` when status is 409 and the message matches `Recurring series overlaps an existing appointment on <ISO>` (the ISO is returned); `{ kind: 'overlap' }` for 409 with a message containing `overlaps an existing appointment`; `{ kind: 'other' }` for anything else (other 409s, network failures, 5xx).
- A small web helper `features/appointments/lib/readApiError.ts` turns an unknown thrown value into `{ status, message }` (`instanceof ApiError`, `body` narrowed with a type guard, no cast).
- **Dialog save** (new or edit, single or series; calendar and dashboard): the dialog stays open with all entries, Save returns to normal, and an `InlineMessage kind="warning"` appears at the end of the form body (where the mockup draws it): `errors.doubleBooking` for `overlap`; `errors.doubleBookingSeries` with the clash date (`formatDateLong(clashAt, locale)` plus the time) for `seriesOverlap`; `errors.saveFailed` (`kind="error"`) for `other`. The message clears when the user changes a field or saves again. Delete failures show `errors.saveFailed` the same way.
- **Drag and resize** (Week, Day, 3 days, Month): on failure `revert()` (as today) and an error toast through 015's `useToast()`: `errors.doubleBooking` for overlaps, `errors.saveFailed` otherwise.
- **Parents**: `CalendarPageClient` and `DashboardHero` switch from `mutate(…, { onSuccess })` to `await mutateAsync(…)` inside the promise the dialog awaits; on success they close as today. `DashboardHero`'s change is limited to that handler (its look is untouched, FR-007).

## R11. Toolbar and phone frame (FR-008, FR-020, FR-022)

- **Tablet and computer**: one row, wrapping into two below about 1100px (title block on the first row, controls on the second, start-aligned) so English never overlaps (edge case 768–1280px). Title block: the range title as the page's only `h1` (22px, `pc-plum`), the subtitle under it (13px `pc-quiet`): "Today" / "This week" as today, month and year for other ranges, and in Month view "This month" (new text) when the month contains today, otherwise nothing (the title is already the month and year). Then Previous and Next as 40px quiet icon buttons (`right` / `left` glyphs, mirrored by direction), Today as a secondary button (while the range contains today: `pc-teal-soft` ground, `pc-teal-ink` text, `data-in-range="true"`), the `SegmentedControl` (Day, Week, Month), and the primary Button "+ New appointment" with the existing `calendar.newAppointment` text.
- **Phone**: first row title block, Today (secondary, small), Previous, Next; second row the four-option `SegmentedControl` at full width, 36px tall (mockup). The "+" button is replaced by the `Fab` (same hook, same handler). The FAB sits above the grid's bottom-end corner and never covers the List's last row (the List gets bottom padding equal to the FAB area).
- **Page frame** (`CalendarPageClient`): `pc-ui`, `pc-ground` page with 18/24/24px padding from 641px, none on phones; the white calendar box radius 12px with a `pc-hair` edge (no edge or radius on phones); the box fills `--page-height` and the grid scrolls inside.

## R12. FullCalendar stylesheet (FR-004, FR-008)

**Decision**: rewrite `apps/web/src/styles/vendor/fullcalendar.css` in place with `--pc-*` tokens only, keeping it the one place that styles FullCalendar's own DOM (Tailwind cannot reach it). From the mockup's `.calendar` section:

- Grid lines `pc-hair`; hour labels 12.5px `pc-quiet`, on the line as today; header cells: weekday 13px `pc-quiet`, date 21px weight 600 `pc-plum`; today's header `pc-teal-soft` ground with `pc-teal-ink` text; today's column a very light teal ground; Saturday a very light grey ground (the mockup shades Saturday only); two new tokens hold these two grounds (data-model §1).
- Current-time line 2px `pc-crimson` with a 10px dot at its start (mockup `.nowl`); the current-time label (kept, spec Assumptions) in the gutter, 12px `pc-crimson` on a white backing, fed by `--cal-now-label` as today.
- Event chrome cleared (as today); focus ring on events, "+N more" links and nav links: 2px `pc-teal`; the selected event the mockup's `.sel` ring.
- "+N more" link 12.5px `pc-teal-ink`; popover in the 015 menu look (white, `shadow-pc-pop`, radius 10px, padding 6px), title 13px `pc-plum`, close button with a 44px target on phones.
- Month grid (mockup `.month`, `.mc`): weekday row 13px `pc-quiet`; cells padding 8px, gap 4px; day number 14px weight 500 (muted for neighbouring days, the teal circle for today); chips are our component (R2).
- Selection highlight: `pc-teal-soft` at reduced opacity.
- Phone rules (≤ 640px): gutter 48px, header date 18px.
- Hour height: one token, `--pc-cal-hour` 64px; phones 88px (T063) (R4).

The file stays a vendor stylesheet (it is not a CSS Module and holds no component's own styles except, if T031 needs them, the two container-query rules of R4).

## R13. "Day at a glance" panel (spec Assumptions)

Kept, restyled to the mockup's card and list-row look: a 288px white panel on the end side of the Day view with a `pc-hair` start edge; the label (existing `dayAtAGlance`) as an `h2`, 13px weight 600 in `pc-quiet`; the count line (existing `agendaVisits`) 22px `pc-plum`; the weekday and date in `pc-quiet`; the day's appointments as `AppointmentListRow`s in compact density. Hooks unchanged. `groupEventsByDay` unchanged. `countActiveVisits` today reads `extendedProps.status`; since the panel now receives `CalendarItem`s (no `extendedProps`), it is changed to read the item's `isCancelled` (T023a), otherwise cancelled visits would be counted without any type error. The count's meaning is unchanged.

## R14. List rows (FR-009, FR-020, FR-021)

**Decision**: one row component, `features/calendar/components/AppointmentListRow/AppointmentListRow.tsx`, for the phone List, the phone Month's day list and the Day at a glance panel: the mockup's `.arow2` (tinted ground, radius 9px, start and end time stacked in a 54px column, patient name 600, "treatment · N min" below, status dot at the end). Because the List is where FR-009 names the status in words, the row shows the status name next to the dot (12.5px), not the dot alone. It is a button (hooks: `calendar-agenda-event` in the List, `calendar-day-glance-event` in the panel, new `calendar-month-day-event` under the phone Month), accessible name from `calendar.blockLabel`. Cancelled rows muted as in R5.

The List's day headings follow the mockup's `.aday` (14px 600; today in `pc-teal-ink` with the existing "today" marker kept as the date circle); empty days keep `agendaNoEvents`.

## R15. Accessibility details (FR-014, FR-027, FR-028, SC-007)

- `eventInteractive: true` makes every FullCalendar event focusable and opens it with Enter (FullCalendar 6). "+N more" links and month day numbers (nav links) are FullCalendar anchors; T064 confirms each is reachable by Tab and works with Enter and Space; if one is not, `moreLinkDidMount` / `dayCellDidMount` add `tabindex="0"` and a key handler.
- One `h1` per page (the range title); dialog titles are `h2`.
- Focus order: toolbar (title is not focusable), Previous, Next, Today, view switch, New appointment, then the grid (column header nav links in Month), then the Day at a glance panel; the FAB is last in the phone order.
- Contrast to check in the audit (T065): tint pairs (015: ≥ 5.0:1 by construction), `pc-teal-ink` on `pc-teal-soft` (today's header), `pc-quiet` (#6a6470) on the today column and Saturday grounds and on `pc-fill` (cancelled), the muted neighbouring-month day numbers, the crimson time label, white on `pc-teal` (Today circle, FAB, primary).
- Open limit (FR-027, not FR-004; owner question): the "+N more" popover is not keyboard-complete. FullCalendar 6.1.22 does not move focus into the popover, the close control is a non-focusable `<span>` with only a title (`closeHint`), focus is not returned to the link on close, and there is no popover render hook. Escape does close it. **Resolved for Month (owner decision O1, 2026-12-09):** Month's "+N more" opens that Day instead (R2, T093). The gap remains only for the time grid's "+N more" on phones (at most two side by side), where opening Day from Day view would do nothing; it is accepted there. Two smaller limits remain on Month's link and come from FullCalendar 6.1.22 itself: it always renders `aria-expanded="false"` / `aria-controls` on "+N more", so screen readers announce it as collapsed though no popover opens (not patched, FullCalendar re-adds it on every render); and after activation focus drops to the page, as it already does for the day-number links, because the link leaves the DOM when the view changes.
- Motion: dialogs fade 150ms, the sheet slides 200ms, the "+N more" popover appears without animation; all `motion-reduce:animate-none`.

## R16. Existing Cypress specs affected (FR-030)

Listed now, changed only in `[ASK]` tasks:

| Spec | What no longer holds | Update |
|---|---|---|
| `calendar-toolbar.cy.ts` | asserts `bg-terra-soft` on Today and `font-bold` on the active view | assert `data-in-range="true"` and `aria-pressed="true"` |
| `calendar-renders.cy.ts` | `font-bold` on the active view; "background colour" assertions read the block's inline style | `aria-pressed`; assert the block's `style` carries `--tint-bg` |
| `calendar-agenda.cy.ts` | the two-step phone switch (click Week, then List / Columns); `font-bold` on the List option | one switch: click the List or "3 days" option directly; `aria-pressed` |
| `calendar-event-block.cy.ts` | cancelled blocks carry `.opacity-60` (also used as a `.not()` filter); the block's `style` matches `background-color` | assert `data-status="CANCELLED"`; assert `--tint-bg` in `style` |
| `calendar-day-glance.cy.ts` | expects `appointment-modal` after clicking a rail card, but a rail card opens the details (a mismatch already there today) | expect `appointment-details-modal` |
| `appointment-lifecycle.cy.ts` | status buttons inside the edit dialog | status buttons inside the details dialog (no Edit step) |
| `new-patient-and-appointment.cy.ts`, `existing-patient-appointment.cy.ts` | type a `datetime-local` value into `appointment-starts-at` | type the date into `appointment-starts-at` and the time into `appointment-start-time` |
| `calendar-grid.cy.ts`, `patient-picker-initial-list.cy.ts`, `dashboard-quick-actions.cy.ts` (opens `appointment-modal` from the dashboard) | none expected (FullCalendar class names and hooks stay) | run to confirm |

Where they run: the project's CI runs the whole Cypress suite (`continue-on-error`) on pull requests to `master`, which the owner opens; a single spec cannot be run there on its own, and there is no local test stack. The CI web job installs with `--frozen-lockfile`, so T003's lockfile change must be in the owner's commit. FullCalendar drags are unreliable to simulate in Cypress: where a drag cannot be driven, the spec asserts the move through the same API call the drop makes and checks the snap-back by stubbing a 409 response (`cy.intercept`).

New specs (`[ASK]`): `calendar-month.cy.ts` (desktop month: chips, "+N more", day → Day view, drag keeps time, no dragging on phone), `calendar-phone.cy.ts` (390px: switch, FAB, full-screen new appointment, sheet, status change), `appointment-overlap.cy.ts` (dialog warning for single and series, toast and snap-back on drag). They follow the existing specs' fixtures and run only on the test stack, never against the development API (they reset the database).

## R17. What 016 deletes (FR-031)

| Deleted | Last user |
|---|---|
| `features/calendar/components/CalendarWeekModeToggle/` | merged into the phone switch |
| `features/calendar/statusToken.ts` | replaced by `StatusDot` |
| `packages/utils/src/calendar/tintTreatmentColor.ts` and `.test.ts`, and their export | the three calendar components |
| Heartwood rules of `styles/vendor/fullcalendar.css` and the classes `cal-event-block`, `cal-event-name`, `cal-event-subtitle`, `cal-event-time-row`, `cal-card`, `cal-add-btn-glow`, `cal-day-glance` | rewritten (R12) |
| `tokens.css`: `--header-height` (`--page-height` re-pointed at `--pc-header-h`), all `--calendar-*` variables, `--color-status-*`, `--modal-*` | calendar, old dialogs; each searched before deletion |
| `components/ui/icons/PinIcon.tsx`, `ChevronLeftIcon.tsx`, `ExternalLinkIcon.tsx` | calendar toolbar, the two dialogs (searched before deletion; `PlusIcon`, `ChevronRightIcon`, `PencilIcon` stay: patients and treatment-types use them) |
| `PatientForm`'s `compact` prop | the appointment dialog |
| `calendar.columnsMode` message key | the old phone switch (the "3 days" option has its own new text) |
| `appointments.field.startsAt` message key, if no other user remains after the date / time split (searched first) | the dialog |

**Not deleted**: `cm-num`, `cm-scroll`, `cm-kicker`, `cm-lift` (dashboard, treatment-types); `PlusIcon`, `ChevronRightIcon`, `PencilIcon`; `appointments.errors.invalidTransition` (unused today, not the calendar's to remove); `useIsMobile`; everything Heartwood used by the patients pages, the dashboard or the treatment-types page.

## R18. Dependency (FR-004, spec Assumptions)

`@fullcalendar/daygrid` `^6.1.22` added to `apps/web/package.json`; `pnpm install` at a moment the owner agrees to (it touches the lockfile; the version is already in the store, so nothing new is downloaded). Until it is installed, the Month tasks cannot compile; they come after the install in the task order.

## R19. Speed (SC-009)

Before any change, the coordinator records on the running dev server the median Largest Contentful Paint and the time until the week's blocks are drawn (`performance.now()` when `[data-cy="calendar-event-block"]` first appears) for `/calendar` and `/en/calendar`, five reloads each, same window size (T002). After the work: the same for Week and for Month. Tolerance 10% on development timings (as 015's D20).

## R20. Next.js 16

The calendar route files stay as they are (`page.tsx` thin shell, `CalendarPageClient`); only `loading.tsx` is restyled. No new route, no Server Action, no new query key. `apps/web/AGENTS.md` applies to the implementer as in 015.
