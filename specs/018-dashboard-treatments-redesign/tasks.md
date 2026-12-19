---
description: 'Task list for 018-dashboard-treatments-redesign'
---

# Tasks: Dashboard and Treatment Types Redesign — Plum & Crimson, and the End of Heartwood

**Input**: Design documents from `specs/018-dashboard-treatments-redesign/`: spec.md (approved 2026-12-13), plan.md, research.md (R0–R27), data-model.md, contracts/ui-contract.md, quickstart.md, hook-inventory.md, baseline-performance.md

**Tests**: Mandatory per constitution Principle V (Jest for `packages/utils`, Cypress for web flows; no API change, so no Supertest) and FR-044 (feature 010's unwritten tests). **Owner rule: ask before writing or running any test.** Every test task is marked **[ASK]**. The coordinator asks the owner before delegating it, and runs only the named spec or file, never the full suite. The tests are still required for the Definition of Done; the owner decides when they are written and run.

**Visual source of truth**: `apps/web/.impeccable/mocks/round5/app-mockups.html`, dashboard layout "א", "סוגי טיפול", the edit dialog and the phone screens.
- Markup: `round5/src/screens_c.html` lines 1–93 and `round5/src/screens_d.html` lines 170–227.
- Styles: `round5/src/app.css` — `.page`, `.inner`, `.inner.w`, `.ptop`, `.card`, `.ch`, `.cb`, `.dgrid`, `.kpi`, `.mixbar`, `.leg`, `.sdcol`, `.arow`, `.badge.*`, `.av`, `.st`, `.soonbox`, `.tbl`, `.who`, `.seg`, `.sw`, `.sw-row`, `.swatch`, `.rowf`, `.row2`, `.ev`, `.prow`, `.btn.sm`, `.btn.ghost`, `.ibtn` and the `.phone` rules.
- Icons: `ICONS` in `round5/build_round5.py`.
- The dark top bar, the layout switch ("פריסת לוח הבקרה: א / ב"), the captions and the dashed note strips are mockup tooling, not part of the design.

**Where the spec and the mockup disagree, the spec wins**:
- behaviour stays (FR-002); the changes are only FR-002a's list;
- mockup sentences that are not true are not taken ("טופלו בשלושת החודשים האחרונים", "ביקור אחרון: אוגוסט", "לא הגיעה ביום א׳", "קבע", activity kinds the server does not send);
- existing hooks stay (FR-041);
- every case is listed in plan.md "Notes for the owner".

Sizes and layout are in contracts/ui-contract.md (§1 dashboard, §2 treatment types), with every hook (§4). Pure functions and their rules are in data-model.md §2; every message key in data-model.md §6. Decisions and their reasons are in research.md (cited as R1…R27).

**Global rules for every task**:

- **Styling**:
  - Use Tailwind utilities with the `pc` tokens only.
  - In an 018 file never use:
    - a Heartwood name (`bg-canvas`, `bg-surface*`, `text-ink*`, `border-line*` (the Heartwood one; the `pc` one is `border-pc-line`), `terra`, `sage`, `sand`, `clay`, `gold`, `mist`, `font-display`, `font-ui`, `rounded-pill`, `shadow-focus`, `z-modal`, `cm-*` classes, `var(--ink)`, `var(--surface)`, `var(--terra)` …);
    - a literal colour;
    - a new `*.module.css`.
  - Until Phase 9 the Tailwind scale names (`text-sm`, `p-4`, `gap-3`, `rounded-md`, `shadow-md`, `duration-base` …) are **Heartwood values** in this project. Write every size, padding, margin and gap as a bracket px value (`h-[32px]`, `text-[13.5px]`, `px-[11px]`). Use `rounded-pc-*`, `shadow-pc-*`, `ease-pc` and `duration-150`.
  - `font-medium`, `font-semibold` and `font-bold` are fine.
  - Every page root carries `pc-ui` so inputs inherit Rubik and the focus ring.
  - The phone breakpoint is ≤ 640px: `max-[640px]:` in classes; `useIsMobile` (`@/lib/useIsMobile`) only where an element changes kind (table vs rows, centred vs full-screen dialog), so each hook is rendered once.
  - The dashboard's two-column breakpoint is 1024px (`lg:` / `max-[1023px]:`, research R1).
- **Inline styles**: only `style={tintStyle(tint)}` (`@/lib/tintStyle`, sets `--tint-bg` / `--tint-fg`) on treatment badges, treatment squares, the colour-chooser square and mix segments, plus `flexGrow` on mix segments (plan Complexity Tracking). Swatches and avatars use fixed tint classes (`bg-pc-tint-N-bg text-pc-tint-N-fg`). No other `style` attribute.
- **Preflight is off**:
  - reset margins on `h1`–`h3`, `p`, `dl`, `dd`, `table` (`m-0`); tables need `border-collapse` and cell padding set explicitly;
  - lists: `list-none m-0 p-0`;
  - every border needs `border-solid` (with `border-0` first when only one side is wanted);
  - plain buttons need `bg-transparent border-0 p-0 cursor-pointer`;
  - links need `no-underline` where the design has none.
- **Direction**:
  - Use logical utilities only (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`); never `left` or `right`.
  - Phone numbers and colour codes in `<bdi dir="ltr">` / `dir="ltr"`; names in `<bdi>`; dates, times, weekdays and months through next-intl's `useFormatter()` in the page's language; counts and durations through ICU plurals in the messages.
- **States**: every interactive element 018 builds or restyles has default, hover, pressed (`active:`), keyboard focus (the `.pc-ui` ring, or the inset teal edge on fields) and disabled where it can be disabled; loading and error where the task names them.
- **Motion**: no entrance animations, no count-up (FR-020). Transitions are colour or opacity only, 150ms, plus the switch knob (150ms); each paired with `motion-reduce:transition-none`.
- **Code**:
  - One React component per `.tsx` file.
  - No `any` and no casts (`as`, `as unknown as`). `const` by default.
  - No logic or formatting helpers inside components; pure logic goes to `packages/utils` (data-model §2). Class-name maps and React state stay in components.
  - Client components import `@clinic/utils` only through subpaths (`@clinic/utils/dashboard`, `/treatment-type`, `/patient`, `/date`, `/calendar` …), never through the root barrel, which pulls in `node:crypto`.
  - `apps/web` reads `@clinic/utils` from its `dist/`: after changing `packages/utils`, run `pnpm --filter @clinic/utils build` before type-checking the web app.
  - Time-dependent text (greeting, date, "התור הבא", "today at") renders only after mount (`useMounted` from `@/lib/useMounted`), so the server and first client render match. The current time is always `useNow({ updateInterval: 60_000 })` from next-intl — never plain `useNow()`, which freezes at the first render (research R6).
- **Behaviour**:
  - Do not change handlers, payloads, schemas, API calls, query keys, invalidations or message values unless the task says so. contracts §6 and §7 list what the reviewer diffs against `HEAD`.
  - Every hook in contracts §4.1 stays on the element playing the same role, rendered once at every width. New hooks are those in contracts §4.2.
- **Messages**:
  - Every new `t('…')` key must exist in both `apps/web/messages/he.json` and `en.json`; keys are not type-checked.
  - No user-visible text is hard-coded.
  - `dashboard.nav.*`, `dashboard.bell`, `treatmentTypes.presets.*`, `comingSoon.*`, `patients.*` and `appointments.*` are shared with other screens and are not changed.
- **Next.js**: this is Next.js 16.5 and React 19.3, not the versions `CLAUDE.md` names. Read `apps/web/AGENTS.md` before touching a route file. Links and navigation hooks come from `@/i18n/routing`.
- **Shell**:
  - The owner's dev servers run on ports 3000 (web) and 4000 (API). Never stop or restart them, never start a second dev server, and never start a watch-mode command.
  - Give every command a timeout through the tool's own timeout setting (the `timeout` program does not exist on this Mac).
  - **Never run `pnpm db:seed`. Never run a Cypress spec against the owner's development API**: the specs wipe the database they run against.
  - Never run a Prisma command and never edit `packages/db`; 018 has no database change.
  - Do not write or run tests unless the task is an approved `[ASK]` task.
  - **Do not commit, branch, stash or push.** Git is the owner's.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task).
- **[Story]**: US1–US6 from spec.md.
- **[ASK]**: test task. The owner must approve it before it is written or run.
- **[COORD]**: done by the coordinator, not delegated to the implementer: checks in the built-in browser against the owner's running dev server, owner decisions, and the build.

---

## Phase 1: Setup

**Purpose**: record the "before" state. Nothing in the code changes.

- [X] T001 [COORD] Re-check the hook inventory at the commit Phase C starts from: scan `apps/web/src/features/dashboard/`, `apps/web/src/features/treatment-types/`, `apps/web/src/app/[locale]/(app)/dashboard/` and `apps/web/src/app/[locale]/(app)/treatment-types/` for every `data-cy`/`data-testid` literal and expression; record any difference from "Before" in `specs/018-dashboard-treatments-redesign/hook-inventory.md` (or "no difference").
- [X] T002 [COORD] Speed baseline before any change (research R24): on the owner's dev server in the built-in browser at 1440×900, signed in, Hebrew, one warm-up then five loads each of `/dashboard` and `/treatment-types`; record "data ready" (Resource Timing), requests per load and font files downloaded, and — for SC-004 — every figure and list the dashboard shows for this clinic (heading count, today's rows, the two numbers, the mix legend, attention, follow-ups, birthdays and activity rows), in `specs/018-dashboard-treatments-redesign/baseline-performance.md` "Before".
- [X] T003 [COORD] Base-style baseline for the Heartwood removal (research R21.1): on every route (`/`, `/login`, `/signup`, `/forgot-password`, `/dashboard`, `/calendar`, `/patients`, `/patients/new`, one `/patients/<id>`, `/treatment-types`, `/reminders`, `/receipts`, a not-found address), at 1440 and 390px, Hebrew, record with one script: `getComputedStyle` of `html` and `body` (font-family, color, background-color), the first visible `input`'s border colour, and the page root's background; and note any element whose computed `font-family` starts with Manrope, Bricolage or Hanken. Write the table to `specs/018-dashboard-treatments-redesign/heartwood-removal-check.md` "Before".

---

## Phase 2: Foundational (blocks every story)

**Purpose**: pure logic, building blocks, messages and data plumbing the stories use.

### Pure logic (`packages/utils`, data-model §2)

- [X] T004 [P] Add the dashboard view functions in `packages/utils/src/dashboard/`: `todayAgenda.ts` (`todayAgendaRows`, `nextAgendaItemId`), `attentionItems.ts`, `relativeDay.ts` (`relativeDayKind`), `activityWhen.ts` (uses `isSameLocalDay` from `../date/display`), `birthdayRelative.ts`, `mixSegments.ts`, `attentionOpenErrorKind.ts`, exactly as data-model §2.1 (types from `@clinic/shared` `schemas`: `schemas.AgendaItem`, `schemas.ActionItem`, `schemas.ActivityItem`, `schemas.TreatmentMixItem`; export the `AttentionItem` type; the current time is a parameter, never read inside); export them from `packages/utils/src/dashboard/index.ts`. Move today's rules unchanged: the filter/sort from `apps/web/src/features/dashboard/components/AgendaTile.tsx`, the thresholds of `relativeLabel` in `BirthdaysTile.tsx`.
- [X] T005 [P] Add the treatment-type logic in `packages/utils/src/treatment-type/` (data-model §2.2): in `treatmentTint.ts` export `TREATMENT_SWATCHES` (the eight saved colours in tint order), `swatchIndexOf` and the existing `normalizeHex` (today private; rule unchanged), and build `SWATCH_TINTS` from `TREATMENT_SWATCHES` without changing any value or the existing tests' expectations; new `hexInput.ts` (`parseHexInput`), `treatmentTypeList.ts` (`visibleTreatmentTypes`, `treatmentTypeCounts`; the filter type `'all' | 'active' | 'inactive'` exported), `treatmentTypeForm.ts` (`sanitizeDurationInput`, `sanitizePriceInput`, `priceInputFromCents` (no rounding, FR-024a), `validateTreatmentTypeForm`, `treatmentTypePayload` — the payload keys are `name`, `defaultDurationMin`, `colorHex`, `defaultPriceCents`, as today's `TreatmentTypeModal.handleSubmit`), `swatchKeys.ts` (`swatchKeyIndex`), `saveError.ts` (`treatmentTypeSaveErrorKind`), `treatmentPreview.ts` (`treatmentPreviewItem` returning the `CalendarItem` type of `../calendar`, start 12:15 local on the given day); export all from `packages/utils/src/treatment-type/index.ts`. In `format.ts`, `formatPriceCents` writes agorot when there are any (`28050` → "₪280.50", `28000` → "₪280"; its only users are the treatment-types files; FR-024a).
- [X] T006 [P] Add `packages/utils/src/patient/sectionFromHash.ts` (generic `sectionFromHash<T extends string>(hash, entries: readonly { id: T; domId: string }[]): T | null`, data-model §2.3) and export it from `packages/utils/src/patient/index.ts`.
- [X] T007 Build and type-check the package: `pnpm --filter @clinic/utils build` and `pnpm --filter @clinic/utils typecheck` (each with a timeout); fix only files from T004–T006.

### Building blocks (`apps/web/src/components/ui/`, research R27)

- [X] T008 [P] Create `apps/web/src/components/ui/Switch/Switch.tsx` (research R15, contracts §2.3): `<button type="button" role="switch" aria-checked>`, required `aria-label`, `checked`, `onChange(next: boolean)`, `disabled`, pass-through `data-*`; track 38×22px (off `bg-pc-field`, on `bg-pc-teal`, disabled `bg-pc-fill-2`), 18px white knob with `shadow-pc-chip`, moved to the track's far end when on (`ms-[16px]` inside the track's 2px padding, `shrink-0`; RTL-safe), `transition-[margin,background-color] duration-150 ease-pc motion-reduce:transition-none`; 44px touch area at ≤ 640px through padding (the visual track stays 38×22); focus ring on the track.
- [X] T009 [P] Add the `sm` size to `apps/web/src/components/ui/Button/buttonClasses.ts` (`ButtonSize = 'md' | 'lg' | 'sm'`): `h-[44px] sm:h-[32px] text-[13.5px] rounded-[7px]`, icon-only `w-[44px] sm:w-[32px] p-0`; side padding becomes a per-size map (`md`/`lg` keep today's `px-[16px]`, `sm` gets `px-[11px]`) instead of the single hard-coded `px-[16px]`; `Button.tsx` and `ButtonLink.tsx` accept it through the shared type. Existing sizes unchanged.
- [X] T010 [P] Add tones `info` (`bg-pc-info-bg text-pc-info`) and `warn` (`bg-pc-warn-bg text-pc-warn`) to `apps/web/src/components/ui/Badge/Badge.tsx` (plain tones, like `neutral`/`soon`). Existing tones unchanged.
- [X] T011 [P] Extend `apps/web/src/components/ui/SegmentedControl/SegmentedControl.tsx`: an optional `count?: number` per option, rendered after the label as `<span className="text-[12px] font-normal text-pc-quiet tabular-nums">` inside the button (so it is part of its name); add an optional `dataAttrs?: Record<`data-${string}`, string>` per option, spread on its button (the option type only declares `data-cy` today, and an object literal with another `data-*` key would not type-check). Also widen `groupProps` so it accepts `'data-testid'?: string` next to `data-cy`. Existing callers render as before.
- [X] T012 [P] Extend `apps/web/src/components/ui/TextField/TextField.tsx` with optional `prefix?: string` and `suffix?: string`: a quiet adornment (`text-pc-quiet text-[14px]`, `aria-hidden`) inside the field at the logical start / end, with the input's `ps-` / `pe-` widened to clear it; `labelHidden?: boolean` (the label stays in the DOM, `sr-only`); `wrapperClassName?: string` (classes for the outer wrapper, e.g. a fixed width, since `className` goes to the `<input>`, which is `w-full`); when a `dir` prop is given, apply it to the field's wrapper as well as the `<input>`, so "#" sits at the start of a left-to-right code inside a Hebrew page (plan-review W4); the error tooltip placement unchanged. Existing callers render as before.
- [X] T013 [P] Add the `cake` glyph to `apps/web/src/components/ui/Icon/iconPaths.ts` (path from `ICONS` in `apps/web/.impeccable/mocks/round5/build_round5.py`), and update the comment that mentions `features/dashboard/atoms/Icon.tsx` so it no longer names a file Phase 9 deletes.

### Messages and data plumbing

- [X] T014 Add every ✚ key and apply every ✎ value of data-model §6 to `apps/web/messages/he.json` and `apps/web/messages/en.json`. Do **not** delete the ✖ keys yet (the old components still read them until Phase 9, T049). Keep both files valid JSON with the same key structure.
- [X] T015 [P] Create `apps/web/src/lib/dashboardQueryKey.ts` (`export const DASHBOARD_QUERY_KEY = ['dashboard'] as const`, data only; in `lib/` so the appointment and soap-note hooks do not import from a page feature) and build the keys of the six hooks in `apps/web/src/features/dashboard/hooks/` (`useActionItems`, `useBirthdays`, `useDashboardActivity`, `useDashboardAgenda`, `useDashboardMetrics`, `useFollowUps`) from it, keeping each resulting key identical (research R3). `useActionItems` also returns its query's `dataUpdatedAt` (needed by T026's focus rule); no other hook change.
- [X] T016 Invalidate `DASHBOARD_QUERY_KEY` (`@/lib/dashboardQueryKey`) next to the existing invalidation in `useCreateAppointment`, `useUpdateAppointment`, `useApplyAppointmentStatus` and `useDeleteAppointment` (`apps/web/src/features/appointments/api/useAppointments.ts`) and in `useCreateSoapNote` and `useUpdateSoapNote` (`apps/web/src/features/soap-notes/api/useSoapNotes.ts`). Nothing else in those files changes (contracts §7).

### Dashboard frame pieces (`apps/web/src/features/dashboard/`)

- [X] T017 [P] Create `apps/web/src/features/dashboard/components/DashboardCard.tsx` (research R11, contracts §1.4): `Panel as="section"` with `aria-label={title}`, a title row (`h2` 16px/600 `text-pc-plum m-0`, optional `titleExtra` node right after the title (gap 10px: subtitle 13.5px `pc-quiet`, count or "soon" badge) and optional `aside` node at the far end (an action only), as the mockup's `.ch` (clarified 2026-12-15 — where T022, T025, T028, T029 and T031 say `aside`, use `titleExtra`), padding `pt-[14px] px-[18px]`), body (`p-[14px_18px_18px]`), optional `titleRef`/`titleTabIndex` for focus fallback, pass-through `data-testid`; and `apps/web/src/features/dashboard/components/TileError.tsx` (`role="alert"`, `alert` icon + message in `text-pc-quiet text-[14px]`, "נסו שוב" `Button variant="secondary" size="sm"` calling `onRetry`; `errorTestId` / `retryTestId` optional props applied to the line and the button).
- [X] T018 [P] Create `apps/web/src/features/dashboard/dashboardGridClasses.ts` (data only; research R1, contracts §1.3): the page frame (`pc-ui min-h-[var(--page-height)] bg-pc-ground` + paddings); the grid (`grid grid-cols-1 gap-[18px]`, and from 1024px `lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start`); the two row-1 stacks (`contents` below 1024px, `lg:flex lg:flex-col lg:gap-[18px]` from 1024px); the number row (`grid grid-cols-2 gap-[18px]`); and each tile's `order` below 1024px (`max-[1023px]:order-1` today's appointments, `-2` needs attention, `-3` number row, `-4` mix, `-5` follow-ups, `-6` birthdays, `-7` activity, `-8` revenue). Shared by the page (T024), the loading screen (T032) and the treatment-types page frame (`min-h`, paddings).

**Checkpoint**: after T007, `pnpm --filter @clinic/utils build`; then the web app type-checks with the blocks and the plumbing.

---

## Phase 3: User Story 1 — The day at a glance, in the new look (P1)

**Goal**: layout A with the heading, both quick actions, today's appointments with "התור הבא", the two numbers and the treatment mix.

**Independent test**: spec US1 — a clinic with appointments today; compare with the mockup at 1440px in both languages; use "תור חדש" (list and count update), "מטופל חדש", "פתח לוח שנה".

- [X] T019 [US1] Create `apps/web/src/features/dashboard/components/DashboardHeading.tsx` (replaces `DashboardHero.tsx`, which stays until T045; research R2, contracts §1.2): `data-testid="dashboard-hero"`; `h1` greeting (one line, `truncate` with the full text in `title` when a long name does not fit) (`hero.greetingGeneric` with the first name before mount; the period key from `greetingPeriod` after mount; `hero.greetingNoName.*` when there is no first name; the first name is `splitFullName(user?.fullName ?? '').firstName` from `@clinic/utils/dashboard` (it replaces today's inline `firstName` helper; same result); the period → key choice is a static map); line: weekday + date (`format.dateTime(now, { weekday: 'long', day: 'numeric', month: 'long' })` with `now = useNow({ updateInterval: 60_000 })`, after mount, an empty span with reserved height before) · `heading.todayCount` with `todayAgendaRows(data).length` from `useDashboardAgenda()` (as today; same call as `AgendaTile`, so one request) — shown only when the agenda data is present; while it loads or after it fails the count part is absent and the line keeps its height (a "0 today" would be false); quick actions: `ButtonLink variant="secondary"` `user` icon `quickActions.addPatient` to `/patients/new` `data-testid="qa-add-patient"`, `Button` primary `plus` `quickActions.newAppointment` `data-testid="qa-new-appointment"`; at ≤ 640px the heading stacks and the two buttons share a row at equal width with "תור חדש" first. The new-appointment dialog: `AppointmentModal` loaded with `next/dynamic` (`ssr: false`), `mode="create"`, `initialStartsAt={nowDatetimeLocalValue()}` computed when opened, `onSubmit` = `createAppointment.mutateAsync(values)` then close (today's handler), `onClose`.
- [X] T020 [US1] Restyle `apps/web/src/features/dashboard/components/AgendaTile.tsx` and `AgendaRow.tsx` and `apps/web/src/features/dashboard/skeletons/AgendaTileSkeleton.tsx` (research R6, contracts §1.4): `DashboardCard` titled `agenda.title` (`data-testid="agenda-tile"`), `aside` = "פתח לוח שנה" `ButtonLink variant="quiet" size="sm"` to `/calendar`; rows from `todayAgendaRows`, `nextAgendaItemId(rows, now)` with `now = useNow({ updateInterval: 60_000 })`, after mount; each row (`data-testid="agenda-row"`, `data-next="true"` on the next): time `w-[48px]` (`w-[44px]` ≤ 640; 68px in English, whose "09:05 AM" needs it) `whitespace-nowrap tabular-nums text-pc-quiet`, `font-semibold text-pc-plum` on the next row (as the mockup), via `format.dateTime`, `InitialsAvatar size="sm"` with `patientAvatarTint(patient.id)` hidden ≤ 640, name `<bdi>` truncating with `title`, `Badge tone="tint"` + `tintStyle(treatmentTint(item.treatmentType.color))` with the treatment name, `Badge tone="info"` `agenda.next` on the next row, `AppointmentStatusBadge` (017) at the end (≤ 640: `StatusDot` with `aria-label` only; badges wrap under the name); rows separated by `border-0 border-b border-solid border-pc-hair` (the mockup's `.arow`), padding `py-[11px]`, gap 12px; list scrolls inside at `max-h-[420px]`; empty `agenda.empty` (`agenda-empty`); error via `TileError` (`agenda-error`, `agenda-retry`, `refetch`); skeleton in the new look (`agenda-skeleton`, `Skeleton` bars in row shape, `role="status"` with `aria-label` `tileLoading` and the tile's title, replacing today's English literal). The old colour stripe and its inline style are removed.
- [X] T021 [P] [US1] Create `apps/web/src/features/dashboard/components/NumberTile.tsx` (research R9) and restyle `apps/web/src/features/dashboard/skeletons/KpiTileSkeleton.tsx`: props `widget: 'treatments' | 'activePatients'`, `title`, `value: number | undefined`, `line?: string`, `isLoading`, `isError`, `onRetry`; `DashboardCard` with `data-testid={`kpi-tile-${widget}`}`; figure `text-[34px] font-semibold text-pc-plum tabular-nums leading-none mt-[6px]` under the title at the inline start (walk note 1); line `text-[13.5px] text-pc-quiet`; error via `TileError` with the message `errorRetry` and `kpi-error-${widget}` / `kpi-retry-${widget}`; skeleton `kpi-skeleton` (`aria-label` `tileLoading` with the title, replacing the English literal). No icon, no count-up, no cast.
- [X] T022 [P] [US1] Create `apps/web/src/features/dashboard/components/TreatmentMixBar.tsx` and restyle `apps/web/src/features/dashboard/components/TreatmentMixTile.tsx` and `apps/web/src/features/dashboard/skeletons/TreatmentMixTileSkeleton.tsx` (research R8, contracts §1.4): `DashboardCard` titled `treatmentMix.title` with `aside` `treatmentMix.sub` (`data-testid="treatment-mix-tile"`); the bar from `mixSegments(metrics.treatmentMix)`: `flex h-[12px] gap-[2px] rounded-[6px] overflow-hidden my-[6px] mb-[14px]`, each segment `min-w-[3px] bg-[var(--tint-fg)] opacity-[.78]` with `style={{ ...tintStyle(treatmentTint(color)), flexGrow: grow }}`, the bar `aria-hidden`; legend `<ul>` grid (2 columns ≥ 641, 1 ≤ 640, gap 8px 14px): `TintSwatch size={14}`, name `<bdi>` truncating with `title`, count `ms-auto font-medium tabular-nums`; empty `treatmentMix.empty`; error via `TileError` with the message `errorRetry` (no hook, as today); skeleton `treatment-mix-skeleton` (`aria-label` `tileLoading` with the title). Reads `useDashboardMetrics()` as today.
- [X] T023 [P] [US1] Give `apps/web/src/app/[locale]/(app)/dashboard/page.tsx` a `generateMetadata` with the title `dashboard.nav.dashboard` in the page's language, exactly as `apps/web/src/app/[locale]/(app)/reminders/page.tsx` does (research R20); the page stays a thin shell rendering `DashboardPageClient`.
- [X] T024 [US1] Rewrite `apps/web/src/features/dashboard/DashboardPageClient.tsx` (research R1, contracts §1.1–§1.3): `main` with the frame classes (`data-testid="dashboard-page"`), inner `max-w-[1280px] mx-auto`; `DashboardHeading`; the grid (`data-testid="dashboard-grid"`) with the classes of `dashboardGridClasses.ts` and, in DOM order: the wide stack (`AgendaTile`; the number row with `NumberTile` treatments — `metrics.appointmentsThisWeek`, line `treatments.monthLine` with `appointmentsThisMonth` — and `NumberTile` activePatients — `metrics.activePatients`, title `activePatients.title`, no line; `TreatmentMixTile`), the side stack (`ActionItemsTile`, `FollowupsTile`, `BirthdaysTile`), then `ActivityTile` and `RevenueTile` as the second grid row; each tile carries its `order` class. Every tile is always shown; `widgetConfig.ts` is no longer read. The two number tiles share one `useDashboardMetrics()` as today.

**Checkpoint**: US1 renders in layout A; the US2 tiles still have the old look until Phase 4 (a known intermediate state; nothing ships between phases).

---

## Phase 4: User Story 2 — Every tile honest in every state (P1)

**Goal**: every tile's loading, empty and error states; needs attention with its two working buttons; follow-ups, birthdays, recent activity restyled; the revenue tile "coming soon"; the page's loading screen.

**Independent test**: spec US2 — a new clinic (all empty), a clinic with data, each dashboard request blocked in turn; "פתח" opens the details and a confirm clears the row; "הוסף סיכום" lands on the patient's treatments.

- [X] T025 [US2] Restyle `apps/web/src/features/dashboard/components/ActionItemsTile.tsx` and create `apps/web/src/features/dashboard/components/AttentionRow.tsx` (research R7, contracts §1.4): `DashboardCard` titled `attention.title` (`data-testid="action-items-tile"`, `aside` = `Badge tone="warn"` with `attentionItems(data).length` when > 0; title focusable with `tabIndex={-1}` for T026's fallback); rows (`data-testid="attention-row"`, `data-kind`): `InitialsAvatar size="sm"` hidden ≤ 640, name `font-medium` over one `text-[13.5px] text-pc-quiet` line — unconfirmed: `attention.unconfirmed` with `{when}` from `relativeDayKind(startsAt, now)` (`now = useNow({ updateInterval: 60_000 })`, after mount) → `attention.whenToday` / `whenTomorrow` / `whenDate` (time and date via `format.dateTime`, inside `<bdi>`); missing summary: `attention.missingSummary` with the date; at the end — unconfirmed: `Button variant="secondary" size="sm"` `attention.open` (`data-testid="attention-open"`) calling `onOpen(item, event.currentTarget)`; while its appointment loads the button stays **enabled** with `aria-busy="true"` (no `loading`/`disabled`: a disabled focused button drops focus) and further clicks are ignored; missing summary: `ButtonLink variant="secondary" size="sm"` `attention.addSummary` to `/patients/${item.patient.id}#patient-section-appointments` (`data-testid="attention-add-summary"`). Empty `attention.empty` (`action-items-empty`); skeleton (`action-items-skeleton`, `aria-label` `tileLoading`); error via `TileError` with `attention.errorRetry` (no hook, as today). `ActionGroup.tsx` is no longer used.
- [X] T026 [US2] Create `apps/web/src/features/dashboard/components/DashboardAppointmentDialogs.tsx` and `DashboardAppointmentView.tsx` and wire them into `ActionItemsTile.tsx` (research R4, data-model §3.1, contracts §1.5): the state union of data-model §3.1 plus the remembered opener element; "פתח" calls `queryClient.fetchQuery({ queryKey: ['appointments', 'detail', id], queryFn: () => fetchWithAuth(`/appointments/${id}`), staleTime: 0, retry: false })` (the `useAppointment` key and request; `fetchWithAuth` from `@/lib/dashboard-api`); on success → `view` with `{ ...appointment, patientName }`; on failure → `attentionOpenErrorKind(readApiError(error).status)` (`readApiError` from `@/features/appointments/lib/readApiError`): `'gone'` → close, `addToast(t('attention.gone'), 'error')` (`useToast` from `@/components/Toast/ToastProvider`) and invalidate `DASHBOARD_QUERY_KEY`, also when the loaded appointment's status is `CANCELLED` (spec edge case, clarified in the batch D review); `'failed'` → close and `attention.openFailed`; `view` renders `DashboardAppointmentView`, the only component that calls `useTreatmentTypeList(true)` (`@/features/calendar/api/useTreatmentTypes`), so the dashboard's first load makes no treatment-types request; it renders `AppointmentDetailsModal` (loaded with `next/dynamic`, `ssr: false`) with `locale`, `treatmentTypeName` / `treatmentTypeColor` and `onEdit` → `edit`; `edit` renders `AppointmentModal mode="edit"` (dynamic) with `onSubmit` = drop `recurrence`, `updateAppointment.mutateAsync({ id, ...rest })`, close; `onDelete` = `deleteAppointment.mutateAsync(id)`, close — the same calls as `CalendarPageClient.handleModalSubmit` / `handleDelete`. Focus (research R4): on close, if the remembered button is still connected, focus it, and the next time `useActionItems().dataUpdatedAt` changes within 3 seconds, focus the attention tile's title if `focusIsLost()` (`@/features/appointments/lib/focusAppointmentBlock`); if the button is already gone (a confirm refreshed the list while the dialog was open), focus the title at once. The calendar's files are not changed.
- [X] T027 [P] [US2] In `apps/web/src/app/[locale]/(app)/patients/[id]/PatientDetailPageClient.tsx`, add one effect, declared with the other hooks **above the component's early returns** (rules of hooks), that runs once when both the patient and the appointments list have loaded (`patient` and `appointments` defined): `sectionFromHash(window.location.hash, PATIENT_SECTIONS.map((section) => ({ id: section.id, domId: patientSectionDomId(section.id) })))` and, when it returns an id, `jumpTo(id)` (research R5; the generic signature gives a `PatientSectionId` without a cast). Nothing else in the file changes.
- [X] T028 [P] [US2] Restyle `apps/web/src/features/dashboard/components/FollowupsTile.tsx` (research R10, contracts §1.4): `DashboardCard` titled `followups.title`, `aside` `followups.sub` (`data-testid="followups-tile"`); rows: `InitialsAvatar size="sm"` (hidden ≤ 640), name over phone (`<bdi dir="ltr">`), `followups.weeksAgo` (one plural key; the `=== 1` branch is removed) at the end; `useFollowUps(4)` unchanged; empty (`followups-empty`), skeleton (`followups-skeleton`), error via `TileError` (no hook, as today).
- [X] T029 [P] [US2] Restyle `apps/web/src/features/dashboard/components/BirthdaysTile.tsx` (research R10): `DashboardCard` titled `birthdays.title`, `aside` `birthdays.sub` (`data-testid="birthdays-tile"`); rows: avatar (hidden ≤ 640), name over `birthdays.turning` (`גיל {age}`), at the end the label from `birthdayRelative(nextBirthday, todayIso)` (`today` / `tomorrow` / `inDays` / the date via `format.dateTime`); the inline `relativeLabel` is removed; empty = `ComingSoon layout="section" icon="cake" body={t('birthdays.empty')}` wrapped in the element carrying `data-testid="birthdays-empty"`; skeleton (`birthdays-skeleton`); error via `TileError`.
- [X] T030 [P] [US2] Restyle `apps/web/src/features/dashboard/components/ActivityTile.tsx` and `apps/web/src/features/dashboard/skeletons/ActivityTileSkeleton.tsx` (research R10): `DashboardCard` titled `activity.title` (`data-testid="activity-tile"`); rows: kind icon (`user` / `note`, 18px, `text-pc-quiet`, `aria-hidden`), `<bdi className="font-medium">name</bdi> · {kind text}`, at the end the time or date per `activityWhen(occurredAt, now)` (`now = useNow({ updateInterval: 60_000 })`, after mount); scroll inside at `max-h-[340px]`; empty (`activity-empty`), error via `TileError` (`activity-error`, `activity-retry`), skeleton (`activity-skeleton`, `aria-label` `tileLoading` with the title). `useDashboardActivity(10)` unchanged.
- [X] T031 [P] [US2] Rewrite `apps/web/src/features/dashboard/components/RevenueTile.tsx` as the "coming soon" tile (research R12): `DashboardCard` titled `revenue.monthly`, `aside` `Badge tone="soon"` with `comingSoon.badge`, body `ComingSoon layout="section" icon="receipt" body={t('revenue.soon')}`; `data-testid="revenue-tile"`. It reads no data and imports nothing from `placeholderData.ts`.
- [X] T032 [US2] Rewrite `apps/web/src/app/[locale]/(app)/dashboard/loading.tsx` as a server component (research R25, contracts §1.6): `pc-ui` page on `pc-ground` with the same frame, columns and `dashboardGridClasses.ts` classes as T024; two heading bars and `Skeleton` blocks in each tile's place (same DOM order and `order` classes) (the tiles' own skeleton components where they are server-safe, keeping `agenda-skeleton` and `kpi-skeleton`); `role="status"`, `aria-label` from `getTranslations` `dashboard.loadingLabel`, `data-testid="dashboard-loading"`; no inline style.

**Checkpoint**: the whole dashboard is Plum & Crimson; nothing on it reads `placeholderData.ts`, `widgetConfig.ts`, `useCountUp`, the atoms, charts or `SectionHead`.

---

## Phase 5: User Story 3 — Treatment types in the new look (P1)

**Goal**: the page, heading, filter with counts, table (phone rows), the switch with its failure message, the empty, loading and error states, the tab title.

**Independent test**: spec US3 — active and inactive types with new, old and custom colours; the three filters; the switch (and a blocked request); Edit opens the (old, until Phase 6) dialog; a clinic with no types.

- [X] T033 [P] [US3] Give `apps/web/src/app/[locale]/(app)/treatment-types/page.tsx` a `generateMetadata` with the title `dashboard.nav.treatmentTypes` in the page's language (research R20); keep `export const dynamic = 'force-dynamic'`.
- [X] T034 [P] [US3] Create `apps/web/src/features/treatment-types/components/TreatmentSquare/TreatmentSquare.tsx`: a `w-[36px] h-[36px] rounded-[9px] shrink-0` square on `bg-[var(--tint-bg)]` with `style={tintStyle(treatmentTint(colorHex))}`, `aria-hidden`, optional `inactive` (`opacity-60`).
- [X] T035 [US3] Create `apps/web/src/features/treatment-types/components/TreatmentTypeTable/TreatmentTypeTable.tsx` and `TreatmentTypeTableRow/TreatmentTypeTableRow.tsx` (research R14, contracts §2.3): `Panel` (`data-testid="treatment-types-table"`) with a `<table>` (`w-full border-collapse text-[14.5px]`), header cells `text-[13px] font-medium text-pc-quiet py-[11px] px-[18px] text-start` (`table.*`; the Edit column's header is visually hidden `table.actions`), rows (`data-testid="treatment-type-row"`, `data-active`) with `py-[12px] px-[18px]` cells, `border-0 border-t border-solid border-pc-hair` (as the mockup; side padding 12px below 768px so long names keep room), `hover:bg-pc-fill`: `TreatmentSquare` + name `font-medium`; `row.durationMinutes`; price `formatPriceCents` start-aligned `tabular-nums` (corrected 2026-12-15, walk note 1); `Switch` (`data-testid="treatment-type-switch"`, `aria-label` `row.deactivateAriaLabel` / `row.activateAriaLabel` with the name, `disabled={isToggling}`) + `row.active` / `row.inactive`; `Button variant="secondary" size="sm"` with `pencil` and `row.edit` (`data-testid="treatment-type-edit"`, `aria-label` `row.editAriaLabel`, which starts with the visible word); inactive rows `text-pc-quiet`, square `inactive`. Props: `types`, `isToggling`, `onToggle(type, next)`, `onEdit(type)`.
- [X] T036 [US3] Create `apps/web/src/features/treatment-types/components/TreatmentTypeMobileRow/TreatmentTypeMobileRow.tsx` (contracts §2.3, FR-032): one row per type in a `Panel` list (`py-[12px] px-[14px]`, gap 12px): `TreatmentSquare`, name `font-medium` over `text-[13px] text-pc-quiet` "`row.durationMinutes` · price" (+ " · `row.inactive`"), `Switch` (same hooks and names as T035), `Button variant="quiet" iconOnly` `pencil` 40px (44px touch) with `aria-label` `row.editAriaLabel` (`treatment-type-edit`). Same hooks as T035 (`treatment-type-row`, `data-active`).
- [X] T037 [P] [US3] Restyle `apps/web/src/features/treatment-types/components/TreatmentTypeEmptyState/TreatmentTypeEmptyState.tsx` (contracts §2.3): `leaf` icon in a 36px `bg-pc-fill` tile, `emptyState.title` (16px/600 `text-pc-plum`), `emptyState.description` (`text-pc-quiet`), `Button` primary `plus` `emptyState.addButton`; `data-testid="treatment-types-empty"`; the `components/ui/icons/*` imports are replaced by `Icon`.
- [X] T038 [US3] Rewrite `apps/web/src/app/[locale]/(app)/treatment-types/TreatmentTypesPageClient.tsx` (research R14–R15, contracts §2.1–§2.3): `main` with the dashboard's frame classes (`pc-ui min-h-[var(--page-height)] bg-pc-ground` + paddings, from `dashboardGridClasses.ts`), inner `max-w-[1120px] mx-auto`; heading row: `h1` `page.title` (26px/700, 22px ≤ 640), line `page.description` above 640px and `page.descriptionShort` at ≤ 640 (both rendered; `max-[640px]:hidden` on the long one and `hidden max-[640px]:block` on the short one, so `display: none` keeps the hidden one out of the accessibility tree), `Button` primary `plus` `page.addButton` (`data-testid="treatment-types-add"`; full width under the heading ≤ 640); `SegmentedControl` (label `filter.label`) with options `all` / `active` / `inactive`, counts from `treatmentTypeCounts`, each option `dataAttrs={{ 'data-filter': value }}`, group `data-testid="treatment-types-filter"`, full width ≤ 640; the list from `visibleTreatmentTypes(types, filter)` as `TreatmentTypeTable` (> 640) or `TreatmentTypeMobileRow`s (≤ 640) chosen with `useIsMobile`; states: three skeleton rows (`treatment-types-skeleton`, visually hidden `page.loading` text), load error `InlineMessage kind="error"` `page.loadError` (`treatment-types-error`), `TreatmentTypeEmptyState` when the visible list is empty; the switch: `toggleStatus.mutate({ id, isActive: next }, { onError: () => addToast(t('row.toggleFailed'), 'error') })`, `isToggling={toggleStatus.isPending}` (today's rule); `useTreatmentTypeList(true)` and `useToggleTreatmentTypeStatus()` unchanged; the dialog state of data-model §3.2 opening today's `TreatmentTypeModal` until T041 replaces it.

**Checkpoint**: the list page is Plum & Crimson; the add/edit dialog is still the old one until Phase 6.

---

## Phase 6: User Story 4 — Adding and editing a treatment type with the new colour picker (P1)

**Goal**: the new dialog (centred / full screen), its fields and validation, the server refusal message, the colour picker and the preview.

**Independent test**: spec US4 — add with each swatch and with a custom colour; edit a type saved with an old colour (saves unchanged); a missing name, zero duration, negative price, a taken name; Cancel, Escape, click outside; focus returns.

- [X] T039 [P] [US4] Rewrite `apps/web/src/features/treatment-types/components/TreatmentTypeColorPicker/TreatmentTypeColorPicker.tsx` (research R17, contracts §2.4): props `value: string` (colour hex), `onChange(hex)`, `labelId`; `role="radiogroup"` `aria-labelledby={labelId}` of eight `role="radio"` buttons from `TREATMENT_SWATCHES` (`aria-checked` = `swatchIndexOf(value) === i`, `aria-label` `colors.c{i+1}`, `data-testid="treatment-type-swatch"`, `data-index`): `h-[44px] rounded-[8px] text-[12.5px] font-semibold`, fixed classes `bg-pc-tint-{n}-bg text-pc-tint-{n}-fg` (a static class map, no string building), chosen: `check` icon instead of "Aa" and `shadow-[inset_0_0_0_2px_currentColor]`; grid `grid-cols-8` (`grid-cols-4` ≤ 640) gap 8px; roving `tabIndex` (chosen, or the first when none); on keydown call `swatchKeyIndex(current, event.key, dir, 8)` (`dir` from `useLocale()` with `LOCALE_TO_DIR`) and, when it returns an index, choose that swatch and move focus to it (`preventDefault`); Space/Enter choose. No key branching in the component. Below, a row: `dialog.customColor` hint, the chooser square (`label` wrapping a 34px `rounded-[8px]` square with `style={tintStyle(treatmentTint(value))}` showing `bg-[var(--tint-bg)]` and a visually transparent `<input type="color">` filling it whose `value` is `normalizeHex(value) ?? TREATMENT_SWATCHES[7]` (the input accepts only lower-case `#rrggbb`), `aria-label` `dialog.colorChooser`, `data-testid="treatment-type-color-chooser"`, `onChange` lower-case hex), and `TextField` `id="tt-color-code"` `prefix="#"` `dir="ltr"` `spellCheck={false}` `wrapperClassName="w-[150px]"` `labelHidden` with the label `dialog.colorCode`, showing `codeText`; on input `parseHexInput(raw)` → set `codeText`, and call `onChange(color)` only when `color` is not null. When `value` changes from a swatch or the chooser, `codeText` follows (without `#`).
- [X] T040 [P] [US4] Create `apps/web/src/features/treatment-types/components/TreatmentTypePreview/TreatmentTypePreview.tsx` (research R18, contracts §2.4): the label `dialog.preview` (13.5px/500 `text-pc-plum`) and an `aria-hidden` frame (`h-[74px] bg-white rounded-[8px] shadow-[inset_0_0_0_1px_var(--pc-line)] relative`) holding 016's `CalendarEventBlock` (`@/features/calendar/components/CalendarEventBlock/CalendarEventBlock`) at `absolute top-[5px] h-[62px] start-[6px] end-[45%]` (`end-[30%]` ≤ 640), fed by `treatmentPreviewItem({ name, duration, colorHex, patientLabel: t('dialog.previewPatient'), treatmentPlaceholder: t('dialog.previewTreatment'), day: today })` (raw field strings; the fallbacks are in the util) and `locale`; short durations are drawn exactly as the calendar block draws them (no time and dot under 30 minutes, FR-029); `data-testid="treatment-type-preview"`.
- [X] T041 [US4] Create `apps/web/src/features/treatment-types/components/TreatmentTypeDialog/TreatmentTypeDialog.tsx` (replaces `TreatmentTypeModal.tsx`, deleted in T046; research R16, data-model §3.2, contracts §2.4): props `mode: 'add' | 'edit'`, `initial?: TreatmentTypeResponse`, `onClose`; 016's `Dialog` — `variant="center" width="md" closeOnBackdrop` above 640px, `variant="fullscreen"` at ≤ 640 (`useIsMobile`), `labelledBy`, `initialFocusRef` = the name field; `data-testid="treatment-type-dialog"`; desktop header `h2` (`dialog.addTitle` / `dialog.editTitle`) + close (`dialog.close`), footer `Button variant="secondary"` `dialog.cancel` and primary `type="submit" form="treatment-type-form"` (`dialog.create` / `dialog.save`, `loading` + `dialog.saving`, `data-testid="treatment-type-save"`); phone header close · `h2` · primary `dialog.saveShort` (same `form`, same hook), no footer — the same structure as 016's `AppointmentModal` phone header; `<form id="treatment-type-form" noValidate>`: `TextField` `#tt-name` (`dialog.name`), a two-column row with `#tt-duration` (`dialog.duration`, `inputMode="numeric"`, `sanitizeDurationInput`) and `#tt-price` (`dialog.price`, `dialog.priceShort` ≤ 640, hint `dialog.priceHint`, `inputMode="decimal"`, `suffix="₪"`, `sanitizePriceInput`, initial `priceInputFromCents(initial.defaultPriceCents)`); the colour label (`dialog.color`, its id passed as `labelId`) and `TreatmentTypeColorPicker` (initial `initial.colorHex`, else `TREATMENT_SWATCHES[0]`); `TreatmentTypePreview`; errors from `validateTreatmentTypeForm` shown after the first save attempt through each field's `error` (`dialog.errorName` / `errorDuration` / `errorPrice`); submit: `treatmentTypePayload(values, colorHex)` → `createMutation.mutate` / `updateMutation.mutate` (today's hooks), `onSuccess` close, `onError` → `treatmentTypeSaveErrorKind(readApiError(error).status)` → `dialog.nameTaken` / `dialog.saveFailed` in an `InlineMessage kind="error"` above the footer (on phones above the form's end); both buttons disabled while saving. Then switch `TreatmentTypesPageClient.tsx` (T038) to open `TreatmentTypeDialog` instead of `TreatmentTypeModal`; focus returns to the opener (the `Dialog` does it).

**Checkpoint**: both pages and the dialog are Plum & Crimson; the old treatment-types and dashboard files have no importer.

---

## Phase 7: User Story 5 — Dashboard and treatment types on a phone (P2)

**Goal**: the phone layouts of US1–US4 hold at 360 and 390px.

- [X] T042 [COORD] [US5] Phone walk at 360×780 and 390×844 in Hebrew and English (built-in browser `resize_window`, the owner's dev server): the dashboard order of FR-031 (needs attention second, numbers side by side, avatars hidden, agenda badges under the name, status dots named), both quick actions in one row "תור חדש" first, "פתח" opens the bottom sheet; treatment types rows (FR-032), full-width add and filter, the switch, the pencil button's name; the dialog full screen with close · title · Save at the top, swatches 4 × 2, preview; every touch target ≥ 44px (script: measure `getBoundingClientRect` of every button, link, switch and swatch). Record problems as fix notes for T044 in `specs/018-dashboard-treatments-redesign/walk-notes.md`. The on-screen keyboard cannot be shown in the built-in browser: the owner checks "Save reachable with the keyboard open" on a real phone at the Phase D gate.

---

## Phase 8: User Story 6 — Hebrew and English, every width, keyboard and contrast (P1)

- [X] T043 [COORD] [US6] Widths and direction walk: both pages and the dialog at 360, 768, 1024, 1280, 1440, 1920px in Hebrew and English: no sideways scrolling (`document.documentElement.scrollWidth <= innerWidth`), the side column on the reading-end side from 1024px, mirrored in English, every number and date in the page's language, colour codes and phone numbers in the right order inside Hebrew text, long names truncated with the full text in `title`. Keyboard-only walk per contracts §3 (both pages, the details dialog from "פתח", the treatment dialog, swatches with arrows in both directions, focus return). Contrast audit (script computing WCAG ratios from computed colours): every text on white and on `pc-ground`, the eight swatches' "Aa" on their tint, three old Heartwood colours and two custom colours through `treatmentTint`, the info and warn badges, inactive rows, the switch track against its ground (3:1), focus rings. Add findings to `walk-notes.md`.
- [X] T044 [US5] [US6] Fix every problem recorded in `specs/018-dashboard-treatments-redesign/walk-notes.md` by T042 and T043, in the files of the task that owns each element (listed next to each note); then the coordinator re-checks those notes.

---

## Phase 9: Clean-up (FR-043, research R21)

**Purpose**: delete what the redesign replaced, then Heartwood itself. Before each deletion, a repository-wide search (`apps/web`, `packages`) must show no remaining importer; the search command and its empty result go in the batch report.

- [X] T045 Delete the replaced dashboard files: `apps/web/src/features/dashboard/atoms/{Avatar,Delta,Icon,StatusChip}.tsx`, `components/charts/{Donut,ProgressRing,Sparkline,SplitBar}.tsx`, `components/{ActionGroup,ComingSoonOverlay,DashboardHero,KpiTile,Legend,QuickActionButton,SectionHead}.tsx`, `hooks/useCountUp.ts`, `placeholderData.ts`, `widgetConfig.ts` (all under `apps/web/src/features/dashboard/`), and any empty folder left.
- [X] T046 Delete the replaced treatment-types files: `apps/web/src/features/treatment-types/primitives/` (all four), `constants.ts`, `components/{TreatmentTypeListHeader,TreatmentTypeFilter,TreatmentTypeSwitch,TreatmentTypeRow,TreatmentTypeModal}/`, and `apps/web/src/components/ui/icons/{CheckIcon,CloseIcon,LeafIcon,PencilIcon,PlusIcon}.tsx` (and the folder if empty).
- [X] T047 Delete the unused pure functions and their tests: in `packages/utils/src/dashboard/` `countUpValue.ts`, `chartGeometry.ts` (with `progressFraction`), `appointmentStatusToChip.ts`, `minutesBetween.ts` (added in the batch H review: its only user was the old agenda, `formatDuration` is English-only) (+ `.test.ts` files) and their `index.ts` exports; in `packages/utils/src/treatment-type/format.ts` `formatDurationMin` and `addMinToTime`. Only those with no importer left in `apps/` or `packages/`; list any that still has one instead of deleting it. Rebuild `@clinic/utils`.
- [X] T048 Delete every ✖ key of data-model §6 from `apps/web/messages/he.json` and `en.json` after searching `apps/web/src` for each key's use (`t('…')`, template keys such as `` t(`agenda.status.${…}`) ``, and namespace-relative keys); list any key still used instead of deleting it.
- [X] T049 [COORD] **Owner decisions** recorded 2026-12-13 (owner approved every recommendation at the Phase B gate): 1 delete Heartwood fully, restyle 013 when merged (T050–T053 unblocked as written); 2 agorot prices without rounding in the dialog and the list (FR-024a); 3 save errors "כבר יש סוג טיפול בשם הזה." / "השמירה נכשלה. נסו שוב." (FR-006); 4 the preview follows the calendar's short form under 30 minutes (FR-029); 5 the English-only duration helpers are deleted, not tested (FR-044, FR-043). Spec Clarifications, FR-002a/006/024a/029/043/044, plan, research R16/R18/R21.2 and T005/T040/T041/T055 updated.
- [X] T050 Move the four borrowed values (research R21.1): add `--page-height: calc(100dvh - var(--pc-header-h));` to `:root` in `apps/web/src/styles/design-system/plum-crimson.css` (same value as `tokens.css`); replace `duration-base` with `duration-[220ms]`, `duration-fast` with `duration-150`, `rounded-pill` with `rounded-full`, and every Heartwood spacing-scale class with its bracket px value (`--space-N` in `design-system/spacing.css`: 1=4px, 2=8px, 3=10px, 4=12px, 5=16px, 6=20px, 7=24px, 8=28px, 9=32px, 10=40px, 12=48px, 14=56px, 16=64px) in `apps/web/src/components/AppHeader/GuestHeader.tsx`, `DrawerGuestContent.tsx`, `apps/web/src/components/LanguageSwitcher/LanguageSwitcher.tsx`, and the marketing `FaqItem.tsx` and `Hero.tsx` (find their paths with a search for `duration-base`). Then re-run the R21.1 scan (every Heartwood Tailwind name and `var(--…)` from the Heartwood files across `apps/web/src`, outside `styles/`) and convert anything else it finds the same way.
- [X] T051 Rewrite the base rules of `apps/web/src/styles/globals.css` in Plum & Crimson terms (research R21.1 table): `html` colour `var(--pc-body)` and background `var(--pc-ground)`; the font on `body` (not `html`: next/font sets `--font-rubik` on `<body>`, so `html` cannot read it) as `var(--font-rubik), system-ui, sans-serif`; form-control border colour `var(--pc-line)`; the global `:focus-visible` outline `var(--pc-teal)`; move `button { cursor: pointer; }` from `dashboard.css` (lines 171–174) into `globals.css` unchanged; keep every other rule (reduced motion, vendor import); remove the imports of `tokens.css` and `design-system/{colors,typography,spacing,animations,utilities}.css`. Remove `import '@/styles/dashboard.css'` from `apps/web/src/app/[locale]/layout.tsx`. Delete `apps/web/src/styles/tokens.css`, `apps/web/src/styles/dashboard.css` and `apps/web/src/styles/design-system/{colors,typography,spacing,animations,utilities}.css`.
- [X] T052 Remove the Heartwood keys from `apps/web/tailwind.config.ts` (research R21.1: colours `canvas`, `surface`, `ink`, `line`, `terra`, `sage`, `sand`, `clay`, `gold`, `mist`, `status`; font families `display`, `sans`, `ui`, `mono`; `fontSize`, `lineHeight`, `letterSpacing`, `fontWeight`, `spacing`; the Heartwood `borderRadius` and `boxShadow` entries; `zIndex`; the `cm-*` and `tt-pop` keyframes and animations; the Heartwood `transitionTimingFunction` and `transitionDuration` entries), keeping every `pc` entry; rewrite the file's header comment for Plum & Crimson. Update the comments that still describe Heartwood in `apps/web/src/styles/design-system/plum-crimson.css` (the "terra outline stays for the app" note and line 99) and the `--bp-mobile-max` reference in `apps/web/src/lib/useIsMobile.ts`. Remove Manrope (`displaySans`), Bricolage and Hanken from `apps/web/src/app/fonts.ts` and their variables from `<body>` in `apps/web/src/app/[locale]/layout.tsx` (keep `rubik.variable`).
- [X] T053 [COORD] Heartwood-free check: `rg` over `apps/web/src` and `apps/web/tailwind.config.ts` for every removed Tailwind key, `var(--canvas|--surface|--ink|--line|--terra|--sage|--sand|--space-|--r-|--text-|--weight-|--motion-|--font-sans|--shadow-|--z-|--dur-|--ease-|--leading-|--tracking-|--color-|--bp-)`, `cm-` classes, `animate-cm-`, `tt-pop`, Manrope, Bricolage, Hanken → nothing (SC-011); `apps/web/src/styles/` holds only `globals.css`, `design-system/plum-crimson.css`, `vendor/`; repeat T003's computed-style table on the same routes into `heartwood-removal-check.md` "After" and compare (expected differences: the `html`/`body` values now P&C; no visible page change, since every page sets its own ground and font); walk each route at 1440 and 390px. Any visible change goes back to T050/T051 as a fix note.

---

## Phase 10: Tests [ASK] (Principle V, FR-042, FR-044, research R22–R23)

Each task is asked for before it is written; only the named file runs. Cypress only on the test stack, never against the development API.

- [X] T054 [P] [ASK] Jest for the dashboard view functions in `packages/utils/src/dashboard/{todayAgenda,attentionItems,relativeDay,activityWhen,birthdayRelative,mixSegments}.test.ts`: cancelled / no-show dropped, stable order, count; next = first start after now, a started one is never next, all started → null, empty → null; attention keeps two kinds in the server's order and drops `reminder_failed`; today / tomorrow / other across midnight; activity time vs date at day edges; birthday 0/1/2–6/7+; mix zero counts dropped, order kept; `attentionOpenErrorKind` 404 / 500 / null. Run `pnpm --filter @clinic/utils test -- src/dashboard`.
- [X] T055 [P] [ASK] Jest for the treatment-type logic (replaces 010 T-022 and T-023): `packages/utils/src/treatment-type/format.test.ts` (`formatPriceCents`: null/undefined → "—", 0, 32000, 1234567, 28050 ("₪280.50", FR-024a); `parsePriceToCents`: blank → null, "0", "280", "280.5", "1,000" (today `parseFloat` reads 1 → 100; the field's sanitiser removes the comma first, so the test records the helper's own behaviour), negative and non-numeric → null; round trip with `priceInputFromCents`), `treatmentTint.test.ts` also covers the now-exported `normalizeHex`; `hexInput.test.ts` (with `#`, capitals kept, invalid characters dropped, longer than six cut, partial → null colour), `treatmentTint.test.ts` additions (`swatchIndexOf`: each swatch, upper case, `#rgb`, a custom colour, invalid; `SWATCH_TINTS` unchanged), `treatmentTypeList.test.ts` (filters, active first, counts), `treatmentTypeForm.test.ts` (each validation rule and its boundaries: empty and spaces-only name, duration 0 / 1 / 1.5 / "abc", price "" / "0" / "-1" / "abc"; sanitizers; payload for add and edit; an old colour passes unchanged; `priceInputFromCents`), `swatchKeys.test.ts` (each key in LTR and RTL, wrapping at both ends, Home/End, from −1, other keys → null), `saveError.test.ts` (409, 400, 500, null), `treatmentPreview.test.ts` (12:15 start, end from duration including 0 and 135 minutes, status and placeholder name). Run `pnpm --filter @clinic/utils test -- src/treatment-type`.
- [X] T056 [P] [ASK] Jest `packages/utils/src/patient/sectionFromHash.test.ts` (each section, unknown, empty, without `#`). Run `pnpm --filter @clinic/utils test -- src/patient/sectionFromHash`.
- [X] T057 [ASK] Old-look checks (FR-042, research R22): delete `apps/web/cypress/e2e/design-tokens.cy.ts`; in `apps/web/cypress/e2e/dashboard-rtl-motion.cy.ts` remove the `cm-rise` entrance test, the file header's lines about `useCountUp` and the charts, and update the reduced-motion test's comment (the value shows at once in every case); in `apps/web/cypress/e2e/dashboard-navigation.cy.ts` find the loading screen by `[data-testid="dashboard-loading"]` instead of the English `aria-label`. Run only those two specs on the test stack. (written/checked by reading 2026-12-15; first run in CI)
- [X] T058 [ASK] Run `apps/web/cypress/e2e/dashboard.cy.ts` and `dashboard-quick-actions.cy.ts` unchanged on the test stack; if a text expectation fails because of a ✎ wording change, update only that expectation (no hook or selector change is expected, research R22). (written/checked by reading 2026-12-15; first run in CI)
- [X] T059 [ASK] New `apps/web/cypress/e2e/dashboard-redesign.cy.ts` (stubs through `cypress/support/dashboardHelpers.ts`, fixed clock with `cy.clock`): layout A areas present; no revenue figure (`revenue-tile` contains no digit); "התור הבא" on the first future row only and on none when all started; attention count = rows; "פתח" loads the appointment (stubbed `GET /appointments/:id`) and opens the details dialog, a 404 and an already cancelled appointment show the "no longer exists" toast; "הוסף סיכום" points at `/patients/<id>#patient-section-appointments`; tab title in Hebrew; at 390px needs attention follows today's appointments. (written/checked by reading 2026-12-15; first run in CI)
- [X] T060 [ASK] New `apps/web/cypress/e2e/treatment-types.cy.ts` (replaces 010 T-024): list from the API (seeded through `cypress/support/seedHelpers.ts`), the three filters and their counts, add with a swatch and with a custom code, edit a type with an old colour and save it unchanged (request body keeps `colorHex`), validation errors after an empty save, a taken name (409) keeps the dialog open with its message, the switch toggles and a stubbed failure shows the toast and the real state, the empty state's button opens the dialog, Escape closes and focus returns, the dialog is full screen at 390px; no snapshots. (written/checked by reading 2026-12-15; first run in CI)
- [X] T067 Dashboard times in Israel time (FR-010a, owner 2026-12-16): set next-intl's `timeZone` to `Asia/Jerusalem` in `apps/web/src/i18n/request.ts` (named constant; next-intl passes it to the browser); adapt `apps/web/cypress/e2e/dashboard-redesign.cy.ts` (and any other spec that reads a formatted time) so it holds in CI, where the browser runs in UTC and the page writes Israel time. Order: before T065.
- [ ] T061 [COORD] When T054–T060 pass, mark `specs/010-treatment-types-ui/tasks.md` T-022, T-023 and T-024 as replaced by 018 (T055 for T-022/T-023, T060 for T-024), with the date (FR-044, SC-012). T-025 (the gates) is marked in T066, after T064–T065. **State 2026-12-16**: T-022 and T-023 are marked (Jest passes). T-024 waits for the first CI run of the Cypress specs: the job "Web E2E (Cypress)" runs only on pull requests to `master` and does not fail the workflow, so its own result must be read.

---

## Phase 12: Convergence (2026-12-16)

Appended by the whole-feature check against the spec (`/speckit-converge` is not installed in this project; a fresh reviewer did the same comparison). Run before T065 and T066.

- [X] T068 [US1] The two number tiles write their figures in the page's language again, as before 018 ("1,234"): `NumberTile.tsx` through next-intl's number formatting, `dashboard.treatments.monthLine` with `{count, number}` in both message files; the same for the treatment mix's counts if they lost it (FR-002, FR-012, US6 scenario 1).
- [X] T069 [COORD] Record in `walk-notes.md`: (a) loading, empty and error with "retry" forced for each dashboard tile; (b) confirming through "פתח" and saving through "תור חדש" updates the attention list, today's list and the heading's count; (c) the dashboard and the "פתח" dialog by keyboard only, with focus return (SC-004, SC-008, FR-009, FR-014, FR-019, FR-038).
- [X] T070 [US2] `dashboard.activity.title` in `en.json`: "Recent activity", like the other titles (FR-006).
- [X] T071 [US2] `AttentionRow.tsx`: the accessible names of "פתח" and "הוסף סיכום" start with the visible word and include the patient's name, as the treatment-types Edit button does; message keys in both languages (FR-038).
- [X] T072 The dashboard's "today" in Israel time too (FR-010a, edge case "past midnight", T067 review W1): `useDashboardAgenda.ts` and `BirthdaysTile.tsx` take today's date from `formatInClinicTz(new Date(), <zone>, 'yyyy-MM-dd')` instead of the UTC `todayIsoDate()`; the zone constant is shared with `i18n/request.ts`. `todayIsoDate()` itself and its other users stay as they are. Also from the same review: the "next" row's time in `dashboard-redesign.cy.ts`, the comment in `request.ts`.
- [X] T073 [ASK] Jest for `todayIsoDateInTz` in the existing test file of `packages/utils/src/date/timezone.ts` (approved by the owner 2026-12-16): just before and after midnight in Israel, winter and summer, and a year end. Run only that file. Plus, in the already approved `dashboard-redesign.cy.ts`: a figure of 1,000 or more shown as "1,234" (T068) and one accessible name with the patient's name (T071).
- [X] T074 [ASK] `apps/web/cypress/e2e/dashboard-redesign.cy.ts` (the file the owner approved, T059): `Date` frozen at 2026-12-02T00:30:00+02:00 (still 1 December in UTC): the agenda request asks for `date=2026-12-02` and the heading shows "2 בדצמבר" (FR-010a). Fix the typo in the header comment.
- [X] T075 [COORD] Documents follow FR-010a: FR-002a's list in spec.md, contracts §6 (the agenda's `date`), plan.md's follow-up line, the coverage table here.

---

## Phase 11: Polish and gates

- [X] T062 [COORD] Hook inventory "After" in `specs/018-dashboard-treatments-redesign/hook-inventory.md`: DOM check at 1440×900 and 390×844 (Hebrew) of every hook in contracts §4.1 (count per width; same role) and §4.2, plus a code scan of the same scope (SC-009).
- [X] T063 [COORD] Speed "After" in `baseline-performance.md` under T002's conditions (SC-010), including requests per load and font files, and the same clinic's dashboard figures and lists compared one by one with T002's (SC-004; differences only where the data changed in between, explained).
- [X] T064 [COORD] `pnpm --filter @clinic/utils build`, then `pnpm turbo run typecheck` and `pnpm turbo run lint` (each with a timeout); failures go back to the owning task's files.
- [X] T065 [COORD] `pnpm turbo run build` (CLAUDE.md §7), once, last.
- [X] T066 [COORD] Gate report for the owner: tasks done, review results, walk notes, which `[ASK]` test tasks the owner approved and their results (and which were not run), the before/after tables, every ✚ / ✎ text of data-model §6 for approval on the finished pages, and the real-phone check of T042. When T064 and T065 have passed, mark 010's T-025 as replaced by 018 (T064–T065). **Given 2026-12-16**; the owner approved all texts of data-model §6 the same day; the real-phone check is still open.

---

## Dependencies and Execution Order

- **Phase 1** first: T001–T003 record the "before" state before any batch.
- **Phase 2** blocks every story. Inside it: T004–T006 → T007 (then `@clinic/utils` is built); T008–T013 independent; T014 independent; T015 → T016; T017, T018 independent.
- **Phase 3 (US1)** needs Phase 2: T019–T023 (T021, T022, T023 independent of each other), then T024 last.
- **Phase 4 (US2)** needs T024 (the page renders these tiles): T025 → T026; T027 independent; T028–T031 independent; T032 after T018 and T020/T021 (it reuses their skeletons).
- **Phase 5 (US3)** needs Phase 2 only (independent of Phases 3–4): T033, T034, T037 independent; T034 → T035, T036; T035–T037 → T038.
- **Phase 6 (US4)** needs T038: T039, T040 independent → T041.
- **Phases 7–8** need Phases 3–6; T044 after T042 and T043.
- **Phase 9** needs Phases 3–8 (no importer left): T045–T048 in any order; **T049 (owner) blocks T050–T053**; T050 → T051 → T052 → T053.
- **Phase 10** needs the owner's agreement; each test needs its code (T054–T056 after T004–T006 and T047; T057–T059 after Phase 4; T060 after Phase 6); T061 after all pass.
- **Phase 11** last; T065 after T064.

Files edited by more than one task, in this order:
- `apps/web/messages/{he,en}.json`: T014 → T048.
- `TreatmentTypesPageClient.tsx`: T038 → T041 (→ T044 fixes).
- `ActionItemsTile.tsx`: T025 → T026.
- `DashboardPageClient.tsx`: T024 (→ T044).
- `packages/utils/src/dashboard/index.ts`: T004 → T047. `packages/utils/src/treatment-type/index.ts` and `format.ts`: T005 → T047. `treatmentTint.ts`: T005 only.
- `apps/web/src/app/[locale]/layout.tsx`: T051 → T052.
- `iconPaths.ts`: T013 only. `globals.css`: T051 only. `plum-crimson.css`: T050 only.

### Batches for the implementer (run one at a time, each followed by review)

| Batch | Tasks | Notes |
|---|---|---|
| A | T004–T007 | pure logic and the package build |
| B | T008–T018 | building blocks, messages, query key, invalidations, frame pieces |
| C | T019–T024 | US1 |
| D | T025–T032 | US2 (T027 touches 017's patient page: one effect) |
| E | T033–T038 | US3 |
| F | T039–T041 | US4 |
| G | T044 | fixes from the walks |
| H | T045–T048 | clean-up of replaced files and keys |
| I | T050–T052 | Heartwood removal (only after T049) |
| J | T054–T060 | tests, only with the owner's agreement (any subset the owner approves) |

The coordinator's tasks (`[COORD]`): T001–T003 before batch A; T049 is done (answers recorded 2026-12-13); T042 and T043 after F; T053 after I; T061 after J; T062–T066 at the end.

### Parallel examples

- Phase 2: T004, T005, T006 touch different subpaths; T008–T013 touch different blocks.
- Phase 3: T021, T022, T023.
- Phase 4: T027, T028, T029, T030, T031.
- Phase 5: T033, T034, T037; then T035 and T036.
- Phase 10: every Jest file.

The owner's coordinator rules run implementer batches one at a time. `[P]` marks independence inside a batch, not parallel agents.

## Implementation Strategy

- **MVP**: Phases 1–4. The dashboard is Plum & Crimson in every state with working attention buttons (FR-004 forbids shipping a mixed dashboard, so US1 alone is not shippable).
- **Increment 2**: Phases 5–6. Treatment types and its dialog.
- **Increment 3**: Phases 7–8 (walks and fixes).
- **Completion**: Phases 9–11. 018 is not done until the agreed tests are green and `pnpm turbo run build` succeeds (CLAUDE.md §7).

## Requirement coverage

| Requirement | Tasks |
|---|---|
| FR-001, SC-001 | T008–T013, T017–T041, T042–T044 |
| FR-002, SC-002 | global rules, contracts §6–§7, T019, T026, T038, T041 (same handlers and payloads), T015 (same keys) |
| FR-002a | T020 (next label), T025–T027 (attention buttons), T021/T024 (patients title), T028 (subtitle), T022 (bar), T031/T045 (revenue), T021 (no count-up), T039 (swatches), T040 (preview), T038 (switch toast), T041 (focus), T014 (wording), T023/T033 (titles) |
| FR-003, FR-005, SC-003 | T031, T045 (placeholder data, overlay, revenue charts deleted), T059 |
| FR-004 | Phase checkpoints; nothing ships between phases; T041 last dialog |
| FR-006 | T014, T038, T048, T066 |
| FR-007 | T018, T024 |
| FR-008 | T019 |
| FR-009 | T016, T019 |
| FR-010 | T004, T020 |
| FR-010a | T067, T072, T073, T074 |
| FR-011, SC-004a | T004, T020, T054, T059 |
| FR-012 | T021, T024 |
| FR-013 | T004, T022 |
| FR-014, SC-004a | T004, T016, T025, T026, T027, T056, T059 |
| FR-015 | T028 |
| FR-016 | T004, T013, T029 |
| FR-017 | T004, T030 |
| FR-018 | T031 |
| FR-019, SC-004 | T017, T020–T022, T025, T028–T032, T057, T058 |
| FR-020 | T020, T030, T021, T045 (useCountUp) |
| FR-021 | T033, T038 |
| FR-022 | T005, T034, T035, T038 |
| FR-023 | T008, T035, T036, T038 |
| FR-024 | T005, T037, T038 |
| FR-024a | T005, T041, T055 |
| FR-025, FR-026 | T005, T012, T041 |
| FR-027, FR-028, SC-005 | T005, T039, T041, T055, T060 |
| FR-029, SC-006 | T005, T040 |
| FR-030 | T041 |
| FR-031 | T018, T019, T020, T024, T042 |
| FR-032 | T036, T038, T042 |
| FR-033 | T041, T042 |
| FR-034 | T008, T009, T036, T042 |
| FR-035, FR-036, SC-007 | global rules, T043, T044 |
| FR-037, SC-008 | T043, T044 |
| FR-038 | T026, T039, T041, T043 |
| FR-039 | global rules, T008 |
| FR-040 | T023, T033 |
| FR-041, SC-009 | T001, contracts §4, T062 |
| FR-042 | T057, T058 |
| FR-043, SC-011 | T003, T045–T053 |
| FR-044, SC-012 | T055, T060, T061, T064, T065 |
| SC-010 | T002, T019/T026 (dialogs on demand), T052 (fonts), T063 |
