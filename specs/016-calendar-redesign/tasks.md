---
description: 'Task list for 016-calendar-redesign'
---

# Tasks: Calendar Redesign — Plum & Crimson Calendar, Month View and Appointment Dialogs

**Input**: Design documents from `specs/016-calendar-redesign/`: spec.md (approved 2026-12-08), plan.md, research.md (R0–R20), data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: Mandatory per constitution Principle V (Jest for `packages/utils`, Cypress for web flows). **Owner rule: ask before writing or running any test.** Every test task is marked **[ASK]**. The coordinator asks the owner before delegating it, and runs only the minimum needed: the named spec or file, never the full suite. The tests are still required for the Definition of Done; the owner decides when they are written and run.

**Visual source of truth**: `apps/web/.impeccable/mocks/round5/app-mockups.html`.
- Styles: `round5/src/app.css`, the `.calendar`, `.month`, `.dlg`, `.phone` and `.arow2` rules.
- Markup and generators: `round5/build_round5.py`: `event()`, `month_grid()`, `month_phone()`, `agenda()` and `ICONS`.
- The dark top bar, the dashed note strips and the captions are mockup tooling, not part of the design.

**Where the spec and the mockup disagree, the spec wins**:
- existing wording stays (FR-026);
- behaviour stays (FR-002);
- existing hooks stay (FR-029);
- every case is listed in plan.md "Notes for the owner".

Exact sizes and colours are in data-model.md §1 and §3.4. Views, dialogs, behaviour on refusal and every hook are in contracts/ui-contract.md.

**Global rules for every task**:

- **Styling**:
  - Use Tailwind utilities with the `pc` tokens only.
  - In a 016 file never use:
    - a Heartwood name (`bg-canvas`, `bg-surface*`, `text-ink*`, `border-line*` (the Heartwood one; the `pc` one is `border-pc-line`), `terra`, `font-display`, `rounded-pill`, `var(--ink)`, `var(--surface)`, `var(--calendar-*)`, `var(--color-status-*)`, `var(--modal-*)` …);
    - a literal colour;
    - a new `*.module.css`.
  - The Tailwind scale names (`text-sm`, `p-4`, `gap-3`, `rounded-md`, `shadow-md` …) are **Heartwood values** in this project. Write every size, padding, margin and gap as a bracket px value (`h-[40px]`, `text-[13.5px]`, `px-[9px]`). Use `rounded-pc-*`, `shadow-pc-*`, `ease-pc` and `duration-150`.
  - `font-medium`, `font-semibold` and `font-bold` are fine.
  - Every `<input>`, `<select>` and `<textarea>` sits inside `.pc-ui`, so it inherits Rubik.
- **The one inline style**: `style={tintStyle(tint)}`, which sets only `--tint-bg` and `--tint-fg` (research R5, plan Complexity Tracking). No other `style` attribute. The only exception is FullCalendar's own `--cal-now-label` variable, which already exists and stays as it is.
- **FullCalendar's own DOM** is styled only in `apps/web/src/styles/vendor/fullcalendar.css`, with `var(--pc-*)` tokens.
- **Preflight is off**:
  - reset margins on `h1`–`h3`, `p` and `dl`/`dd` (`m-0`);
  - lists: `list-none m-0 p-0`;
  - every border needs `border-solid` (with `border-0` first when only one side is wanted);
  - plain buttons need `bg-transparent border-0 p-0 cursor-pointer`;
  - links need `no-underline` where the design has none.
- **Direction**:
  - Use logical utilities only (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`); never `left` or `right`.
  - Previous and Next glyphs are flipped with `rtl:` so they point the reading direction.
  - Times and dates inside Hebrew text get `<bdi>` where the order could break.
- **States**: every interactive element 016 builds or restyles has these looks:
  - default, hover and pressed (`active:`);
  - keyboard focus: the `.pc-ui` ring, or the inset teal edge on fields;
  - disabled, where it can be disabled;
  - loading and error, where the task names them.
- **Code**:
  - One React component per `.tsx` file.
  - No `any` and no casts (`as`), including on FullCalendar's `extendedProps`: look items up by id (R6). `const` by default.
  - No logic or formatting helpers inside components; pure logic goes to `packages/utils`.
  - Client components import `@clinic/utils` only through subpaths (`@clinic/utils/calendar`, `/appointment`, `/date`, `/treatment-type`, `/dashboard`), never through the root barrel, which pulls in `node:crypto`.
- **Behaviour**:
  - Do not change handlers, payloads, schemas, API calls, query keys, the recurrence rule string or message values, unless the task says so.
  - Every hook in contracts §5.1 stays on the element playing the same role. New hooks are those in contracts §5.2.
- **Messages**:
  - Every new `t('…')` key must exist in both `apps/web/messages/he.json` and `en.json`; keys are not type-checked.
  - No user-visible text is hard-coded.
  - The product says "פגישה", never the mockup's "תור".
- **Motion**: every animation utility is paired with `motion-reduce:animate-none`. Transitions are colour or opacity only, 150ms. Dialogs fade in 150ms and the sheet slides in 200ms (data-model §1).
- **Next.js**: this is Next.js 16.5 and React 19.3, not the versions `CLAUDE.md` names. Read `apps/web/AGENTS.md` before touching a route file. Links and navigation hooks come from `@/i18n/routing`.
- **Shell**:
  - The owner's dev servers run on ports 3000 (web) and 4000 (API). Never stop or restart them, never start a second dev server, and never start a watch-mode command.
  - Give every command a timeout through the tool's own timeout setting (the `timeout` program does not exist on this Mac).
  - **Never run `pnpm db:seed`. Never run a Cypress spec against the owner's development API**: the specs wipe the database they run against.
  - Never run `pnpm install`; only the coordinator runs it, in T003.
  - Do not write or run tests unless the task is an approved `[ASK]` task.
  - **Do not commit, branch, stash or push.** Git is the owner's.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task).
- **[Story]**: US1–US5 from spec.md.
- **[ASK]**: test task. The owner must approve it before it is written or run.
- **[COORD]**: done by the coordinator, not delegated to the implementer. This covers checks in the built-in browser against the owner's running dev server, the dependency install and the build.

---

## Phase 1: Setup

**Purpose**: record what must not change, before anything changes, and make the month grid available.

- [X] T001 [COORD] Record the hook inventory before the change in `specs/016-calendar-redesign/hook-inventory.md`, under a "Before" heading.
  - List every `data-cy` and `data-testid`, with its file and the role of its element, in:
    - `apps/web/src/features/calendar/`;
    - `apps/web/src/features/appointments/`;
    - `apps/web/src/app/[locale]/(app)/calendar/`;
    - the `compact` branch of `apps/web/src/features/patients/components/PatientForm/PatientForm.tsx`.
  - It must agree with the "Before" column of contracts §5.1. Note any difference for the coordinator to settle before Phase 2 (FR-029, SC-008).
- [X] T002 [COORD] Record the speed baseline in `specs/016-calendar-redesign/baseline-performance.md` (research R19).
  - Run on the owner's running dev server, in the built-in browser, at 1440×900 with the cache disabled.
  - Pages: `/calendar` and `/en/calendar`, Week view, signed in.
  - Reload five times. Note the median Largest Contentful Paint (`PerformanceObserver`).
  - Also note the median time until the first `[data-cy="calendar-event-block"]` appears (`performance.now()` from a `MutationObserver` started at navigation).
  - Development timings are noisy: they are used only to compare before and after on the same server (SC-009).
- [X] T003 [COORD] Add `"@fullcalendar/daygrid": "^6.1.22"` to `dependencies` in `apps/web/package.json`, next to the other `@fullcalendar/*` entries, and add `'@fullcalendar/daygrid'` to `transpilePackages` in `apps/web/next.config.mjs` beside the other four.
  - This runs in the checkout where Phase C is implemented (plan.md "Where Phase C runs"). The lockfile change must be part of the owner's commit, because CI installs with `--frozen-lockfile`.
  - Then run `pnpm install` from the repository root, at the moment the owner agrees to.
  - Confirm that the lockfile change only adds the direct dependency (the version is already in the store).
  - Confirm that `import dayGridPlugin from '@fullcalendar/daygrid'` type-checks: `pnpm --filter web typecheck`.
  - **Needs the owner's approval of the dependency at the Phase B gate.** Every Month task comes after it (research R18).

---

## Phase 2: Foundational (blocks every story)

**Purpose**: tokens, the new building blocks, the pure logic and the messages that every story uses.

### Design language

- [X] T004 Add the five tokens of data-model §1 to `:root` in `apps/web/src/styles/design-system/plum-crimson.css`: `--pc-cal-hour`, `--pc-cal-today`, `--pc-cal-off`, `--pc-shadow-dialog` and `--pc-shadow-fab`. Give each a one-line comment naming its mockup source. Change no existing token.
- [X] T005 Extend `apps/web/tailwind.config.ts` (data-model §1). Change or remove no existing entry.
  - Colours: `pc.cal-today` and `pc.cal-off` (from the variables).
  - `boxShadow`: `pc-dialog` and `pc-fab`.
  - `borderRadius`: `pc-3xl` (18px).
  - Keyframes and animations:
    - `pc-dialog-in`: opacity 0 → 1, 150ms, `var(--pc-ease)`;
    - `pc-sheet-in`: translateY(24px) with opacity 0 → none and 1, 200ms, `var(--pc-ease)`.
- [X] T006 [P] Create `apps/web/src/types/css-custom-properties.d.ts`.
  - Augment React's `CSSProperties`: `declare module 'react' { interface CSSProperties { '--tint-bg'?: string; '--tint-fg'?: string; } }`.
  - Make sure `apps/web/tsconfig.json`'s `include` covers it; add the path if it does not.
  - No cast anywhere (research R5).
- [X] T007 Create `apps/web/src/lib/tintStyle.ts`, after T006. It goes in the shared `lib/`, not in a feature folder, because `components/ui/TintSwatch` and the appointments feature use it too.
  - Signature: `export function tintStyle(tint: TreatmentTint): CSSProperties`. `TreatmentTint` comes from `@clinic/utils/treatment-type`.
  - It returns `{ '--tint-bg': tint.background, '--tint-fg': tint.foreground }`. Nothing else, no branching (research R5).

### Building blocks (`apps/web/src/components/ui/`, research R7, data-model §3.1–§3.2)

- [X] T008 [P] Add the icons `plus`, `right`, `left`, `down`, `clock`, `pencil` and `out` to `apps/web/src/components/ui/Icon/iconPaths.ts`.
  - Copy the paths from `ICONS` in `apps/web/.impeccable/mocks/round5/build_round5.py`.
  - Add the names to the icon-name union. The `Icon` component itself does not change.
- [X] T009 [P] Add `kind: 'warning'` to `apps/web/src/components/ui/InlineMessage/InlineMessage.tsx`.
  - Look: `bg-pc-warn-bg`, `text-pc-warn`, the `alert` icon, `role="alert"`, the mockup's `.msg.warn`.
  - The existing kinds do not change.
- [X] T010 [P] Extend `type` in `apps/web/src/components/ui/TextField/TextField.tsx` with `'date' | 'time' | 'number'`.
  - For date and time, keep the native picker indicator and show the value with `tabular-nums`.
  - Every existing behaviour (label, `ErrorTooltip`, `ref`, autofill) stays.
- [X] T011 Create `apps/web/src/components/ui/Dialog/Dialog.tsx`, after T005. Follow data-model §3.1, contracts §4 and research R7.
  - Props: `variant: 'center' | 'fullscreen' | 'sheet'`, `width?: 'md' | 'sm'` (520 / 440px), `labelledBy`, `onClose` and `children`. Rest attributes go to the `<dialog>`.
  - Use a native `<dialog>` opened with `showModal()` in an effect, **rendered through `createPortal(…, document.body)`** (as `ToastProvider` does). A dialog in the top layer still inherits CSS through the DOM tree: rendered inside the dashboard's `.cm-root`, its `h2` would take the Heartwood display font (`.cm-root h2` in `styles/dashboard.css` and `design-system/utilities.css` beats `.pc-ui` inheritance and `font-pc`), which breaks FR-007.
  - Preflight is off, so the browser's own `<dialog>` styles apply. Reset them: `m-0 p-0 border-0`, `bg-white text-pc-body`, and for `fullscreen` also `w-full h-full max-w-none max-h-none`; anchor `sheet` to the bottom (`mt-auto mb-0`, full width).
  - Props also include `initialFocusRef?: RefObject<HTMLElement>`. After `showModal()`, focus it when given; otherwise the browser's default applies, which is the first focusable element. Forms point it at their first field (T043); details use the default (Close).
  - `variant` may change while the dialog is open, because `useIsMobile` starts `false` and settles after mount. The open/close effect must not depend on `variant`, so a change only swaps classes and does not reopen or replay the opening.
  - Closing:
    - the `cancel` event (Escape) calls `preventDefault()` then `onClose`;
    - a click on the backdrop closes only when the `closeOnBackdrop` prop is set (the details dialog and sheet set it; the new and edit forms do not, as today, so entries are never lost). It counts only when both `pointerdown` and `click` land on the `<dialog>` itself, so a text selection that ends outside does not close it;
    - `fullscreen` has no backdrop.
  - Focus and scrolling:
    - on open, remember `document.activeElement`; on close, give focus back to it;
    - while open, put a class on `<html>` that sets `overflow: hidden`. Add the class as a `pc-` rule in `plum-crimson.css`.
  - Looks:
    - `center`: radius 14px, `shadow-pc-dialog`, `::backdrop` in `pc-overlay`, max height 90vh, the body scrolls;
    - `fullscreen`: the whole viewport, white, no radius;
    - `sheet`: at the bottom, full width, `rounded-t-pc-3xl`, a 38×4px `pc-line` grab bar, max height 85vh.
  - Scope it to `pc-ui`. Entry animation `animate-pc-dialog-in` (or `animate-pc-sheet-in`) with `motion-reduce:animate-none`.
  - Lifecycle: parents mount and unmount dialogs conditionally, and React Strict Mode runs effects twice in development. The effect cleanup must:
    - call `close()`;
    - remove the `<html>` scroll-lock class;
    - restore focus only if the remembered element is still connected (`isConnected`). Otherwise do nothing; the parent restores focus (T045).
  - The dialog adds no header or footer of its own: those are its children's.
- [X] T012 [P] Create `apps/web/src/components/ui/SegmentedControl/SegmentedControl.tsx` (data-model §3.1).
  - Props: `label` (the group name), `options` (`{ value, label, disabled?, ...rest }`, where rest carries `data-cy`), `value`, `onChange`, `fullWidth?` and `size?: 'md' | 'phone'`.
  - Markup: a `role="group"` with `aria-label`, containing buttons with `aria-pressed`. A `groupProps` rest object goes to the group, so `data-cy="appointment-status-control"` can sit on it (T040).
  - Look of the mockup's `.seg`. The phone size is 36px tall, with options sharing the width.
- [X] T013 Create `apps/web/src/components/ui/SelectField/SelectField.tsx`, after T008. It is a native `<select>`.
  - Look: the `TextField` look with `appearance-none`.
  - The `down` icon sits at the end. An optional `leading` node (the colour mark) sits at the start, with the text padded around it.
  - Props: `label`, `error` (through `ErrorTooltip`) and `ref` forwarding.
- [X] T014 [P] Create `apps/web/src/components/ui/TextAreaField/TextAreaField.tsx`.
  - The `TextField` look, min height 88px, `resize-y`.
  - An optional `hint` after the label, in `pc-quiet` (for example "(optional)").
  - `error` and `ref` forwarding.
- [X] T015 [P] Create `apps/web/src/components/ui/Checkbox/Checkbox.tsx`, styled as the mockup's `.chk`.
  - A native checkbox: an 18px box, radius 5px, a 1px inset `pc-field` edge.
  - When checked, a `pc-teal` ground with the white `check` icon.
  - The label is clickable; the row is at least 44px tall on phones. `ref` forwarding.
- [X] T016 [P] Create `apps/web/src/components/ui/StatusDot/StatusDot.tsx` (research R5).
  - Props: `status: AppointmentStatus`, `label`, `showLabel?` and `ring?`.
  - An 8px dot in `bg-pc-status-*`, from a constant map that is exhaustive over the status union.
  - `ring` adds `shadow-[0_0_0_1.5px_var(--tint-bg)]`.
  - Without `showLabel`, the dot has `role="img"` and `aria-label`. With it, the label is visible 12.5px text after the dot.
- [X] T017 [P] Create `apps/web/src/components/ui/TintSwatch/TintSwatch.tsx`, after T007.
  - A square with radius 3px, 12 or 14px.
  - Ground `bg-[var(--tint-fg)]` from `tintStyle(treatmentTint(colorHex))`; `aria-hidden`.
- [X] T018 [P] Create `apps/web/src/components/ui/Fab/Fab.tsx`, after T008.
  - Props: `aria-label` (required), `icon` and `onClick`. Rest attributes go to the button.
  - A 54px circle, `bg-pc-teal`, `hover:bg-pc-teal-ink`, a white 24px icon and `shadow-pc-fab`.
  - `fixed`, `end-[16px]`, `bottom-[calc(18px+env(safe-area-inset-bottom))]`. Its stacking level is above the calendar but below the header's drawer and menus and below the toasts: read their `z-` values and pick one under both.

### Pure logic (`packages/utils`, data-model §2; Jest tests in Phase 9 [ASK])

- [X] T019 [P] Create `packages/utils/src/calendar/calendarView.ts` with `CalendarViewKind`, `calendarViewsFor`, `defaultCalendarView`, `fullCalendarViewName` and `adaptCalendarView`, exactly as in data-model §2.1 (research R1).
- [X] T020 [P] Create `packages/utils/src/calendar/calendarItems.ts` with `CalendarItem` (a `type`, not an `interface`) and `toCalendarItems(appointments, treatmentTypes)` as in data-model §2.2.
  - Patient name: "—" when it is missing.
  - Treatment name: from the type list; `''` when the type is unknown.
  - `colorHex`: `''` when the type is unknown.
  - `durationMin` is computed from start and end.
  - `isCancelled` is `status === 'CANCELLED'`.
  - It keeps the same input-to-output facts as today's inline `appointmentsToEvents` in `CalendarPageClient.tsx`: read it first (research R6).
- [X] T021 [P] Create `packages/utils/src/calendar/blockTier.ts` with `AppointmentBlockTier` and `appointmentBlockTier(durationMin)`: below 30 is `short`, 30 to 44 is `compact`, 45 and up is `full` (data-model §2.3).
- [X] T022 [P] Create `packages/utils/src/calendar/monthGrid.ts` with `monthGridDays`, `isInMonth` and `initialMonthSelection` (data-model §2.4).
  - Dates are local calendar days, stepped with `setDate(+1)`, not 24-hour additions (daylight-saving safe).
- [X] T023 Export T019–T022 from `packages/utils/src/calendar/index.ts`, after T019–T022.
- [X] T023a [P] Change `countActiveVisits` in `packages/utils/src/calendar/dayGlance.ts` to take `readonly { readonly isCancelled: boolean }[]` and count the items that are not cancelled (data-model §2.7, research R13).
  - Today it reads `extendedProps.status`, which a `CalendarItem` does not have: left alone, it would count cancelled visits with no type error.
  - Its only caller is `CalendarDayGlance.tsx` (T033).
  - Its Jest update is T077a.
- [X] T024 [P] Create `packages/utils/src/appointment/saveError.ts` with `AppointmentSaveError` and `classifyAppointmentSaveError` (data-model §2.5, research R10). Export it from `packages/utils/src/appointment/index.ts`.
  - Series: match the message with a regular expression, `/^Recurring series overlaps an existing appointment on (.+)$/`, and return the captured ISO.
  - Single overlap: status 409 and a message containing `overlaps an existing appointment`.
  - Everything else is `other`.
- [X] T025 [P] Add `splitDatetimeLocal` and `joinDatetimeLocal` to `packages/utils/src/date/datetimeLocal.ts`, beside the existing helpers (data-model §2.6). Make sure `packages/utils/src/date/index.ts` exports them.
- [X] T025a [P] Add `normalizeOptionalDate(value: string | undefined): string | undefined` to `packages/utils/src/date/` (a new file `optionalDate.ts`, exported from `date/index.ts`) (data-model §2.7, research R8).
  - It turns `''` into `undefined` and leaves every other value unchanged.
  - It replaces the inline date-of-birth clean-up of `PatientForm` (T071) and is used by `AppointmentNewPatientForm` (T042).
- [X] T026 [P] Create `apps/web/src/features/appointments/lib/readApiError.ts` (research R10).
  - `readApiError(error: unknown): { status: number | null; message: string | null }`.
  - It uses `instanceof ApiError` (from `@/lib/api-client`) and narrows `body.message` with a type guard (`typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string'`), with no cast.
  - Network errors give `status: null`.

### Messages

- [X] T027 Add the keys of data-model §5.1 to both `apps/web/messages/he.json` and `apps/web/messages/en.json`, with the Hebrew and English given there.
  - The ICU plurals go in exactly as written.
  - Change no existing value and delete nothing here (deletions are T073).

**Checkpoint**: the blocks and helpers exist; nothing on the page has changed yet.

---

## Phase 3: User Story 1 — The week and day calendar in the new look (Priority: P1) 🎯 MVP

**Goal**: Week and Day (and the phone's 3 days) in the Plum & Crimson look, with the owner's block rule, today marked, the current-time line, and Day at a glance (FR-001, FR-008–FR-010, FR-025).

**Independent Test**: open `/calendar` and `/en/calendar` at 1280px and 1440px, Week and Day, in a week with appointments of 20, 30, 45 and 60 minutes, several treatment types and statuses, and one cancelled appointment. Compare with the mockup's "לוח שנה" screen. No Heartwood colour, typeface or shape remains, and SC-003 holds.

- [X] T028 [US1] Rewrite `apps/web/src/styles/vendor/fullcalendar.css` with `var(--pc-*)` tokens only (research R12).
  - Time grid and header:
    - grid lines in `pc-hair`;
    - hour rows `var(--pc-cal-hour)`, 64px (phones 88px, T063);
    - hour labels 12.5px `pc-quiet`;
    - header cells: weekday 13px `pc-quiet`, date 21px 600 `pc-plum`;
    - today's header: `pc-teal-soft` ground with `pc-teal-ink` text;
    - today's column `var(--pc-cal-today)`; Saturday's column only `var(--pc-cal-off)`.
  - Current time: the line is 2px `pc-crimson` with a 10px dot at its start. The gutter label (fed by `--cal-now-label` as today) is 12px `pc-crimson` on white.
  - Events and focus:
    - FullCalendar's event chrome is cleared;
    - a 2px `pc-teal` focus ring on events, "+N more" links and nav links;
    - the mockup's `.sel` ring on the focused or selected event;
    - selection highlight in `pc-teal-soft` at reduced opacity.
  - "+N more": the link is 12.5px `pc-teal-ink`. The popover takes the 015 menu look (white, `shadow-pc-pop` value, radius 10px, padding 6px, title 13px `pc-plum`), and its close button has a 44px target on phones.
  - Phone (≤ 640px): gutter 48px, labels 12px, header date 18px.
  - Remove every Heartwood variable and the classes `cal-event-block`, `cal-event-name`, `cal-event-subtitle`, `cal-event-time-row`, `cal-card`, `cal-add-btn-glow` and `cal-day-glance`. Their users today are `CalendarEventBlock.tsx`, `CalendarDayGlance.tsx` and `CalendarViewToolbar.tsx`, which T030, T033 and T034 rewrite in the same batch. Search the repository for any other user first; if there is one, keep that class and report it.
  - Leave the month-grid rules to T051.
- [X] T029 [P] [US1] Restyle `apps/web/src/features/calendar/components/CalendarColumnHeader/CalendarColumnHeader.tsx` (data-model §3.3, §3.4).
  - Weekday 13px `pc-quiet`; date 21px weight 600 (18px on phones); today in `pc-teal-ink`.
  - Classes only. Its output text and logic stay.
- [X] T030 [US1] Rewrite `apps/web/src/features/calendar/components/CalendarEventBlock/CalendarEventBlock.tsx`, after T007, T016, T021 (research R4, R5, contracts §2.4).
  - Props: `item: CalendarItem` and `locale`.
  - Tier from `appointmentBlockTier(item.durationMin)`:
    - `short`: one line, the patient name then the treatment name;
    - `compact`: one line with the patient name and the treatment name, then the time range (`formatTimeRange`) and `StatusDot` at the end;
    - `full`: the patient name; second line "treatment · time range" with `StatusDot` (`ring`) at the end.
  - Ground and text:
    - `bg-[var(--tint-bg)] text-[var(--tint-fg)]` with `style={tintStyle(treatmentTint(item.colorHex))}`;
    - cancelled: `bg-pc-fill text-pc-quiet`, the name `line-through`, and the dot keeps its colour.
  - Box: radius 7px; padding 5/9px (`compact` and `short`: 0/9px); name 13.5px 600 (13px on phones); line 2 12.5px.
  - The patient name truncates with an ellipsis and never hides.
  - Hooks: `data-cy="calendar-event-block"`, `data-status={item.status}` and `data-appointment-id={item.id}` on the root; `calendar-event-status-dot` on the dot.
  - The give-way classes come from T031.
  - Remove every cast, `tintTreatmentColor`/`solid`/`ink` and `STATUS_TOKEN`.
- [X] T031 [US1] Set the block's width give-way and record it, after T030 (research R4, data-model §2.3).
  - Make the block root a size container (`[container-type:inline-size]`).
  - Below threshold 1, hide the treatment name (all tiers); below threshold 2, hide the time range.
  - First try Tailwind 3.4 arbitrary at-rule variants (`[@container(max-width:Npx)]:hidden`) and compile the stylesheet once to confirm the rule is emitted: run `pnpm --filter web exec tailwindcss -i src/styles/globals.css -o <a temporary file outside the repository>` with a timeout, then grep for it. If they are not emitted, add the two rules to `fullcalendar.css` under a "block give-way" comment instead.
  - Choose the thresholds so that:
    - the phone 3-day view at 390px hides the treatment in every tier and the time in `compact`, as the mockup's phone drawing does;
    - the 1280px Week and the Day view, with no overlaps, show everything, including the treatment name in `compact`.
  - Write the thresholds and the chosen mechanism into data-model §2.3, replacing "_(filled in by T031)_".
- [X] T032 [P] [US1] Create `apps/web/src/features/calendar/components/AppointmentListRow/AppointmentListRow.tsx` (research R14, the mockup's `.arow2`), after T007, T016.
  - The row is a button with the tint ground, radius 9px and padding 10/12px.
  - Start and end times stacked in a 54px, 13px `tabular-nums` column.
  - Patient name 600; "treatment · N min" below, 13px (`appointments.details.durationValue`).
  - `StatusDot` with `showLabel` at the end. Cancelled is muted as in T030.
  - Props: `item`, `locale`, `density?: 'regular' | 'compact'`, `onOpen(id)` and rest attributes (for `data-cy`). The button carries `data-appointment-id={item.id}`.
  - Accessible name from `calendar.blockLabel`.
- [X] T033 [US1] Restyle `apps/web/src/features/calendar/components/CalendarDayGlance/CalendarDayGlance.tsx` with `AppointmentListRow` (`density="compact"`) (research R13), after T023a, T032.
  - A 288px white panel on the end side with a `pc-hair` start edge.
  - Label `h2` 13px 600 `pc-quiet`; the count 22px `pc-plum`; weekday and date `pc-quiet`.
  - Take `items: CalendarItem[]` instead of FullCalendar events; no cast.
  - Hooks `calendar-day-glance` and `calendar-day-glance-event` stay. `groupEventsByDay` stays. Count with the changed `countActiveVisits(items)` (T023a); the headline must still exclude cancelled visits.
- [X] T034 [US1] Restyle `apps/web/src/features/calendar/components/CalendarViewToolbar/CalendarViewToolbar.tsx` for tablet and computer (research R11, contracts §2.2).
  - Title block: the range title as the page's only `h1` (22px 600 `pc-plum`), with the subtitle under it (13px `pc-quiet`, today's rule).
  - Previous and Next: 40px quiet icon buttons (`right` / `left`, mirrored with `rtl:`) with `aria-label`s `calendar.previous` and `calendar.next`.
  - Today: a secondary `Button`. While the range contains today it has `data-in-range="true"` and the `pc-teal-soft` / `pc-teal-ink` look.
  - The view switch: a `SegmentedControl` labelled `calendar.viewSwitchLabel`. Its options come from `calendarViewsFor(isPhone)`, with labels and hooks per kind:
    - `day` → `calendar.dayView` / `calendar-view-day`;
    - `week` → `calendar.weekView` / `calendar-view-week`;
    - `month` → `calendar.monthView` / `calendar-view-month`;
    - `threeDay` → `calendar.threeDayView` / `calendar-weekmode-columns`;
    - `list` → `calendar.agendaMode` / `calendar-weekmode-agenda`.
  - New appointment: the primary `Button` with the `plus` icon and `calendar.newAppointment`, `data-cy="open-create-appointment"`.
  - Layout: one row, wrapping into two below about 1100px (`flex-wrap`).
  - Keep the existing hooks: `calendar-toolbar-title`, `calendar-nav-prev`, `calendar-nav-next` and `calendar-today`.
  - Props become `viewKind`, `views` and `onViewChange(kind)`.
  - The phone layout is T057.
- [X] T035 [US1] Rewrite the view state and FullCalendar options in `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, after T019, T023, T030, T033, T034 (research R1, R4, R6, R15).
  - View state:
    - one state value `viewKind: CalendarViewKind`, with `defaultCalendarView` and `adaptCalendarView` on breakpoint changes (before a choice, the width's default applies);
    - `changeView(fullCalendarViewName(kind))`, which keeps the date.
  - Plugins and options:
    - register `dayGridPlugin` (T003) so the Month option works from now on; the month look is Phase 5;
    - `eventMinHeight: 20`, `eventInteractive: true`;
    - `slotDuration` and `snapDuration` unchanged.
  - Events and items:
    - FullCalendar events are `{ id, start, end, title }` built from `items: CalendarItem[]`;
    - keep a `Map<string, CalendarItem>`;
    - `eventContent` renders `CalendarEventBlock` with the item from the map;
    - the accessible name and hover text are rendered by `CalendarEventBlock` on every render (research R4): `title` on the block root from `calendar.blockLabel`, the visible text `aria-hidden`, and a visually hidden span with the same label. Do not use `eventDidMount` for them: it runs once per element and would keep a stale status or name.
  - Props are the typed callbacks of research R6: `onOpenAppointment(id)`, `onMoveAppointment(id, startIso, revert)`, `onResizeAppointment(id, durationMin, revert)`, `onSelectRange(startIso, durationMin)` and `onNewAppointment()`. No `extendedProps` is read.
  - The hidden FullCalendar behind the List: wrap it in an element with `inert`, `aria-hidden="true"` and today's visually-hidden sizing.
  - Stop rendering `CalendarWeekModeToggle` (deleted in T068): the phone switch is the toolbar's `SegmentedControl`.
  - The List uses `CalendarAgendaView`, restyled and fed with `items` in T059 (same batch).
  - Keep: the Day at a glance placement (end side, Day view, tablet and computer); `calendar-container`; the now-indicator and scroll-to-now behaviour.
- [X] T036 [US1] Update `apps/web/src/app/[locale]/(app)/calendar/CalendarPageClient.tsx` (research R6, R11), after T020, T035.
  - Page frame:
    - `pc-ui`, a `bg-pc-ground` page, padding 18px top and 24px sides and bottom from 641px, none on phones;
    - a white calendar box with radius 12px and a `pc-hair` edge (no edge or radius on phones) that fills `var(--page-height)`; the grid scrolls inside.
  - Data:
    - build `items` with `toCalendarItems(appointments, treatmentTypes)` (remove the inline `appointmentsToEvents` and its casts);
    - keep a `Map` of the fetched appointments by id for the dialogs.
  - Wire the typed callbacks of T035 to the existing handlers. Payloads stay; the mutations change in T045.
- [X] T059 [P] [US1] Restyle `apps/web/src/features/calendar/components/CalendarAgendaView/CalendarAgendaView.tsx` with `AppointmentListRow`, after T032 (research R14). It sits in Phase 3 because T035 already feeds the List with `items`.
  - Take `items: CalendarItem[]`; no cast.
  - Day headings follow the mockup's `.aday` (14px 600; today `pc-teal-ink` with today's marker).
  - Empty days keep `agendaNoEvents`.
  - Hooks stay: `calendar-agenda`, `calendar-agenda-day` and `calendar-agenda-event` on the rows.
  - Remove `solidTreatmentColor` and the casts.
- [X] T037 [P] [US1] Restyle `apps/web/src/app/[locale]/(app)/calendar/loading.tsx`.
  - The same frame as T036, with `bg-pc-fill` bars for the toolbar and the grid, pulsing with `motion-safe:animate-pulse`.
  - No Heartwood class. It stays a Server Component.
- [X] T038 [COORD] [US1] Check in the built-in browser on the running dev server, in Hebrew and English:
  - Week and Day at 1280px and 1440px, against the mockup's "לוח שנה" screen;
  - the block rule (SC-003) on a week with 20, 30, 45 and 60-minute appointments, judged on blocks with room (no side-by-side overlaps, 1280px and wider); narrower blocks follow the give-way order of FR-010;
  - the T031 thresholds at 390px (3 days) and 1280px;
  - the cancelled block;
  - Day at a glance;
  - no Heartwood colour left (SC-001 for these views).
  - Read-only: do not create or change data. Fixes go back to the implementer.

**Checkpoint**: Week, Day and 3 days look like the mockup; the dialogs still look old until Phase 4.

---

## Phase 4: User Story 2 — Every appointment flow in the new dialogs (Priority: P1)

**Goal**: the new, edit and details dialogs in the new look, with the same flows, the status in the details, and every refusal shown (FR-002, FR-011–FR-014, SC-002, SC-005).

**Independent Test**: on a computer, in both languages, walk every flow of quickstart §3 items 3 and 4: create by range and by button, new patient, weekly series, open, status from the details, edit, delete, drag, resize, the dashboard quick action, and the four kinds of refusal.

- [X] T039 [P] [US2] Create `apps/web/src/features/appointments/components/PatientInitials/PatientInitials.tsx`.
  - A circle, 40px (44px with `size="lg"`), on the treatment tint via `tintStyle`.
  - Initials from `fullNameInitials` (`@clinic/utils/dashboard`), 15px 600; `aria-hidden`.
- [X] T040 [US2] Rewrite `apps/web/src/features/appointments/components/AppointmentStatusControl/AppointmentStatusControl.tsx` on `SegmentedControl`, after T012 (research R9).
  - Five options with the existing status labels.
  - The current option has `aria-pressed="true"` and is disabled, as today.
  - Hooks stay: `appointment-status-control` on the group and `status-btn-<STATUS>` on each option.
  - Props and behaviour stay; the phone chips come in T060.
- [X] T041 [P] [US2] Restyle `apps/web/src/features/appointments/components/PatientPicker/PatientPicker.tsx` and make it usable by keyboard (research R8, FR-027, contracts §3). Search, results, outcomes and hooks (`patient-picker-input`, `patient-picker-option`, `create-new-patient-btn`) stay.
  - Combobox:
    - the input gets `id="patientId"` (the dialog's label already points there), `role="combobox"`, `aria-expanded`, `aria-controls` and `aria-activedescendant`;
    - the list is `role="listbox"` with `role="option"` items, each with an `id` and `aria-selected`.
  - Keys: ArrowDown and ArrowUp move the active option (the "create new patient" row included); Enter chooses it; Escape closes the list. While the list is open, Escape also calls `preventDefault()` and `stopPropagation()`, so it does not close the whole dialog.
  - Mouse: keep `onMouseDown` with `preventDefault()` on options, so the 200ms blur close does not race the choice. "Create new patient" works on click and on Enter.
  - The active-option index is component state; no logic beyond index stepping.
  - The input in the `TextField` look.
  - The list in the 015 menu look: white, `shadow-pc-pop`, radius 10px, rows 40px, the highlighted row `pc-fill`.
  - "Create new patient" as a quiet row with the `plus` icon.
- [X] T042 [US2] Create `apps/web/src/features/appointments/components/AppointmentNewPatientForm/AppointmentNewPatientForm.tsx`, after T010, T014, T025a (research R8).
  - Copy from `PatientForm`'s create mode exactly:
    - the same fields and ids (`fullName`, `phone`, `email`, `mainComplaint`, `notes`, `dateOfBirth`);
    - `schemas.createPatientSchema`, `useCreatePatient` and the generic error text;
    - the date-of-birth clean-up through `normalizeOptionalDate` (T025a), not an inline copy;
    - `onCreated(patient)` and `onCancel`.
  - Built with `TextField` (date of birth `type="date"`), `TextAreaField` and `InlineMessage`.
  - `<form id="new-patient-form">`. The footer has Cancel and Save, with Save `data-cy="patient-form-submit"` and a loading state.
  - Props: `showFooter` (false when the phone top bar submits, T061).
- [X] T043 [US2] Rewrite `apps/web/src/features/appointments/components/AppointmentModal/AppointmentModal.tsx` for tablet and computer, after T009–T015, T017, T024–T026, T040, T042 (research R8, R10, contracts §4).
  - Frame and hooks:
    - `Dialog variant="center" width="md"` with `data-cy="appointment-modal"`;
    - header: title `h2` 18px and the Close icon button (`appointment-modal-close`).
  - The form is `<form id="appointment-form" noValidate>`: keep today's `noValidate`, because start times from `nowDatetimeLocalValue()` are not multiples of 15 and `step={900}` would make the browser refuse to submit. `Dialog`'s `initialFocusRef` points at the patient input.
  - Escape: in the appointment view it closes the dialog (FR-014). In the new-patient view, Escape does what Close does there: it returns to the appointment (handle the dialog's `onClose` by view).
  - The form (T061's top-bar Save submits it by `form=`). The patient label keeps `htmlFor="patientId"`, which now matches the picker input (T041).
  - Form body, in the mockup's order:
    - `PatientPicker`;
    - `SelectField` for the treatment type (`treatment-type-select`), with a `TintSwatch` of the selected type as `leading`. Options keep today's text and the default-duration fill;
    - a row of three fields:
      - date: `TextField type="date"` with `data-cy="appointment-starts-at"` and the label `appointments.field.date`;
      - time: `TextField type="time" step={900}` with `data-cy="appointment-start-time"` and the label `appointments.details.time`;
      - duration: `appointment-duration`;
    - notes: `TextAreaField`, `appointment-notes`, hint `appointments.field.optional`;
    - "Repeat weekly": `Checkbox`, `appointment-recurring`, new only;
    - the save message (below).
  - Footer: Delete at the start (`appointment-modal-delete`, edit only, no confirmation as today), then Cancel (`appointment-modal-cancel`) and Save (`appointment-modal-submit`, loading while saving).
  - Form schema:
    - `startsAt` becomes `startDate` + `startTime`, each with today's "Start time is required" message;
    - default values come from `splitDatetimeLocal(initialStartsAt ?? edited value)`;
    - `onValid` builds `joinDatetimeLocal` → `datetimeLocalToIso`, so the values handed to `onSubmit` are unchanged.
  - Submitting:
    - `onSubmit` and `onDelete` now return `Promise<void>`;
    - catch a failure with `readApiError` + `classifyAppointmentSaveError`;
    - show `InlineMessage` at the end of the body with `data-cy="appointment-save-error"`:
      - `warning` with `appointments.errors.doubleBooking` for an overlap;
      - `warning` with `appointments.errors.doubleBookingSeries` for a series clash. The message takes `{date}` and `{time}` as separate ICU parameters, filled by the existing `formatDateLong` and time formatter in `@clinic/utils/date`; no string building in the component;
      - `error` with `appointments.errors.saveFailed` otherwise;
    - clear the message on any field change or a new save; keep every entry.
  - Remove the status control and its hooks from this dialog (it moves to the details, T044).
  - The new-patient view swaps the body for `AppointmentNewPatientForm`, as today (`patient-creation-view`).
  - Remove `PatientForm compact`, `PinIcon`, `--modal-*` and every Heartwood class.
- [X] T044 [US2] Rewrite `apps/web/src/features/appointments/components/AppointmentDetailsModal/AppointmentDetailsModal.tsx` for tablet and computer, after T011, T039, T040 (research R9, contracts §4).
  - Frame: `Dialog variant="center" width="sm" closeOnBackdrop` with `data-cy="appointment-details-modal"`.
  - Header:
    - `PatientInitials` on the tint;
    - the patient name `h2`;
    - "treatment · N min" (`details.durationValue`);
    - the Close icon button (`appointment-details-close`).
  - A `<dl>` with these terms (labels as the mockup: תאריך / שעה / הערות):
    - `appointments.field.date`: the date (`formatDateLong`);
    - `appointments.details.time`: the time range (`formatTimeRange`);
    - `appointments.field.notes`: the notes (`details.noNotes` when empty).
  - The status choice is labelled `appointments.field.status` (סטטוס).
  - The dialog is labelled by the patient name `h2` (`labelledBy`); `details.title` is no longer shown.
  - Status: `AppointmentStatusControl`, applied at once through `useApplyAppointmentStatus` with a local `displayStatus`, exactly as the edit dialog did. Move that logic here unchanged.
    - On failure, restore the previous status and show `InlineMessage kind="error"` `appointments.errors.saveFailed` with `data-cy="appointment-save-error"`.
  - Footer:
    - `ButtonLink` (language-aware `Link` from `@/i18n/routing`) to `/patients/<id>` with `data-testid="appointment-patient-link"` and `modal.viewPatientProfile`; it closes the dialog on click;
    - Edit: a secondary `Button` with the `pencil` icon (`appointment-details-edit`).
  - Remove `next/link`, `ExternalLinkIcon` and the Heartwood classes.
- [X] T045 [US2] Update the save handlers in `apps/web/src/app/[locale]/(app)/calendar/CalendarPageClient.tsx`, after T036, T043, T044 (research R10, contracts §6).
  - Create, edit and delete: `await mutateAsync(…)` inside the promise the dialog awaits. Close on success as today; let a failure propagate to the dialog.
  - Drag and resize (`onMoveAppointment` / `onResizeAppointment`): on failure, call `revert()` and show `useToast()` with `appointments.errors.doubleBooking` for an overlap, otherwise `appointments.errors.saveFailed` (classifier + `readApiError`).
  - Focus: when details → Edit closes the details and opens the edit dialog, and when a dialog closes after its opener is gone, move focus to the appointment's block or row: `[data-appointment-id="<id>"]`, focusing its closest focusable ancestor (FullCalendar's event element for blocks and chips) (contracts §4).
  - Nothing to wire for the status: the details dialog calls `useApplyAppointmentStatus` itself (T044), as the edit dialog does today. Remove only the props the edit dialog no longer needs.
  - Payloads, query keys and invalidation stay.
- [X] T046 [US2] In `apps/web/src/features/dashboard/components/DashboardHero.tsx`, change only `handleCreateAppointment`: `await mutateAsync(…)` in a returned promise, closing on success, so the dialog can show a refusal (R10). No class or markup change in the file (FR-007).
- [X] T047 [COORD] [US2] Walk the flows of quickstart §3 items 3 and 4 in both languages at 1280px, including the dashboard quick action.
  - Create only appointments the walk deletes again at its end, on a patient the walk created and deletes afterwards (through the UI); never touch other data.
  - Check that focus enters and returns, Escape closes, and the page does not scroll behind (FR-014).
  - Over `/dashboard`, check that the dialog's title and fields compute to Rubik (`getComputedStyle(...).fontFamily`), with no Heartwood letter-spacing (FR-007).
  - Fixes go back to the implementer.

**Checkpoint**: every flow works in the new dialogs on tablets and computers, and refusals are visible.

---

## Phase 5: User Story 3 — Month view (Priority: P2)

**Goal**: Month on tablet and computer with chips, "+N more", day → Day and drag; on phones, dots and the selected day's list (FR-015–FR-019, FR-021, SC-004).

**Independent Test**: Month in both languages at 1280px and 390px, in a month with busy, quiet and empty days, across a month boundary.

- [X] T048 [P] [US3] Create `apps/web/src/features/calendar/components/CalendarMonthChip/CalendarMonthChip.tsx` (research R2, data-model §3.4).
  - The patient name (truncating) and the start time at the end (12px `tabular-nums`).
  - Tint via `tintStyle`; padding 3/7px; radius 5px; 12.5px.
  - Cancelled muted as in T030.
  - `data-cy="calendar-month-chip"`, `data-status` and `data-appointment-id`.
- [X] T049 [US3] Add the month options to `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, after T035, T048 (research R2).
  - In `views.dayGridMonth`:
    - `fixedWeekCount: false`, `showNonCurrentDates: true`, `dayMaxEvents: 3`, `eventDisplay: 'block'`;
    - `selectable: false`, `eventDurationEditable: false`;
    - `moreLinkContent` with `calendar.moreLink`, `moreLinkClick: 'popover'`.
  - `eventContent` renders `CalendarMonthChip` when the view type is `dayGridMonth`.
  - `navLinks: true` with `navLinkDayClick`, inside `views.dayGridMonth` only (never global: Week and 3-day headers must not become links), which sets the view kind to `day` and calls `changeView('timeGridDay', date)`.
  - Month's weekday row: a month-specific `dayHeaderContent` that renders the weekday name only (the mockup's `.mh`); `CalendarColumnHeader` stays for the time grid.
  - `dateClick` does the same, only when `view.type === 'dayGridMonth'`.
  - Both count as the user choosing a view (the same flag the switch sets), so a later breakpoint change adapts Day instead of resetting to the width's default.
  - Drag in Month uses the same `onMoveAppointment`. The time of day is kept by FullCalendar.
- [X] T050 [US3] In `apps/web/src/features/calendar/components/CalendarViewToolbar/CalendarViewToolbar.tsx` and `CalendarView.tsx`, after T049 (research R2, R11):
  - compute "range contains today" from `view.currentStart` / `view.currentEnd` (the existing `rangeContainsToday`), not from the visible range;
  - in Month the subtitle is `calendar.subtitleThisMonth` when the month contains today, and nothing otherwise;
  - in Month, the title is FullCalendar's `view.title`; Day keeps `formatCalendarDayTitle` and Week keeps its current title.
- [X] T051 [US3] Add the month-grid rules to `apps/web/src/styles/vendor/fullcalendar.css` (research R12, the mockup's `.month`), after T028.
  - Weekday row 13px `pc-quiet`.
  - Cells: padding 8/8/10px, gap 4px, at least 124px tall when the window allows, scrolling inside otherwise.
  - Day number 14px 500. Neighbouring-month days are muted. Today's number sits on a 26px `pc-teal` circle with white text.
  - The "+N more" link as in T028.
  - No Saturday shading in Month: limit the Saturday rule of T028 to the time grid (`.fc-timegrid .fc-day-sat`).
- [X] T052 [COORD] [US3] Check the month options in the browser at 1280×720 and 1280×800 (research R2, R15).
  - Does `dayMaxEvents: 3` show three chips and then "+N more" on a day with five appointments? If it counts rows instead, switch to `dayMaxEventRows: 4` and record the switch in research R2.
  - Does the body scroll inside the box on short windows?
  - Do day numbers and "+N more" take focus with Tab, and do they work with Enter and Space? If not, record the fallback of R15 for T067.
  - Read-only check. (Superseded for Month by T093: "+N more" now opens that Day, owner decision O1.)
- [X] T053 [P] [US3] Create `apps/web/src/features/calendar/components/CalendarMonthDots/CalendarMonthDots.tsx` (research R3, contracts §2.6, data-model §3.4).
  - Props: `days`, `monthStart`, `monthEnd`, `itemsByDay`, `selected`, `onSelect` and `locale`.
  - A weekday-initials row, then 7 columns of day buttons:
    - 54px tall; the number in a 28px circle; today on teal; the selected day with a 1.5px inset teal ring; neighbouring days muted;
    - up to three 6px dots (the first three by start time) in `bg-[var(--tint-fg)]`; cancelled at reduced opacity.
  - `data-cy="calendar-month-dots"` on the grid. Each button has `data-cy="calendar-month-day"`, `data-date="YYYY-MM-DD"`, `aria-pressed` when selected, and an `aria-label` from `calendar.monthDayLabel`.
  - The weekday initials and dates come from existing `packages/utils/src/date` formatters. If one is missing, add a pure function there instead of formatting in the component.
- [X] T054 [P] [US3] Create `apps/web/src/features/calendar/components/CalendarMonthDayList/CalendarMonthDayList.tsx` (research R3).
  - The heading: the day in the List's existing heading format (`formatAgendaDayHeading`, today marked with the List's date circle; no new wording), and the count with `agendaVisits`.
  - Then `AppointmentListRow`s with `data-cy="calendar-month-day-event"`, or `calendar.agendaNoEvents`.
  - `data-cy="calendar-month-day-list"` on the container.
- [X] T055 [US3] Wire the phone Month in `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, after T022, T049, T053, T054 (research R3).
  - On phones, with `viewKind === 'month'`, FullCalendar stays mounted in `dayGridMonth`, hidden (`inert`, `aria-hidden`, as in T035).
  - Render `CalendarMonthDots` with `monthGridDays(start, end)` and `CalendarMonthDayList` from the visible range.
  - Selection state comes from `initialMonthSelection(currentStart, currentEnd, today)`, re-applied when the month changes; tapping selects.
  - A row opens the details. No dragging.
- [X] T056 [COORD] [US3] Walk quickstart §3 item 5 in both languages at 1280px and 390px.
  - Chips; "+N more"; day number and empty area → Day; Previous, Next and Today by month; phone dots and the day list.
  - Drag a chip to another day and check that the time is kept, then drag it back. Use only an appointment the walk created; delete it at the end.

**Checkpoint**: Month is complete on all widths.

---

## Phase 6: User Story 4 — The calendar on a phone (Priority: P2)

**Goal**: one view switch, the FAB, full-screen new and edit, the details sheet, and the List restyled (FR-020, FR-022, FR-023).

**Independent Test**: at 360px and 390px, in both languages: each view; book through the FAB with the on-screen keyboard; open an appointment and change its status from the sheet.

- [X] T057 [US4] Lay out the phone toolbar in `apps/web/src/features/calendar/components/CalendarViewToolbar/CalendarViewToolbar.tsx`, after T050 (research R11, contracts §2.2).
  - First row: the title block (title 18px), Today (small secondary), Previous and Next.
  - Second row: the four-option `SegmentedControl` at full width, `size="phone"`.
  - No toolbar New appointment button on phones: the FAB plays its role (T058).
  - Today, Previous and Next keep a touch target of at least 44px on phones, even where they look small (FR-022). The 36px switch is as the mockup draws it.
  - Padding 12/14px, gap 8px.
- [X] T058 [US4] In `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, after T018, T057:
  - on phones, render `Fab` with the `plus` icon, `aria-label` `calendar.newAppointment`, `data-cy="open-create-appointment"` and the same handler;
  - give the List and the phone Month's day list bottom padding equal to the FAB area (about 84px), so the FAB never covers the last row;
  - put the FAB last in the DOM order.
- [X] T060 [US4] Add the phone chips to `apps/web/src/features/appointments/components/AppointmentStatusControl/AppointmentStatusControl.tsx`, after T040 (research R9, FR-022).
  - `layout?: 'segmented' | 'chips'`.
  - Chips wrap, are 36px tall, have radius 999px and 13px text. The current chip has the `pc-teal-soft` / `pc-teal-ink` look with `aria-pressed="true"`, disabled.
  - The same hooks.
- [X] T061 [US4] Add the phone presentation to `AppointmentModal.tsx` and `AppointmentNewPatientForm.tsx` (in `apps/web/src/features/appointments/components/`), after T043, T042 (research R8, contracts §4).
  - Below 641px (`useIsMobile`), `Dialog variant="fullscreen"` with a 60px top bar (`pc-hair` bottom edge) holding:
    - Close (`appointment-modal-close`);
    - the title;
    - Save: `type="submit"`, `form="appointment-form"`, `appointment-modal-submit`.
  - No footer and no Cancel. Delete sits at the end of the form in edit mode.
  - In the new-patient view:
    - the top bar's Save submits `form="new-patient-form"` with `data-cy="patient-form-submit"`, and the form's own footer is hidden (`showFooter={false}`);
    - Close returns to the appointment.
  - Field row on phones: date at full width; time and duration in a row of two.
- [X] T062 [US4] Add the phone sheet to `apps/web/src/features/appointments/components/AppointmentDetailsModal/AppointmentDetailsModal.tsx`, after T044, T060.
  - Below 641px, `Dialog variant="sheet"` with padding 8/16/20px and `PatientInitials size="lg"`.
  - `AppointmentStatusControl layout="chips"`.
  - The patient link and Edit side by side at full width, 44px tall.
- [X] T063 [COORD] [US4] Walk quickstart §3 item 6 at 360px and 390px in both languages (`resize_window` mobile preset; reset to desktop afterwards).
  - Each view; the switch; the FAB; full-screen new appointment (Save visible); the sheet and its status chips; the List; 3 days with narrow blocks.
  - Any appointment created is deleted at the end.

**Checkpoint**: all user stories work; Phase 7 checks the cross-cutting quality.

---

## Phase 7: User Story 5 — Languages, widths, keyboard and contrast (Priority: P1)

**Goal**: FR-024, FR-025, FR-027, FR-028, SC-006 and SC-007 across everything above.

**Independent Test**: quickstart §3 items 7–9.

- [X] T064 [COORD] [US5] Do a keyboard-only walk in both languages at 1280px and 390px (research R15, contracts §3).
  - Tab order: toolbar, switch, New appointment, grid events, "+N more", Month day numbers, Day at a glance rows, then the FAB last on phones.
  - Enter opens events.
  - Dialogs and the sheet take focus, trap it, close with Escape and return focus.
  - The focus ring is visible everywhere.
  - Record each failure for T067.
- [X] T065 [COORD] [US5] Run a contrast audit (as 015's T064 script) on every view and dialog in both languages. Record each failure for T067. It must cover:
  - text on each of the eight tints and on the neutral tint;
  - `pc-teal-ink` on `pc-teal-soft`;
  - `pc-quiet` on the today, Saturday and `pc-fill` grounds;
  - the muted neighbouring-month numbers;
  - the crimson time label;
  - white on `pc-teal`.
- [X] T066 [COORD] [US5] Check widths and languages: 360, 768, 1024, 1440 and 1920px in both languages.
  - No sideways scrolling; the box fills the space under the 78px header.
  - The toolbar wraps without overlap from 641px to 1280px in English.
  - Hebrew reads right to left (day order, arrows, the Day at a glance side, button order) and English is the mirror.
  - With reduced motion, dialogs and the sheet appear without animation.
  - Long patient and treatment names truncate.
  - The edge cases of spec "Edge Cases" that can be seen on the dev data.
  - Record each failure for T067.
- [X] T067 [US5] Fix every failure recorded by T052, T064, T065 and T066, in the files of the task that owns the element. If a look cannot be reached with FullCalendar, stop and report it (FR-004). The coordinator re-checks the fixed items only.

---

## Phase 8: Clean-up (FR-031, research R17)

**Purpose**: delete what only the old calendar and dialogs used. Search the whole repository before each deletion (`grep -rn` over `apps/` and `packages/`, including `cypress/`). If a user remains, keep the item and report it.

- [X] T068 [P] Delete `apps/web/src/features/calendar/components/CalendarWeekModeToggle/` and `apps/web/src/features/calendar/statusToken.ts`.
- [X] T069 [P] Delete `packages/utils/src/calendar/tintTreatmentColor.ts` and `tintTreatmentColor.test.ts`, and their export in `packages/utils/src/calendar/index.ts`.
- [X] T070 [P] Delete `apps/web/src/components/ui/icons/PinIcon.tsx`, `ChevronLeftIcon.tsx` and `ExternalLinkIcon.tsx`, and their barrel exports if any. `PlusIcon`, `ChevronRightIcon` and `PencilIcon` stay.
- [X] T071 [P] Remove the `compact` prop and its branch from `apps/web/src/features/patients/components/PatientForm/PatientForm.tsx`, and replace its inline date-of-birth clean-up with `normalizeOptionalDate` (T025a). The new-patient page's form must look and behave exactly as before. Also remove the `onCreated`/`onCancel` props that only the old dialog used, with the branch and the Cancel button that depended on them.
- [X] T072 In `apps/web/src/styles/tokens.css`:
  - set `--page-height: calc(100dvh - var(--pc-header-h))`;
  - delete `--header-height`, every `--calendar-*`, `--color-status-*` and `--modal-*` variable, after the search;
  - confirm that the dashboard and the 015 screens still read `--page-height` correctly.
- [X] T073 Delete `calendar.columnsMode` from both `apps/web/messages/he.json` and `en.json`. After a repository-wide search, also delete `appointments.field.startsAt`, `appointments.details.title` and `appointments.details.duration` if nothing else uses them.

---

## Phase 9: Tests [ASK] (Principle V, FR-030, research R16)

**Purpose**: the tests the Definition of Done needs. **Every task here waits for the owner's approval.**
- Jest runs only the named file: `pnpm --filter @clinic/utils test -- <name>`.
- Cypress specs are written here but run only on the test stack (CI), never against the development API.

- [X] T074 [P] [ASK] Jest `packages/utils/src/calendar/calendarView.test.ts`:
  - the views and default per width;
  - the FullCalendar name per kind;
  - every `adaptCalendarView` pair in both directions.
- [X] T075 [P] [ASK] Jest `packages/utils/src/calendar/calendarItems.test.ts`:
  - mapping;
  - a missing patient → "—";
  - an appointment crossing midnight (duration from start and end);
  - an unknown type → empty name and colour;
  - duration;
  - cancelled.
- [X] T076 [P] [ASK] Jest `packages/utils/src/calendar/blockTier.test.ts`: the boundaries 0, 5, 29, 30, 44, 45 and 240.
- [X] T077 [P] [ASK] Jest `packages/utils/src/calendar/monthGrid.test.ts`:
  - a 5-row month and a 6-row month;
  - a daylight-saving month (Israel, March and October);
  - `isInMonth` at both edges;
  - `initialMonthSelection` with today inside and outside the month.
- [X] T077a [P] [ASK] Update `packages/utils/src/calendar/dayGlance.test.ts` for the new `countActiveVisits(items)`: none, all cancelled, and mixed.
- [X] T077b [P] [ASK] Add cases to `packages/utils/src/calendar/formatAgendaDay.test.ts` for `formatCalendarFullDate` and `formatCalendarWeekdayNarrow` for en-US and he.
- [X] T078 [P] [ASK] Jest `packages/utils/src/appointment/saveError.test.ts`:
  - the two exact server messages;
  - a 409 "Resource already exists" → `other`;
  - a 500;
  - `null` status and message.
- [X] T079 [P] [ASK] Add cases to `packages/utils/src/date/datetimeLocal.test.ts` for `splitDatetimeLocal`, `joinDatetimeLocal` and `toLocalDateValue`:
  - `splitDatetimeLocal` and `joinDatetimeLocal`:
    - a round trip;
    - empty input;
    - one empty part.
  - `toLocalDateValue`: a local date near midnight is not shifted to the UTC day.

  And add cases to `packages/utils/src/date/display.test.ts` for `formatTimeOfDay` (English 12-hour "02:30 PM", Hebrew 24-hour).
- [X] T079a [P] [ASK] Jest `packages/utils/src/date/optionalDate.test.ts`: `''` → `undefined`; a date unchanged; `undefined` unchanged.
- [X] T080 [P] [ASK] Update `apps/web/cypress/e2e/calendar-toolbar.cy.ts` and `calendar-renders.cy.ts` per research R16:
  - `data-in-range` and `aria-pressed` instead of `bg-terra-soft` and `font-bold`;
  - the block's `style` carries `--tint-bg`.
- [X] T081 [P] [ASK] Update `apps/web/cypress/e2e/calendar-agenda.cy.ts`, `calendar-event-block.cy.ts` and `calendar-day-glance.cy.ts` per R16:
  - the one-step phone switch;
  - `aria-pressed`;
  - `data-status="CANCELLED"` instead of `.opacity-60`, including the `.not('.opacity-60')` filter;
  - in `calendar-event-block.cy.ts`, the block's `style` carries `--tint-bg` instead of `background-color` (lines 47–55);
  - in `calendar-day-glance.cy.ts`, a rail card opens `appointment-details-modal`, not `appointment-modal`. This mismatch exists today and is fixed here (research R16).
- [X] T082 [P] [ASK] Update `apps/web/cypress/e2e/appointment-lifecycle.cy.ts`, `new-patient-and-appointment.cy.ts` and `existing-patient-appointment.cy.ts` per R16:
  - status from the details dialog;
  - date into `appointment-starts-at` and time into `appointment-start-time`.
- [X] T083 [P] [ASK] Create `apps/web/cypress/e2e/calendar-month.cy.ts`, following the existing specs' fixtures. Where a FullCalendar drag cannot be driven reliably, use the fallback of research R16.
  - desktop Month: chips; "+N more" on a day with five appointments; day number → Day; a drag keeps the time;
  - at 390px: dots, day selection, the day list, and no drag.
- [X] T084 [P] [ASK] Create `apps/web/cypress/e2e/calendar-phone.cy.ts` at 390px:
  - the switch's four options;
  - the FAB opens the full-screen dialog;
  - a save through the top bar;
  - the details sheet and a status change through the chips.
- [X] T085 [P] [ASK] Create `apps/web/cypress/e2e/appointment-overlap.cy.ts` (drag fallback as research R16):
  - a single save refused → `appointment-save-error` with the overlap text, the dialog open and the entries kept;
  - a weekly series refused → the message with the clash date;
  - a refused drag → snap-back and an error toast.
- [ ] T086 [ASK] Check the Cypress results of the owner's pull request (research R16). CI runs the whole suite on pull requests to `master`, which the owner opens; there is no local test stack, and a single spec cannot be run there on its own.
  - Read the results of T080–T085.
  - Confirm that these still pass unchanged: `calendar-grid.cy.ts`, `patient-picker-initial-list.cy.ts` and `dashboard-quick-actions.cy.ts`.
  - The full suite has failures that were there before 016: compare with the result on `master` and report only new failures.

---

## Phase 10: Polish and gates

- [X] T087 [COORD] Record the hook inventory after the change in `specs/016-calendar-redesign/hook-inventory.md`, under an "After" heading, with the same scope as T001 plus the new components. Every "Before" hook must exist on an element playing the same role (contracts §5.1), and the new hooks must be as in contracts §5.2 (SC-008).
- [X] T088 [COORD] Record the speed after the change in `baseline-performance.md`, under the same conditions as T002: Week, plus Month, on both pages. Week must be within 10% of the T002 baseline, and Month within 10% of the Week value just measured (SC-009). If either is not, report it.
- [X] T089 Run `pnpm turbo run typecheck` (zero errors).
- [X] T090 Run `pnpm turbo run lint` (zero errors; existing warnings are noted, not fixed).
- [X] T091 [COORD] Run `pnpm turbo run build` once, last (CLAUDE.md §7). It can clash with the dev server's `.next`, so the coordinator runs it with the owner's dev server in mind and reports the result.
- [X] T093 [US3] In `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, set `moreLinkClick` inside `views.dayGridMonth` to a function that opens that day in Day view through the existing `openDay` (as the day number does) and shows no popover; keep `moreLinkClick="popover"` for the time grid. Owner decision O1 (2026-12-09), research R2 / R15, FR-016, contracts §2.3. If the "+N more" hint (`calendar.moreLinkHint`) no longer describes the action, report it rather than changing texts.
- [X] T094 [P] [ASK] Update `apps/web/cypress/e2e/calendar-month.cy.ts`: "+2 more" now opens that day in Day view (Day option pressed, all five appointments in the day), instead of a popover. Written, not run (owner, 2026-12-09).
- [X] T095 [US1] Change `calendar.agendaVisits` in `apps/web/messages/he.json` and `en.json` to the ICU plurals in data-model §5.3, and pass `{ count }` at both callers: `CalendarDayGlance.tsx` and `CalendarMonthDayList.tsx`. Keep the number in its own `tabular-nums` span. Owner decision O4 (2026-12-09).
- [X] T096 [P] [ASK] Update `apps/web/cypress/e2e/calendar-day-glance.cy.ts:49`: the seeded day has one appointment, so assert "1 visit" (singular) instead of `visits`. Written, not run (owner, 2026-12-09).
- [X] T097 [US1] Revise T095/T096 to the owner's wording (2026-12-09): one visit reads "ביקור אחד" / "One visit" with no digit; other counts "# ביקורים" / "# visits". Use the data-model §5.3 messages with `t.rich` (`num` tag → the existing `tabular-nums` span) in `CalendarDayGlance.tsx` and `CalendarMonthDayList.tsx`, and change the assertion in `calendar-day-glance.cy.ts` to `have.text` "One visit" (written, not run).
- [X] T092 [COORD] Do a final pass of quickstart §3 items 1–2, and write the gate report for the owner (Phase D). It includes the list of new Hebrew and English texts (data-model §5.1) for the owner to approve on the finished page (FR-026).

---

## Dependencies and Execution Order

- **Phase 1** comes first. T001 and T002 record the "before" state. T003 needs the owner's approval and moment, and it blocks every task that imports `@fullcalendar/daygrid` (T035 onwards).
- **Phase 2** blocks every story. Inside it:
  - T004 → T005 → T011;
  - T006 → T007 → T017;
  - T008 → T013 and T018;
  - T019–T022 → T023;
  - T023a, T024, T025, T025a, T026 and T027 are independent.
- **Phase 3 (US1)** needs Phase 2 and T003:
  - T028, T029 and T032 first;
  - T030 → T031;
  - T023a, T032 → T033; T032 → T059;
  - T034 → T035 → T036;
  - T037 is independent;
  - T038 is last.
- **Phase 4 (US2)** needs Phase 3 (T036 is the page T045 changes):
  - T039, T040, T041 and T042 first;
  - then T043 and T044;
  - then T045 and T046;
  - T047 is last.
- **Phase 5 (US3)** needs Phase 3; it can come before or after Phase 4. Order: T048 → T049 → T050; T051 is independent; T052 after T049–T051; T053 and T054 → T055; T056 is last.
- **Phase 6 (US4)** needs Phases 4 and 5:
  - T057 after T050;
  - T058 after T057;
  - T060 → T062;
  - T061 after T043;
  - T063 is last.
- **Phase 7** needs Phases 3–6. T067 comes after T052 and T064–T066.
- **Phase 8** needs Phases 4–6 (the last users are gone).
- **Phase 9** needs the owner's agreement. Each test needs its code.
- **Phase 10** is last; T091 comes after T089 and T090.

Files edited by more than one task, in this order:
- `CalendarView.tsx`: T035 → T049 → T050 → T055 → T058.
- `CalendarViewToolbar.tsx`: T034 → T050 → T057.
- `CalendarPageClient.tsx`: T036 → T045.
- `fullcalendar.css`: T028 → (T031) → T051.
- `AppointmentModal.tsx`: T043 → T061.
- `AppointmentDetailsModal.tsx`: T044 → T062.
- `AppointmentStatusControl.tsx`: T040 → T060.

### Batches for the implementer (run one at a time, each followed by review)

| Batch | Tasks | Notes |
|---|---|---|
| A | T004–T018 | tokens, the type file, `tintStyle`, the building blocks |
| B | T019–T027 (with T023a, T025a) | pure logic, `readApiError`, messages |
| C | T028–T037, T059 | US1: stylesheet, block, rows, Day at a glance, List, toolbar, view state, page frame, loading |
| D | T039–T046 | US2: dialogs, status, refusals, dashboard handler |
| E | T048–T051, T053–T055 | US3: Month on all widths |
| F | T057, T058, T060–T062 | US4: phone toolbar, FAB, chips, full screen, sheet |
| G | T067 | fixes from the walks |
| H | T068–T073 | clean-up |
| I | T074–T085 (with T077a, T077b, T079a) | tests, only with the owner's agreement (any subset the owner approves) |
| J | T089, T090 | typecheck and lint |

The coordinator's tasks (`[COORD]`):
- T001 and T002 before batch A, and T003 at the owner's moment, before batch C;
- T038 after C, T047 after D, T052 and T056 after E, and T063 after F;
- T064–T066 before G;
- T086 with I;
- T087, T088, T091 and T092 at the end.

### Parallel examples

- Phase 2 blocks: T009, T010, T012, T014, T015 and T016 touch different files and need nothing but the tokens.
- Phase 2 logic: T019–T022, T024, T025 and T026 touch different files.
- Phase 9: every Jest file, and every Cypress file.

The owner's coordinator rules run implementer batches one at a time. `[P]` marks independence inside a batch, not parallel agents.

## Implementation Strategy

- **MVP**: Phases 1–3. After T038, Week, Day and 3 days are in the new look; the dialogs still look old.
- **Increment 2**: Phase 4. Every flow is in the new dialogs, and refusals are shown. This is the first increment the owner could ship, since FR-007 forbids a mixed calendar.
- **Increment 3**: Phase 5 (Month), then Phase 6 (phone).
- **Completion**: Phases 7–10. 016 is not done until the agreed tests are green and `pnpm turbo run build` succeeds (CLAUDE.md §7).

## Requirement coverage

| Requirement | Tasks |
|---|---|
| FR-001, FR-008, SC-001 | T004, T005, T028–T037, T043, T044, T051, T057–T062, T038, T092 |
| FR-002, SC-002 | global rules, T023a, T035, T036, T043–T047, T049, T082 |
| FR-003 | T040, T044, T045, T049, T055, T057–T062 |
| FR-004 | T003, T028, T049, T052, T067 |
| FR-005 | nothing to build: no floating cards appear in any task |
| FR-006 | T020, T049, T055 (stored data only) |
| FR-007 | T011 (portal), T043, T046, T047, T068–T073 |
| FR-009 | T007, T016, T017, T030, T032, T048, T053 |
| FR-010, SC-003 | T021, T030, T031, T035, T038, T076 |
| FR-011 | T040, T044, T045, T060, T062 |
| FR-012 | T010, T013–T015, T025, T025a, T042, T043, T061 |
| FR-013, SC-005 | T009, T024, T026, T043–T046, T085 |
| FR-014 | T011, T045, T047, T064 |
| FR-015, FR-017, FR-019, SC-004 | T003, T034, T035, T049–T052, T056, T083 |
| FR-016 | T048, T049, T051, T052 |
| FR-018 | T049, T055, T056, T083 |
| FR-020 | T019, T034, T035, T057, T059, T081 |
| FR-021 | T022, T053–T055, T083 |
| FR-022 | T018, T058, T060–T063, T084 |
| FR-023 | nothing to build: no header change in any task |
| FR-024, FR-025, SC-006 | global rules, T034, T036, T057, T066 |
| FR-026 | T027, T073, global rules |
| FR-027, SC-007 | T028, T035, T041, T052, T064, T065, T067 |
| FR-028 | T005, T011, T066 |
| FR-029, SC-008 | T001, T087, contracts §5 |
| FR-030 | T074–T086 (research R16) |
| FR-031 | T028, T068–T073 |
| SC-009 | T002, T088 |
| Edge cases (spec) | colours from before 015 and invalid colours: T020, T030. Long names: T030, T048, T066. Many overlaps: T028, T038. Very short appointments: T035 (`eventMinHeight`). Crossing midnight: T020 (duration from start and end), T075. 6-row month: T049, T077. Empty views: T033, T054, T059. Loading: T037. English length: T034, T066. Phone keyboard: T061, T063. A series clash weeks ahead: T043, T085. A switch keeps the date: T035. Reduced motion: T066. Font fails: T066. A toast over the calendar: T045, T066. |
