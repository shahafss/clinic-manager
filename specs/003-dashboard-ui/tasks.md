# Tasks: Dashboard UI (Heartwood "Bento" Redesign)

**Feature**: 003-dashboard-ui | **Source**: `specs/003-dashboard-ui/`
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

**Tests**: Per the project constitution (Principle V — Test-Backed Delivery):

- Pure utils (`packages/utils/src/dashboard/`) → Jest unit tests covering all edge cases (D10).
- Web flows (`apps/web`) → Cypress E2E specs: `dashboard.cy.ts`, `dashboard-quick-actions.cy.ts`, `dashboard-rtl-motion.cy.ts` + axe.
- No new API E2E (M8 owns those endpoints).
- No snapshot tests.

**Critical implementation rules (from user instructions)**:

1. No Git commands. No commits or branch switches.
2. "Constitutional rework": inline styles → CSS Modules (dynamic data-driven values only via `style={{ '--var': value }}`); one component per file; `useId()` for SSR-safe SVG gradient IDs.
3. Gap tiles (revenue, treatment-mix, birthdays, follow-ups, action items) ship hidden behind `enabledDashboardWidgets`; no fabricated numbers.
4. Author `SectionHead`, `ActionGroup`, `Legend` from their call sites as defined in `contracts/ui-components.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other tasks in the same phase (different files, no shared dependencies)
- **[Story]**: US1/US2/US3 — which user story

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Dashboard tokens, fonts, shared schemas, layout surgery.

- [x] T001 Create `apps/web/src/styles/dashboard.css` — paste the Heartwood palette from `design/clinic-tokens.css` (all `--canvas`, `--surface*`, `--ink*`, `--line*`, `--terra*`, `--sage*`, `--sand*`, `--clay`, `--gold*`, `--mist*`, `--r-*`, `--shadow-*` tokens; `--font-display`/`--font-ui` CSS vars as aliases for the `next/font` variables added in T002; `.cm-root`, `.cm-num`, `.cm-rise`, `.cm-fade`, `.cm-scroll`, `.cm-lift` helper classes; `@keyframes cm-rise`, `@keyframes cm-fade`, `@keyframes cm-draw`; full `prefers-reduced-motion` block covering all four animations)
- [x] T002 Add `BricolageGrotesque` and `HankenGrotesk` from `next/font/google` to `apps/web/src/app/[locale]/layout.tsx`: load each with `variable` option (`--font-display` and `--font-ui`), `subsets: ['latin', 'latin-ext']`, `display: 'swap'`; append both `.variable` class names to `<body className>`; import `apps/web/src/styles/dashboard.css` in that layout so the tokens file is globally available
- [x] T003 Move `<SiteHeader />` from `apps/web/src/app/[locale]/layout.tsx` to `apps/web/src/app/[locale]/(marketing)/layout.tsx` (marketing group gets the SiteHeader; the authenticated app subtree will use DashboardTopNav for its own navigation — this prevents a double-nav on the dashboard route); convert `apps/web/src/app/[locale]/(app)/layout.tsx` from `'use client'` to a server-compatible pass-through (remove the directive, keep the `{ children }` passthrough body)
- [x] T004 Create `packages/shared/src/schemas/dashboard.ts` — define three Zod schemas: `dashboardMetricsResponseSchema` (`{ activePatients, appointmentsThisWeek, appointmentsThisMonth, soapNotesThisMonth }` — all `z.number().int().nonnegative()`), `dashboardAgendaResponseSchema` (`{ date: z.string(), items: z.array(agendaItemSchema) }` where `agendaItemSchema` has `id`, `startsAt`, `endsAt` as ISO strings, `status` as the `AppointmentStatus` enum union from `packages/shared/src/schemas/appointment.ts`, `patient: { id, firstName, lastName }`, `treatmentType: { name, color }`), and `dashboardActivityResponseSchema` (`{ items: z.array(activityItemSchema) }` where `activityItemSchema` is a discriminated union on `type: 'patient_added' | 'soap_note_created'`); export inferred types `DashboardMetrics`, `DashboardAgenda`, `AgendaItem`, `DashboardActivity`, `ActivityItem`
- [x] T005 Export the new dashboard schemas from `packages/shared/src/schemas/index.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Pure utils with tests, atoms, charts, data hooks, and per-widget skeletons. All must be complete before any tile work begins.

**⚠️ CRITICAL**: No user-story tile work can begin until this phase is complete.

### Pure Utils — Tests (write first, ensure they fail before implementations)

- [x] T006 [P] Create `packages/utils/src/dashboard/chartGeometry.test.ts` — test `sparklinePoints` (single data point, all-equal/flat line, normal multi-point); `sparklinePath` (roundtrip from points to SVG path string); `donutSegments` (zero total returns empty array, single segment fills full circle, multiple segments sum to circumference within gap tolerance); `progressFraction` (value > max clamps to 1, value = 0, value = max); `splitBarPercents` (zero total returns all-zero array, normal split sums to 100, single-element)
- [x] T007 [P] Create `packages/utils/src/dashboard/appointmentStatusToChip.test.ts` — test every member of the `AppointmentStatus` union maps to `{ tone, labelKey }` with the correct values; CANCELLED and NO_SHOW return a designated "excluded" or fallback mapping (they should not reach the agenda, but the function must be total)
- [x] T008 [P] Create `packages/utils/src/dashboard/initials.test.ts` — test `initials(firstName, lastName)`: two-word name → first chars uppercased; first name only → single char; empty strings → '?'; whitespace-only strings → '?'; non-Latin characters preserved
- [x] T009 [P] Create `packages/utils/src/dashboard/minutesBetween.test.ts` — test same ISO strings → 0; 60-minute span → 60; end < start → negative (or throw, document the contract); non-ISO strings handled
- [x] T010 [P] Create `packages/utils/src/dashboard/countUpValue.test.ts` — test `easeOutCubic(0)` = 0, `easeOutCubic(1)` = 1, midpoint between 0 and 1, value monotonically increasing; test `countUpAt(target, elapsed, duration)` clamps to target when elapsed ≥ duration, returns 0 at elapsed = 0

### Pure Utils — Implementations

- [x] T011 [P] Create `packages/utils/src/dashboard/chartGeometry.ts` — implement: `sparklinePoints(data: number[], width: number, height: number, pad: number): { x: number; y: number }[]` (map each datum to SVG coords; handle single-point and flat-line cases by treating span as 1); `sparklinePath(points: { x: number; y: number }[]): string` (M + L SVG path string); `donutSegments(values: number[], gap: number, circumference: number): { dash: number; offset: number }[]` (return strokeDasharray dash and strokeDashoffset for each segment in order; handle zero total by returning array of zeros); `progressFraction(value: number, max: number): number` (clamped to [0, 1]); `splitBarPercents(values: number[]): number[]` (percentage widths summing to 100; zero total → all zeros)
- [x] T012 [P] Create `packages/utils/src/dashboard/appointmentStatusToChip.ts` — import `AppointmentStatus` from `@clinic/shared`; export `ChipTone = 'neutral' | 'confirmed' | 'done' | 'alert'`; export `appointmentStatusToChip(status: AppointmentStatus): { tone: ChipTone; labelKey: string }` with mapping: `SCHEDULED → { tone: 'neutral', labelKey: 'dashboard.agenda.status.scheduled' }`, `CONFIRMED → { tone: 'confirmed', labelKey: 'dashboard.agenda.status.confirmed' }`, `COMPLETED → { tone: 'done', labelKey: 'dashboard.agenda.status.completed' }`, `CANCELLED → { tone: 'alert', labelKey: 'dashboard.agenda.status.cancelled' }`, `NO_SHOW → { tone: 'alert', labelKey: 'dashboard.agenda.status.noShow' }` (CANCELLED/NO_SHOW excluded from agenda by the endpoint, but the function is total)
- [x] T013 [P] Create `packages/utils/src/dashboard/initials.ts` — export `initials(firstName: string, lastName: string): string` returning the uppercased first character of each non-empty trimmed word, concatenated (up to 2 chars); empty both → '?'; single name → single char
- [x] T014 [P] Create `packages/utils/src/dashboard/minutesBetween.ts` — export `minutesBetween(start: string, end: string): number` parsing ISO date strings and returning `(Date(end) - Date(start)) / 60_000`; export `formatDuration(minutes: number): string` returning `'${h}h ${m}m'` or `'${m}m'`
- [x] T015 [P] Create `packages/utils/src/dashboard/countUpValue.ts` — export `easeOutCubic(t: number): number` = `1 - (1 - t) ** 3`; export `countUpAt(target: number, elapsedMs: number, durationMs: number): number` = `target * easeOutCubic(Math.min(1, elapsedMs / durationMs))`; these are pure math helpers consumed by `useCountUp` in the web app
- [x] T016 Create `packages/utils/src/dashboard/index.ts` barrel exporting everything from T011–T015; update `packages/utils/src/index.ts` to re-export `* from './dashboard'`

### Atoms

- [x] T017 [P] Create `apps/web/src/features/dashboard/atoms/Icon.tsx` — define `IconName` as a string-literal union of all keys in the path table (grid, calendar, users, leaf, plus, userplus, receipt, search, bell, clock, cake, note, chevron, arrowUp, arrowDown, check, dots, refresh, pulse, sun); prop contract: `{ name: IconName; size?: number; stroke?: number; title?: string; 'aria-hidden'?: boolean }`; render an `<svg>` with the path; decorative icons set `aria-hidden="true"`, meaningful ones render a `<title>`; no inline `style` — use `Icon.module.css` for `display: block; flex-shrink: 0`
- [x] T018 [P] Create `apps/web/src/features/dashboard/atoms/Avatar.tsx` — prop contract: `{ initials: string; color?: string; size?: number; ring?: boolean }`; move all visual styling to `Avatar.module.css`; use CSS custom properties `--avatar-color` and `--avatar-size` passed via `style={{ '--avatar-color': color, '--avatar-size': size + 'px' }}` (dynamic data → CSS var; static design → module CSS)
- [x] T019 [P] Create `apps/web/src/features/dashboard/atoms/Delta.tsx` — prop contract: `{ value: number; suffix?: string }`; renders nothing when `value` is `undefined` (gap KPIs); `value >= 0` → sage color + arrowUp icon; `value < 0` → terra color + arrowDown icon; all colors and sizing in `Delta.module.css`
- [x] T020 [P] Create `apps/web/src/features/dashboard/atoms/StatusChip.tsx` — prop contract: `{ status: AppointmentStatus }`; call `appointmentStatusToChip(status)` to get `{ tone, labelKey }`; render `useTranslations('dashboard')(labelKey)` inside the chip; apply `.chip--${tone}` CSS module modifier class for color; no inline colors; co-locate `StatusChip.module.css`

### Charts (all SSR-safe: `useId()`, pure geometry, `useEffect`-guarded animations)

- [x] T021 [P] Create `apps/web/src/features/dashboard/components/charts/Sparkline.tsx` — prop contract per `contracts/ui-components.md`; gradient `id` from `useId()` (never `Math.random()`); points from `sparklinePoints` util imported from `@clinic/utils`; path from `sparklinePath`; draw animation (`strokeDashoffset → 0`) applied in `useEffect` (client-only) and gated by `window.matchMedia('(prefers-reduced-motion: reduce)').matches`; `getTotalLength()` read in the same `useEffect` only; area fill opacity toggled in effect; all colors/geometry in `Sparkline.module.css` except the `d` attribute (SVG path string, must be inline) and the gradient stop color (CSS var passed via `style={{ '--spark-color': color }}`); export `titleKey?: string` prop for an SVG `<title>` (accessibility)
- [x] T022 [P] Create `apps/web/src/features/dashboard/components/charts/Donut.tsx` — prop contract per `contracts/ui-components.md`; use `donutSegments` from `@clinic/utils` for `strokeDasharray`/`strokeDashoffset`; animate via `useState(false)` + `useEffect` delayed `setOn(true)`, gated by reduced-motion; `cssVar`/`getComputedStyle` MUST NOT be called during render — pass colors as literal tokens from props; `<title>` per segment for screen readers; center children via absolute positioning (CSS module); `Donut.module.css`
- [x] T023 [P] Create `apps/web/src/features/dashboard/components/charts/ProgressRing.tsx` — prop contract per `contracts/ui-components.md`; fraction via `progressFraction` util; same SSR-safe animate pattern as Donut; `ProgressRing.module.css`
- [x] T024 [P] Create `apps/web/src/features/dashboard/components/charts/SplitBar.tsx` — prop contract per `contracts/ui-components.md`; widths via `splitBarPercents`; widths passed as CSS custom property `--bar-width` per segment (dynamic); animate width `0% → N%` in `useEffect` gated by reduced-motion; `SplitBar.module.css`

### Data Hooks

- [x] T025 [P] Create `apps/web/src/features/dashboard/hooks/useCountUp.ts` — `useCountUp(target: number, options?: { duration?: number; decimals?: number; delay?: number }): string`; check `window.matchMedia('(prefers-reduced-motion: reduce)').matches` at hook init; if reduced-motion → immediately return `target.toLocaleString()`; otherwise use `requestAnimationFrame` + `countUpAt` util for the easing ticker; safety timeout to force final value; clean up on unmount; use `'en-US'` (or locale-aware formatter via `useFormatter` from `next-intl`) for the final localized string
- [x] T026 [P] Create `apps/web/src/features/dashboard/hooks/useDashboardMetrics.ts` — `useQuery` against `GET /api/dashboard/metrics`; parse response through `dashboardMetricsResponseSchema` from `@clinic/shared`; on parse failure route to error state (not thrown render); return `{ data: DashboardMetrics | undefined; isPending; isError; refetch }`
- [x] T027 [P] Create `apps/web/src/features/dashboard/hooks/useDashboardAgenda.ts` — `useQuery` against `GET /api/dashboard/agenda?date=<YYYY-MM-DD>` (today's date as default); parse through `dashboardAgendaResponseSchema`; return `{ data: DashboardAgenda | undefined; isPending; isError; refetch }`
- [x] T028 [P] Create `apps/web/src/features/dashboard/hooks/useDashboardActivity.ts` — `useQuery` against `GET /api/dashboard/activity?limit=20`; parse through `dashboardActivityResponseSchema`; return `{ data: DashboardActivity | undefined; isPending; isError; refetch }`

### Skeletons

- [x] T029 [P] Create `apps/web/src/features/dashboard/skeletons/KpiTileSkeleton.tsx` + `KpiTileSkeleton.module.css` — animated shimmer placeholder matching the KPI tile layout (kicker bar, large number block, optional secondary line); `aria-busy="true"` on the container
- [x] T030 [P] Create `apps/web/src/features/dashboard/skeletons/AgendaTileSkeleton.tsx` + `AgendaTileSkeleton.module.css` — animated shimmer list of ~5 agenda row-shaped blocks with avatar circle, time bar, name/type bars, and status pill; `aria-busy="true"` on container

**Checkpoint**: Foundational complete — US1, US2, US3 phases can now begin.

---

## Phase 3: User Story 1 — Glanceable Clinical Control Center (Priority: P1) 🎯 MVP

**Goal**: The practitioner lands on `/dashboard` and sees the greeting hero, today's agenda, and live headline KPI counts — each with its own skeleton, error/retry, and empty state.

**Independent Test**: Sign in as a practitioner with seeded appointments; confirm (1) hero greeting renders with today's date; (2) "Today's Snapshot" lists appointments in time order with status chips; (3) Active Patients and Treatments KPI tiles show live counts with skeletons on slow load; (4) killing one widget's endpoint shows only that widget's retry — siblings are unaffected; (5) gap tiles are hidden (no fabricated numbers).

### Implementation for User Story 1

- [x] T031 [P] [US1] Create `apps/web/src/features/dashboard/components/SectionHead.tsx` + `SectionHead.module.css` — prop contract: `{ titleKey: string; subKey?: string; icon: IconName; actionKey?: string; onAction?: () => void }`; renders tile header with display-font title (`.cm-num` class from `dashboard.css`), optional subtitle, leading `<Icon>`, optional trailing text `<button>` for the action; all text via `useTranslations('dashboard')(key)`; no data fetching; no inline styles
- [x] T032 [P] [US1] Create `apps/web/src/features/dashboard/components/Legend.tsx` + `Legend.module.css` — prop contract: `{ items: { color: string; labelKey: string; value: number | string }[] }`; renders a row per item: color swatch (`border-radius: 3px`, color via `--legend-color` CSS var), translated label, and value; pure presentational
- [x] T033 [US1] Create `apps/web/src/features/dashboard/components/AgendaRow.tsx` + `AgendaRow.module.css` — prop contract: `{ vm: AgendaRowVM }` where `AgendaRowVM` is the shaped view-model; render: time column (`.cm-num`), vertical accent stripe (color via `--accent-color` CSS var), `<Avatar>`, patient name + treatment/room, `<StatusChip>`; hover state via CSS `:hover` (not JS onMouseEnter); accent color from `vm.accentColor` passed as `style={{ '--accent-color': vm.accentColor }}`; shape `AgendaItem` → `AgendaRowVM` inside `AgendaTile.tsx` using `minutesBetween`, `initials`, `appointmentStatusToChip` from `@clinic/utils`
- [x] T034 [US1] Create `apps/web/src/features/dashboard/components/AgendaTile.tsx` + `AgendaTile.module.css` — call `useDashboardAgenda`; render `<AgendaTileSkeleton>` while `isPending`; render inline error message + retry `<button>` on `isError` (only this tile affected — FR-104); render a calm empty state paragraph when `items` is empty; on success, filter out `CANCELLED`/`NO_SHOW` items, sort by `startsAt`, map to `AgendaRowVM[]`, render `<SectionHead>` + scrollable `<AgendaRow>` list (`.cm-scroll` class for the scroll container)
- [x] T035 [US1] Create `apps/web/src/features/dashboard/components/KpiTile.tsx` + `KpiTile.module.css` — prop contract: `{ widget: 'activePatients' | 'treatments' }`; call `useDashboardMetrics`; derive `KpiTileVM` (per `data-model.md`) from response — `activePatients` tile: `value = metrics.activePatients`, no delta, no sparkline (gap); `treatments` tile: `value = metrics.appointmentsThisWeek`, `secondary = { value: metrics.appointmentsThisMonth }`, no delta/sparkline (gap); render `<KpiTileSkeleton>` while `isPending`; inline error/retry on `isError`; on success render kicker label, count (via `useCountUp`), and optional secondary; delta pill hidden when undefined
- [x] T036 [P] [US1] Create `apps/web/src/features/dashboard/widgetConfig.ts` — export `DashboardWidgetKey = 'agenda' | 'activePatients' | 'treatments' | 'treatmentMix' | 'revenue' | 'birthdays' | 'followups' | 'actionItems' | 'activity'` (string literal union); export `enabledDashboardWidgets: ReadonlySet<DashboardWidgetKey>` initialized with only the backed widgets (`'agenda'`, `'activePatients'`, `'treatments'`); gap tiles excluded from this set so the bento grid hides them (FR-110)
- [x] T037 [P] [US1] Create gap tile: `apps/web/src/features/dashboard/components/TreatmentMixTile.tsx` + `TreatmentMixTile.module.css` — prop contract: `{}` (no data props); renders a fully-styled shell with `<SectionHead titleKey="dashboard.treatmentMix.title" ...>`, the `<Donut>` placeholder with zero-value segments, `<Legend>` with empty items, and a "coming soon" i18n label rendered only if the tile is visible; this component exists but is excluded from the grid via `enabledDashboardWidgets`
- [x] T038 [P] [US1] Create gap tile: `apps/web/src/features/dashboard/components/RevenueTile.tsx` + `RevenueTile.module.css` — styled shell with `<ProgressRing>` (value=0, max=1) and `<Sparkline>` (data=[0]), "coming soon" label; excluded from grid
- [x] T039 [P] [US1] Create gap components: `apps/web/src/features/dashboard/components/ActionGroup.tsx` + `ActionGroup.module.css` (prop contract from `contracts/ui-components.md`: `{ labelKey, tone, count, items: ActionGroupItem[] }`; renders labelled count header + list of rows with avatar, primary/meta text, CTA button) and `apps/web/src/features/dashboard/components/ActionItemsTile.tsx` + `ActionItemsTile.module.css` (composes two `<ActionGroup>` instances for SOAP/schedule gaps; excluded from grid)
- [x] T040 [P] [US1] Create gap tiles: `apps/web/src/features/dashboard/components/BirthdaysTile.tsx` + `BirthdaysTile.module.css` and `apps/web/src/features/dashboard/components/FollowupsTile.tsx` + `FollowupsTile.module.css` — both are styled shells with `<SectionHead>` and an empty list state; excluded from grid

**Checkpoint**: User Story 1 fully functional — the bento grid renders with live agenda + KPI data; all gap tiles hidden.

---

## Phase 4: User Story 2 — Quick Actions to Most-Used Flows (Priority: P2)

**Goal**: The practitioner can navigate directly to New Appointment, Add Patient, and the main nav destinations from the dashboard.

**Independent Test**: Click each quick-action button and each nav item; assert the URL changes to the expected route (`/[locale]/calendar`, `/[locale]/patients/new`, etc.).

### Implementation for User Story 2

- [x] T041 [P] [US2] Create `apps/web/src/features/dashboard/components/QuickActionButton.tsx` + `QuickActionButton.module.css` — prop contract: `{ icon: IconName; labelKey: string; href: string; primary?: boolean }`; renders a Next.js `<Link>` styled as a pill button; primary variant: terra background, white text, shadow; secondary variant: semi-opaque background, clay text, outlined border; hover lift via `.cm-lift` class; all colors in module CSS; no inline styles except `className`
- [x] T042 [US2] Create `apps/web/src/features/dashboard/components/DashboardTopNav.tsx` + `DashboardTopNav.module.css` — renders: brand mark (terra `<Icon name="leaf">` + clinic name from `useCurrentUser` hook); nav `<ul>` of nav items (Dashboard → `/[locale]/dashboard`, Calendar → `/[locale]/calendar`, Patients → `/[locale]/patients`, Treatment Types → `/[locale]/treatment-types`); active item determined by `usePathname()`; search input (decorative placeholder, non-functional in 003 scope — uses `aria-label`); bell `<button>` (non-functional notification placeholder); user avatar + name + role from `useCurrentUser`; hover states via CSS `:hover`/`:focus-visible` (not JS onMouseEnter); full keyboard operability and visible focus ring; all text through `useTranslations('dashboard')`; RTL-safe: use `margin-inline-start: auto` for the right-side cluster
- [x] T043 [US2] Create `apps/web/src/features/dashboard/components/DashboardHero.tsx` + `DashboardHero.module.css` — renders the greeting band: weekday + date from `useNow()` / `useFormatter()` (next-intl); greeting string with user's name from `useCurrentUser`; hero summary count (agenda item count from `useDashboardAgenda`); quick actions row using `<QuickActionButton>` components (New Appointment → `/[locale]/calendar`, Add Patient → `/[locale]/patients/new`; Generate Invoice action hidden since M10 doesn't exist — check `enabledDashboardWidgets` or simply omit); decorative radial gradient blob via CSS `background` (not inline style); the revenue feature panel in the hero is a gap/placeholder — render `null` or a styled empty panel since revenue data is not available (FR-110, D1)
- [x] T044 [US2] Create `apps/web/src/features/dashboard/DashboardPageClient.tsx` + `DashboardPageClient.module.css` — `'use client'`; composes the full bento layout: `<DashboardTopNav>` as `<header>`, scrollable body with `<DashboardHero>` and the bento grid; bento grid uses CSS Grid with `grid-template-areas` matching the design (`"snap snap snap snap snap snap mix mix mix act act act"` / `"trt trt trt pat pat pat bday bday bday foll foll foll"`); conditionally render each gap tile only if `enabledDashboardWidgets.has(widgetKey)` — excluded tiles are not rendered at all (the grid collapses gracefully); `<AgendaTile>`, two `<KpiTile>` instances always rendered; gap tiles (`TreatmentMixTile`, `RevenueTile`, `ActionItemsTile`, `BirthdaysTile`, `FollowupsTile`) rendered only when enabled
- [x] T045 [US2] Convert `apps/web/src/app/[locale]/(app)/dashboard/page.tsx` to a thin Server Component: remove `'use client'`; export `metadata = { title: 'Dashboard' }`; render `<DashboardPageClient />` as the only JSX; import `DashboardPageClient` from `@/features/dashboard/DashboardPageClient`

**Checkpoint**: User Story 2 complete — nav and quick actions navigate to expected routes; all US1 backed data still visible.

---

## Phase 4.1: Hotfixes (UI/UX Consolidation)

**Purpose**: Post-assembly UX adjustments requested after browser review — global
header consolidation, full bento reveal with honest placeholders, and mobile
responsiveness.

- [x] T046.1 Global header consolidation — created `apps/web/src/components/AppHeader/AppHeader.tsx` (+ `.module.css`) as a single auth-aware global header replacing both the old `SiteHeader` and the dashboard-scoped `DashboardTopNav`. Mounted in the root `apps/web/src/app/[locale]/layout.tsx`; removed from `(marketing)/layout.tsx` and `DashboardPageClient`. Ported the language toggle (`LanguageSwitcher`), the avatar `UserMenu` dropdown, and the functional `GlobalPatientSearch`. Moved `MobileNavDrawer` into the `AppHeader/` folder and made it auth-aware (app nav vs marketing nav). Deleted `components/SiteHeader/SiteHeader.tsx` + `.module.css` and `features/dashboard/components/DashboardTopNav.tsx` + `.module.css`. Added `menu`/`close` icons to the `Icon` atom.
- [x] T046.2 Reveal gap tiles — enabled all widgets in `widgetConfig.ts` (`enabledDashboardWidgets`), added `placeholderDashboardWidgets`, and created `placeholderData.ts` (static design sample data mirroring the handoff) + `ComingSoonOverlay.tsx` (+ `.module.css`). Populated `TreatmentMixTile`, `RevenueTile`, `ActionItemsTile`, `BirthdaysTile`, `FollowupsTile` with placeholder content behind the "Coming Soon" overlay (no fabricated live data). Added the required i18n keys to `en.json`/`he.json`.
- [x] T046.3 Reveal Monthly Revenue in hero — added the revenue feature panel to `DashboardHero` (two-column split layout, gated by `enabledDashboardWidgets.has('revenue')`), using placeholder revenue data behind the "Coming Soon" overlay.
- [x] T046.4 Mobile responsiveness — added responsive breakpoints to `AppHeader.module.css` (≤900px collapses nav/search/bell/lang into the hamburger drawer), `DashboardHero.module.css` (≤900px single column), and confirmed `DashboardPageClient.module.css` collapses the bento to a single column (≤1024px).

**Checkpoint**: Hotfixes complete — one global header app-wide; full bento grid + hero revenue visible with honest "Coming Soon" placeholders; responsive on mobile. Typecheck + production build green.

---

## Phase 4.2: Hotfixes Part 2 (Manual-QA Follow-ups)

**Purpose**: Fixes from a second manual-QA pass — brand mark, search, in-place
appointment creation, and a time-aware greeting.

- [x] T046.5 Logo revert — `AppHeader` now renders the Heartwood dashboard brand mark (terra rounded-square `leaf` `Icon` + `dashboard.brand` wordmark, linked to `/`) instead of the old `SiteHeader` `Logo`. Preserved `data-testid="logo-slot"`/`logo`. Added `.brandLink`/`.brandMark`/`.brandName` styles.
- [x] T046.6 Global Patient Search — verified end-to-end: brought up the API + seeded DB and confirmed `GET /patients?q=…` returns matches (`q=ali`/`q=co` → "Alice Cohen"); the frontend `GlobalPatientSearch` query/`select`/debounce path is correct. (Resolved on the maintainer's side.)
- [x] T046.7 New Appointment modal integration — the hero "New Appointment" quick action no longer navigates. `QuickActionButton` now supports an `onClick` (renders a `<button>`) in addition to `href` (renders a `<Link>`). `DashboardHero` opens the same `AppointmentModal` (create mode) used by the Calendar page, wired to `useCreateAppointment`; the modal is rendered as a sibling of the hero `<section>` (which has `overflow:hidden` + a `cm-rise` transform) so its fixed overlay isn't clipped.
- [x] T046.8 Time-based dynamic greeting — added the pure `greetingPeriod(date)` util (+ Jest tests, 06/12/17/21 boundaries) in `packages/utils/src/dashboard/`. `DashboardHero` selects morning/afternoon/evening/night greeting from `useNow()`. Added `hero.greeting{Morning,Afternoon,Evening,Night}` keys to `en.json`/`he.json` (replacing the single `hero.greeting`).

**Checkpoint**: Part-2 hotfixes complete. Typecheck + production build green; util tests 54/54.

---

## Phase 5: User Story 3 — Faithful, Accessible, Localized Visual System (Priority: P2)

**Goal**: Dashboard matches the Heartwood design while passing the accessibility, i18n/RTL, and reduced-motion commitments.

**Independent Test**: Toggle `prefers-reduced-motion` → no animation plays; switch to `he` locale → layout mirrors RTL, all labels are localized; run axe → no serious violations; keyboard through every interactive element.

### Tests (write before implementing US3 polish tasks)

- [x] T046 [P] [US3] Write `apps/web/cypress/e2e/dashboard.cy.ts` — sign in as seed practitioner; assert bento layout renders (DashboardTopNav, hero band, bento grid); intercept `GET /api/dashboard/agenda` with a 1000ms delay → assert `AgendaTileSkeleton` is visible during delay, appointments list appears after; intercept `GET /api/dashboard/metrics` with `statusCode: 500` → assert only KPI tile shows inline error + retry button, agenda tile still renders its data; intercept `GET /api/dashboard/agenda` returning `{ date: ..., items: [] }` → assert calm empty state renders (no error); run `cy.injectAxe()` + `cy.checkA11y()` with no serious violations
- [x] T047 [P] [US3] Write `apps/web/cypress/e2e/dashboard-quick-actions.cy.ts` — sign in; click each `DashboardTopNav` nav item and assert `cy.url()` changes to the expected route; click "New Appointment" quick action → assert navigation to calendar; click "Add Patient" → assert navigation to patients/new; assert the active nav item has the active visual indicator (aria-current or CSS class)
- [x] T048 [P] [US3] Write `apps/web/cypress/e2e/dashboard-rtl-motion.cy.ts` — sign in with `he` locale (visit `/he/dashboard`); assert `document.documentElement.dir` is `'rtl'`; assert at least one translated label in the DashboardTopNav is in Hebrew; enable `prefers-reduced-motion: reduce` via `cy.emulateMedia({ reducedMotion: 'reduce' })`; assert `.cm-rise` elements are visible in final position (not opacity: 0)

### Implementation for User Story 3

- [x] T049 [P] [US3] Add dashboard translation keys to `apps/web/messages/en.json` and `apps/web/messages/he.json` — add a top-level `"dashboard"` object with keys for: nav items (dashboard, calendar, patients, treatmentTypes); hero (greeting, todaySummary); agenda tile (title, subtitle, viewCalendar, empty, errorRetry, status.scheduled/confirmed/completed/cancelled/noShow); KPI tiles (activePatients.title, treatments.title, treatments.secondary, loading, errorRetry); section heads (treatmentMix.title, revenue.title, actionItems.title, birthdays.title, followups.title, followups.sub); quick actions (newAppointment, addPatient); search placeholder; bell label; gap placeholder ("coming soon" if tiles are ever shown)
- [x] T050 [US3] Wire all dashboard string literals to `useTranslations('dashboard')` — audit every `.tsx` file added in Phases 3–4 and replace any hardcoded English strings with `t('key')` calls; route all date/number rendering through `useFormatter()` from `next-intl` (dates in hero, times in AgendaRow, counts in KpiTile)
- [x] T051 [P] [US3] Audit all `*.module.css` files added in this feature for physical directional properties (`left`, `right`, `margin-left`, `margin-right`, `padding-left`, `padding-right`, `text-align: left/right`, `border-left`, `border-right`); replace each with its logical-property equivalent (`inline-start`, `inline-end`, `margin-inline-start`, etc.) to ensure correct RTL mirroring (FR-107)
- [x] T052 [P] [US3] Verify `apps/web/src/styles/dashboard.css` `prefers-reduced-motion` block covers all four animation sources: (1) `.cm-rise`/`.cm-fade` entrance keyframes (already in design tokens — verify they have `animation: none !important`); (2) SVG `cm-draw` sparkline keyframe; (3) `stroke-dashoffset` CSS transitions on Donut/ProgressRing circles; (4) SplitBar `width` transitions; add `@media (prefers-reduced-motion: reduce)` rules to suppress each if not already covered

### Extended test coverage (Phases 4.3 / 4.4)

- [x] T048.1 Write `apps/web/cypress/e2e/dashboard-navigation.cy.ts` — asserts the global `NavigationProgress` bar (`#nprogress`) appears during a delayed client navigation, and that the dashboard `loading.tsx` Suspense boundary (`[aria-label="Loading dashboard"]`) becomes visible during a delayed RSC navigation, then resolves to the live grid. Uses `cy.intercept` with `res.setDelay`.

### Broken-spec repairs (header consolidation fallout)

- [x] T048.2 Rewrote `apps/web/cypress/e2e/site-header-v2.cy.ts` for the new `AppHeader` (guest brand + nav + chip-pair LanguageSwitcher + sign-in; RTL mirroring; mobile hamburger + drawer; removed the obsolete guest search-pill assertions). Verified the other header-touching specs (`marketing-homepage`, `global-header`, `routing-flattening`, `language-switch`, `locale-persistence`, `smoke`, `global-401-redirect`) still pass against `AppHeader` — they rely only on preserved test-ids (`site-header`, `logo`, `user-avatar`, `user-menu`, `signin-cta`, `language-switcher-chip-*`) and text.
- [x] T048.3 Added test hooks: `data-testid`s on agenda/KPI tiles, skeletons, error/retry controls, hero, grid, quick actions (`qa-*`), and `AppHeader` nav links (`appnav-*`); centralised dashboard E2E fixtures + auth in `cypress/support/dashboardHelpers.ts`.

**Checkpoint**: US3 complete — fixed + new Cypress specs green; i18n/RTL/reduced-motion audits clean.

---

## Phase N: Polish & Definition of Done

**Purpose**: Mandatory gates in order — typecheck, unit tests, Cypress, production build.

- [x] T053 `pnpm turbo run typecheck` — **0 errors** (app + cypress tsconfig). No `any`, no casts; `IconName`/`DashboardWidgetKey` literal unions intact; one i18n finding fixed (`KpiTile` `toLocaleString` → `useFormatter().number`).
- [x] T054 `pnpm --filter @clinic/utils test` — **220/220 green** (incl. the 6 dashboard util suites: chartGeometry, appointmentStatusToChip, initials, minutesBetween, countUpValue, greeting).
- [x] T055 Dashboard Cypress flows green via an isolated `NODE_ENV=test` stack (test API + `clinic_test` DB + web): `dashboard.cy.ts` 6/6, `dashboard-quick-actions.cy.ts` 6/6, `dashboard-rtl-motion.cy.ts` 3/3, `dashboard-navigation.cy.ts` 2/2, `site-header-v2.cy.ts` 8/8.
- [x] T056 `pnpm turbo run build` — production build **succeeds**; `/[locale]/dashboard` prerenders for `/he` + `/en`; no server/client boundary or `node:` bundling errors.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately; T001–T003 are independent, T004–T005 depend on `appointment.ts` schema
- **Foundational (Phase 2)**: Depends on Phase 1 — T006–T010 (tests) can start after T004; T011–T016 (util implementations) after tests exist; T017–T020 (atoms) after T016; T021–T024 (charts) after T016 + T011; T025 (useCountUp) after T015; T026–T028 (hooks) after T004; T029–T030 (skeletons) are independent within phase
- **US1 (Phase 3)**: All Foundational tasks complete — T031–T032 are independent; T033 needs T013/T014/T012; T034 needs T033+T030+T027; T035 needs T029+T026+T025; T036 is standalone; T037–T040 need T031+T032
- **US2 (Phase 4)**: Foundational complete; T041 independent; T042 needs T041; T043 needs T041+T042; T044 needs T031–T040+T043; T045 needs T044
- **US3 (Phase 5)**: T046–T048 (Cypress specs) can be written any time after Phase 1; T049 (i18n keys) should come before T050 (wiring); T051–T052 can run in parallel after respective components exist
- **Polish (Phase N)**: All prior phases complete

### User Story Dependencies

- **US1 (P1)**: Can start after Foundational — no dependency on US2 or US3
- **US2 (P2)**: Can start after Foundational — no dependency on US3; depends on US1 components being available for composition (T044 composes US1 tiles)
- **US3 (P2)**: Quality gate on US1+US2; Cypress tests (T046–T048) can be written early but fully pass only after US1+US2 are wired

### Parallel Opportunities

All tasks marked `[P]` within the same phase can run in parallel:

- T006–T010 (util tests) — all parallel
- T011–T016 (util implementations) — all parallel after tests
- T017–T020 (atoms) — all parallel
- T021–T024 (charts) — all parallel
- T025–T030 (hooks + skeletons) — all parallel
- T031–T032 (SectionHead + Legend) — parallel
- T037–T040 (gap tiles) — parallel
- T046–T048 (Cypress specs) — parallel
- T051–T052 (RTL audit + motion audit) — parallel

---

## Parallel Example: Foundational Phase

```bash
# Run all util tests in parallel (after T004):
Task: T006 — chartGeometry.test.ts
Task: T007 — appointmentStatusToChip.test.ts
Task: T008 — initials.test.ts
Task: T009 — minutesBetween.test.ts
Task: T010 — countUpValue.test.ts

# Then run all implementations in parallel (after tests exist):
Task: T011 — chartGeometry.ts
Task: T012 — appointmentStatusToChip.ts
Task: T013 — initials.ts
Task: T014 — minutesBetween.ts
Task: T015 — countUpValue.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup — T001–T005)
2. Complete Phase 2 Foundational (T006–T030) — blocks everything
3. Complete Phase 3 (US1 — T031–T040)
4. **STOP and VALIDATE**: hero + agenda + KPI tiles render with live M8 data; gap tiles hidden; no fabricated numbers
5. Run `pnpm turbo run typecheck` + `pnpm --filter @clinic/utils test` as a smoke check

### Incremental Delivery

1. Phase 1 + Phase 2 → Foundation ready
2. Phase 3 (US1) → Live clinical control center (MVP!)
3. Phase 4 (US2) → Full navigation + quick actions
4. Phase 5 (US3) → i18n/RTL/a11y/reduced-motion quality gate
5. Phase N → All three Definition-of-Done gates green → **feature complete**

---

## Notes

- `[P]` tasks target different files with no in-flight dependencies — safe to run in parallel
- Write Cypress specs (T046–T048) early; they serve as acceptance criteria for US1–US3
- `enabledDashboardWidgets` is the single source of truth for which tiles render — do not add conditional logic inside individual tile components; check the set in `DashboardPageClient.tsx` before rendering
- Every dynamic, data-driven value (SVG path `d`, gradient stop color, accent color, animation delay, bar width) is passed as a CSS custom property via `style={{ '--var': value }}` and consumed in the module CSS — this is the only permitted use of inline `style` (D2 from research.md)
- `useId()` is the only permitted way to generate SVG element IDs (Sparkline gradient, Donut segment titles); `Math.random()` is forbidden (D6)
- Run `pnpm turbo run build` as the final gate — it is the only gate that catches server/client boundary and bundling errors (CLAUDE.md §7 Definition of Done)

---

## Phase 5.1 — Auth & Security Audit (Zombie Auth Fix)

**Trigger**: Mobile browsers suspend tabs; in-memory `access_token` becomes stale while `is_logged_in` + `refresh_token` cookies remain. UI loads the dashboard but the header shows "guest" because the stale token is never refreshed before `/auth/me` is called.

### Findings

| Area                              | Finding                                                                                                                                                                | Status           |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Frontend `fetchCurrentUser`       | Bug: on `/auth/me` 401 with stale in-memory token, clears state but does **not** retry with a fresh token — root cause of the guest-header zombie state                | **Fixed**        |
| Frontend `fetchWithAuth`          | Already correct: nulls token → calls `refreshAccessToken()` → retries → throws `UnauthorizedError` on double-401                                                       | No change needed |
| React Query `QueryProvider`       | `onError` handler correctly catches `UnauthorizedError` → `clearSessionAndRedirect()`                                                                                  | No change needed |
| Next.js middleware locale regex   | Hardcoded `/en` regex; brittle if a third locale is added                                                                                                              | **Fixed**        |
| Next.js middleware route coverage | Correctly guards all `APP_ROUTE_SEGMENTS` (`dashboard`, `calendar`, `patients`, `treatment-types`) via `refresh_token` cookie (more authoritative than `is_logged_in`) | No change needed |
| NestJS global guard               | `JwtAuthGuard` registered via `APP_GUARD` — covers every controller globally                                                                                           | No change needed |
| NestJS public endpoints           | `signup`, `login`, `refresh`, `logout`, `healthz`, `readyz`, `test/reset-and-seed` carry `@Public()`                                                                   | No change needed |
| NestJS protected controllers      | `PatientController`, `AppointmentController`, `SoapNoteController`, `TreatmentTypeController` — no `@Public()`, all protected by global guard                          | No change needed |

### Tasks

- [x] **T5.1-1** Fix `fetchCurrentUser` retry: after `/auth/me` → 401 with stale token, null `tokenStore.value` and attempt `refreshAccessToken()` once before giving up; only call `clearLoggedInCookie()` if the refresh also fails. File: `apps/web/src/lib/dashboard-api.ts`.
- [x] **T5.1-2** Harden middleware locale regex: replace hardcoded `/en` regex with one derived from `SUPPORTED_LOCALES` filtered by `DEFAULT_LOCALE`. File: `apps/web/src/middleware-auth.ts`.
- [x] **T5.1-3** Backend guard audit: confirmed `JwtAuthGuard` is global (`APP_GUARD`); all sensitive routes covered; all public exceptions are intentional and decorated. No code changes required.

---

## Phase 4.3 — UX Polish: Immediate Loading States

**Trigger**: First-load or incognito navigation (e.g. `/dashboard` → `/calendar`) produced a ~1-second "dead click" — nothing moved visually until the route's JS chunk finished downloading, because no `<Suspense>` fallback was wired to any route segment.

**Fix**: `loading.tsx` files beside each primary route's `page.tsx` instruct Next.js to automatically wrap the page in a `<Suspense>` boundary and show the fallback while the JS chunk loads.

### New files

| File                                                                | Description                                                                            |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `src/components/RouteLoadingSpinner/RouteLoadingSpinner.tsx`        | Shared centered spinner using Heartwood `--terra` / `--canvas` / `--line` tokens       |
| `src/components/RouteLoadingSpinner/RouteLoadingSpinner.module.css` | `spin` keyframe + `prefers-reduced-motion` guard                                       |
| `app/[locale]/(app)/dashboard/loading.tsx`                          | Bento-grid skeleton: hero shimmer + `AgendaTileSkeleton` + six `KpiTileSkeleton` tiles |
| `app/[locale]/(app)/dashboard/loading.module.css`                   | Hero gradient + bento grid layout (kept in sync with `DashboardPageClient.module.css`) |
| `app/[locale]/(app)/calendar/loading.tsx`                           | `RouteLoadingSpinner`                                                                  |
| `app/[locale]/(app)/patients/loading.tsx`                           | `RouteLoadingSpinner`                                                                  |
| `app/[locale]/(app)/treatment-types/loading.tsx`                    | `RouteLoadingSpinner`                                                                  |

### Tasks

- [x] **T4.3-1** Create `RouteLoadingSpinner` component + CSS module with Heartwood terracotta spinner and `prefers-reduced-motion` fallback.
- [x] **T4.3-2** Create `dashboard/loading.tsx` + `loading.module.css`: hero shimmer banner (matching `DashboardHero` gradient), bento grid with `AgendaTileSkeleton` (snap area) and `KpiTileSkeleton` for all remaining tiles (mix / act / trt / pat / bday / foll). Responsive collapse at 1024px mirrors live grid.
- [x] **T4.3-3** Create `calendar/loading.tsx` → `RouteLoadingSpinner`.
- [x] **T4.3-4** Create `patients/loading.tsx` → `RouteLoadingSpinner`.
- [x] **T4.3-5** Create `treatment-types/loading.tsx` → `RouteLoadingSpinner`.
- [x] **Gate** `pnpm turbo run typecheck` — 10/10 tasks successful, zero errors.

---

## Phase 4.4 — Global Navigation Progress Bar

**Trigger**: Despite Phase 4.3 `loading.tsx` boundaries, a ~1-second "dead click" persisted on first load or incognito because Next.js App Router blocks the visual transition while it fetches the RSC payload and JS chunks — the Suspense boundary only activates _after_ the page segment JS has landed.

**Fix**: `nextjs-toploader` hooks into `window.history.pushState`/`replaceState` and fires immediately on link click, displaying a terracotta progress bar at the very top of the viewport before any RSC or bundle fetch begins.

### New files

| File                                                       | Description                                                                                                                             |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/NavigationProgress/NavigationProgress.tsx` | `'use client'` wrapper around `NextTopLoader`; pins Heartwood `--terra` (`#c97b5a`), 3 px height, no spinner, no shadow, `zIndex: 9999` |

### Changed files

| File                      | Change                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/[locale]/layout.tsx` | Import + render `<NavigationProgress />` directly inside `<body>`, above all other children, so it covers every route (marketing + authenticated) |
| `apps/web/package.json`   | Added `nextjs-toploader` dependency                                                                                                               |

### Design decisions

- **`showSpinner: false`** — the corner spinner from NProgress is redundant alongside the loading boundaries and the AppHeader.
- **`shadow: false`** — Heartwood's aesthetic is flat; a glowing shadow on a terracotta bar would clash.
- **`zIndex: 9999`** — above `--z-header: 900` and `--z-modal: 1100`, ensuring the bar is always visible.
- **Hex literal `#c97b5a`** — `nextjs-toploader` uses the color value to compute a CSS shadow string at runtime; passing `var(--terra)` would produce a broken shadow expression. The literal is documented with the source token in the component.

### Tasks

- [x] **T4.4-1** Install `nextjs-toploader@3.9.17` via `pnpm --filter web add`.
- [x] **T4.4-2** Create `NavigationProgress` client component with Heartwood terracotta config.
- [x] **T4.4-3** Mount `<NavigationProgress />` inside `<body>` in `[locale]/layout.tsx` (covers all locales and route groups).
- [x] **Gate 1** `pnpm turbo run typecheck` — 10/10 successful, zero errors.
- [x] **Gate 2** `pnpm turbo run build` — 6/6 successful, zero errors; `nextjs-toploader` chunk correctly included in shared JS bundle (`87.5 kB` first-load JS).
