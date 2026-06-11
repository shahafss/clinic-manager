---
description: 'Task list for the CSS Modules → Tailwind migration of apps/web/src'
---

# Tasks: CSS Modules → Tailwind Migration

**Input**: Design documents from `/specs/007-tailwind-migration/`

**Prerequisites**: plan.md, research.md, quickstart.md. No `spec.md` — requirements supplied inline; **no P1/P2/P3 user stories**. Phases are organized by **feature workstream** (WS1–WS8) in the migration order from the plan.

**Per-file task contract** (applies to every `[WS]` task below): read the `*.module.css` + its `.tsx`; rewrite `className`s to **Tailwind utilities backed by Heartwood theme tokens** (re-theme per research.md Decision 1); preserve **DOM, layout, responsive breakpoints, and RTL behavior** (logical utilities `ps-/pe-/ms-/me-/start-/end-/text-start` per Decision 2); use `clsx` + literal class maps for conditional/variant styling (Decision 6); keep genuinely dynamic `style={}` inline; remove the `import styles…` line and **delete the `*.module.css`**; ensure no `styles.` references remain.

**Verification**: `pnpm turbo run typecheck` + `pnpm turbo run build` + Cypress E2E green; **manual visual spot-check in `en` AND `he`**. "No regression" = no broken layout/spacing/responsive/RTL/behavior; the color re-theme is intentional (research.md Decision 9).

**⛔ SCOPE**: `apps/web/src/` only. Do NOT migrate `packages/ui`. Keep `apps/web/src/styles/tokens.css`.

**⛔ NO GIT**: Do not run any `git` command — the user manages Git manually.

## Format: `[ID] [P?] [WS] Description`

- **[P]**: parallelizable (different files, no incomplete-task dependency)
- **[WS]**: feature workstream (WS1 shared · WS2 routes/auth · WS3 marketing · WS4 patients · WS5 appointments · WS6 soap-notes · WS7 calendar · WS8 dashboard)

---

## Phase 1: Foundational Config (Blocking Prerequisites)

**Purpose**: Shared Tailwind config + global plumbing that the per-component tasks depend on.

**⚠️ CRITICAL**: Complete before any workstream — component tasks rely on the registered breakpoints, lifted keyframes, and the FullCalendar vendor stylesheet.

- [x] T001 Add the project's exact breakpoints to `apps/web/tailwind.config.ts` `theme.screens`/`extend.screens` (640/768/1024 aligned to `sm`/`md`/`lg`; non-standard `900`, `600`, `1025` available as arbitrary `max-[…]:`/`min-[…]:`), per research.md Decision 3.
- [x] T002 Inventory the 7 component-local `@keyframes` (grep `@keyframes` under `apps/web/src`) and lift them into `apps/web/tailwind.config.ts` `theme.extend.keyframes` + `theme.extend.animation` as `animate-*` utilities; reuse existing `cm-rise`/`cm-fade`/`cm-pulse` where equivalent (research.md Decision 4).
- [x] T003 Create `apps/web/src/styles/vendor/fullcalendar.css` and move the `:global(.fc-*)` overrides out of `features/calendar/components/CalendarView/CalendarView.module.css` into it (re-themed to Heartwood tokens); `@import './vendor/fullcalendar.css';` from `apps/web/src/styles/globals.css` (research.md Decision 5). Leaves `CalendarView.module.css` holding only app-owned rules for T056.
- [x] T004 (Optional, explicit) Re-point `apps/web/src/styles/globals.css` base rules (`html`/`body` background+text, `:focus-visible`) from legacy `--color-*` to Heartwood tokens (`--canvas`/`--ink`/`--terra`). Most globally-visible change (page bg → warm parchment) — verify in en+he before keeping.

**Checkpoint**: Breakpoints, animations, and FullCalendar globals are config-resolved; build still green.

---

## Phase 2: WS1 — Shared Components (`apps/web/src/components/*`)

**Goal**: Migrate shared primitives first (features depend on them). **Independent test**: each renders identically (re-themed) in Storybook/dev and the app still builds.

- [x] T005 [P] [WS1] Migrate `components/Avatar/Avatar.tsx`; delete `Avatar.module.css`.
- [x] T006 [P] [WS1] Migrate `components/Logo/Logo.tsx`; delete `Logo.module.css`.
- [x] T007 [P] [WS1] Migrate `components/RouteLoadingSpinner/RouteLoadingSpinner.tsx`; delete `RouteLoadingSpinner.module.css`.
- [x] T008 [P] [WS1] Migrate `components/LanguageSwitcher/LanguageSwitcher.tsx`; delete `LanguageSwitcher.module.css`.
- [x] T009 [P] [WS1] Migrate `components/FadeInOnScroll/FadeInOnScroll.tsx` (keep dynamic `transitionDelay` inline `style`); delete `FadeInOnScroll.module.css`.
- [x] T010 [P] [WS1] Migrate `components/GlobalPatientSearchResults/GlobalPatientSearchResults.tsx`; delete `GlobalPatientSearchResults.module.css`.
- [x] T011 [WS1] Migrate `components/GlobalPatientSearch/GlobalPatientSearch.tsx`; delete `GlobalPatientSearch.module.css`. (Renders results — do after T010.)
- [x] T012 [P] [WS1] Migrate `components/UserMenu/UserMenu.tsx`; delete `UserMenu.module.css`.
- [x] T013 [P] [WS1] Migrate `components/AppHeader/MobileNavDrawer.tsx` (RTL drawer — verify `start/end`); delete `MobileNavDrawer.module.css`.
- [x] T014 [WS1] Migrate `components/AppHeader/AppHeader.tsx`; delete `AppHeader.module.css`. (Composes the above — do last in WS1.)

**Checkpoint**: Shared chrome migrated; typecheck + build green.

---

## Phase 3: WS2 — Auth & Route-Level Pages (`apps/web/src/app/[locale]/**`)

**Goal**: Migrate route shells. **Independent test**: each route renders and navigates correctly in en+he.

- [x] T015 [P] [WS2] Migrate `app/[locale]/(auth)/` components using `auth.module.css`; delete `auth.module.css`.
- [x] T016 [P] [WS2] Migrate `app/[locale]/(app)/dashboard/loading.tsx`; delete `dashboard/loading.module.css`.
- [x] T017 [P] [WS2] Migrate `app/[locale]/(app)/treatment-types/TreatmentTypesPage`; delete `TreatmentTypesPage.module.css`.
- [x] T018 [P] [WS2] Migrate `app/[locale]/(app)/calendar/CalendarPageClient.tsx`; delete `CalendarPageClient.module.css`.
- [x] T019 [P] [WS2] Migrate `app/[locale]/(app)/patients/PatientsPageClient.tsx`; delete `PatientsPageClient.module.css`.
- [x] T020 [P] [WS2] Migrate `app/[locale]/(app)/patients/new/NewPatientPageClient.tsx`; delete `NewPatientPageClient.module.css`.
- [x] T021 [P] [WS2] Migrate `app/[locale]/(app)/patients/[id]/PatientDetailPageClient.tsx`; delete `PatientDetailPageClient.module.css`.

**Checkpoint**: All routes build; navigation intact.

---

## Phase 4: WS3 — Marketing (`apps/web/src/features/marketing/**`)

**Goal**: Migrate public Server Components (preserve SEO/structure). **Independent test**: homepage renders identically (re-themed) at `/en` and `/he`.

- [x] T022 [P] [WS3] Migrate `features/marketing/components/SiteFooter/SiteFooter.tsx`; delete `SiteFooter.module.css`.
- [x] T023 [P] [WS3] Migrate `features/marketing/components/FeatureCard/FeatureCard.tsx`; delete `FeatureCard.module.css`.
- [x] T024 [WS3] Migrate `features/marketing/components/FeatureGrid/FeatureGrid.tsx` (renders FeatureCard — after T023); delete `FeatureGrid.module.css`.
- [x] T025 [P] [WS3] Migrate `features/marketing/components/Hero/Hero.tsx`; delete `Hero.module.css`.
- [x] T026 [WS3] Migrate `features/marketing/components/Hero/HeroComposition.tsx` — **largest/most intricate file (376 lines, animated)**; isolate, lean on lifted `animate-*` keyframes (T002), keep complex one-off sequences in a scoped global only if a utility is impractical; delete `HeroComposition.module.css`.

**Checkpoint**: Marketing homepage parity in both locales.

---

## Phase 5: WS4 — Patients (`apps/web/src/features/patients/**`)

**Goal**: Migrate patient CRM UI. **Independent test**: list/profile/forms/attachments work in en+he.

- [x] T027 [P] [WS4] Migrate `PatientSearch/PatientSearch.tsx`; delete `PatientSearch.module.css`.
- [x] T028 [P] [WS4] Migrate `PatientTable/PatientTable.tsx`; delete `PatientTable.module.css`.
- [x] T029 [P] [WS4] Migrate `PatientForm/PatientForm.tsx`; delete `PatientForm.module.css`.
- [x] T030 [P] [WS4] Migrate `PatientProfile/PatientProfile.tsx`; delete `PatientProfile.module.css`.
- [x] T031 [P] [WS4] Migrate `PatientAppointmentHistory/PatientAppointmentHistory.tsx`; delete `PatientAppointmentHistory.module.css`.
- [x] T032 [P] [WS4] Migrate `AttachmentList/AttachmentList.tsx`; delete `AttachmentList.module.css`.
- [x] T033 [P] [WS4] Migrate `AttachmentUploader/AttachmentUploader.tsx`; delete `AttachmentUploader.module.css`.
- [x] T034 [P] [WS4] Migrate `AttachmentViewerModal/AttachmentViewerModal.tsx` (`::backdrop` → `backdrop:` variant); delete `AttachmentViewerModal.module.css`.

**Checkpoint**: Patients feature parity.

---

## Phase 6: WS5 — Appointments (`apps/web/src/features/appointments/**`)

**Goal**: Migrate appointment dialogs/controls. **Independent test**: create/edit/status flows work in en+he.

- [x] T035 [P] [WS5] Migrate `PatientPicker/PatientPicker.tsx`; delete `PatientPicker.module.css`.
- [x] T036 [P] [WS5] Migrate `AppointmentStatusControl/AppointmentStatusControl.tsx` (status → `status-*` token map via clsx); delete `AppointmentStatusControl.module.css`.
- [x] T037 [P] [WS5] Migrate `AppointmentDetailsModal/AppointmentDetailsModal.tsx`; delete `AppointmentDetailsModal.module.css`.
- [x] T038 [WS5] Migrate `AppointmentModal/AppointmentModal.tsx` (178 lines; uses PatientPicker — after T035); delete `AppointmentModal.module.css`.

**Checkpoint**: Appointments feature parity.

---

## Phase 7: WS6 — SOAP Notes (`apps/web/src/features/soap-notes/**`)

**Goal**: Migrate SOAP UI. **Independent test**: note create/list/item render in en+he.

- [x] T039 [P] [WS6] Migrate `SoapNoteItem/SoapNoteItem.tsx`; delete `SoapNoteItem.module.css`.
- [x] T040 [WS6] Migrate `SoapNoteList/SoapNoteList.tsx` (renders items — after T039); delete `SoapNoteList.module.css`.
- [x] T041 [P] [WS6] Migrate `SoapNoteForm/SoapNoteForm.tsx`; delete `SoapNoteForm.module.css`.

**Checkpoint**: SOAP notes parity.

---

## Phase 8: WS7 — Calendar (`apps/web/src/features/calendar/**`)

**Goal**: Migrate calendar UI; finish the FullCalendar extraction. **Independent test**: calendar renders, drag/drop + event blocks intact in en+he.

- [x] T042 [P] [WS7] Migrate `CalendarEventBlock/CalendarEventBlock.tsx` (keep per-status color as inline `style`; structure → utilities); delete `CalendarEventBlock.module.css`.
- [x] T043 [P] [WS7] Migrate `CalendarViewToolbar/CalendarViewToolbar.tsx`; delete `CalendarViewToolbar.module.css`.
- [x] T044 [P] [WS7] Migrate `TreatmentTypeForm/TreatmentTypeForm.tsx`; delete `TreatmentTypeForm.module.css`.
- [x] T045 [P] [WS7] Migrate `TreatmentTypeList/TreatmentTypeList.tsx`; delete `TreatmentTypeList.module.css`.
- [x] T046 [WS7] Migrate `CalendarView/CalendarView.tsx` app-owned styles to utilities (FullCalendar globals already moved in T003); delete `CalendarView.module.css`. Verify FullCalendar visuals against the vendor stylesheet.

**Checkpoint**: Calendar parity; no `:global` left in any module.

---

## Phase 9: WS8 — Dashboard (`apps/web/src/features/dashboard/**`)

**Goal**: Migrate the largest surface (atoms → charts → tiles → containers → skeletons). **Independent test**: dashboard + loading states render identically (re-themed) in en+he.

### Atoms

- [x] T047 [P] [WS8] Migrate `atoms/Avatar.tsx`; delete `atoms/Avatar.module.css`.
- [x] T048 [P] [WS8] Migrate `atoms/Delta.tsx`; delete `atoms/Delta.module.css`.
- [x] T049 [P] [WS8] Migrate `atoms/Icon.tsx`; delete `atoms/Icon.module.css`.
- [x] T050 [P] [WS8] Migrate `atoms/StatusChip.tsx` (status → `status-*` map); delete `atoms/StatusChip.module.css`.

### Charts (keep dynamic geometry inline `style`)

- [x] T051 [P] [WS8] Migrate `components/charts/Donut.tsx`; delete `charts/Donut.module.css`.
- [x] T052 [P] [WS8] Migrate `components/charts/ProgressRing.tsx`; delete `charts/ProgressRing.module.css`.
- [x] T053 [P] [WS8] Migrate `components/charts/Sparkline.tsx`; delete `charts/Sparkline.module.css`.
- [x] T054 [P] [WS8] Migrate `components/charts/SplitBar.tsx`; delete `charts/SplitBar.module.css`.

### Tile building blocks

- [x] T055 [P] [WS8] Migrate `components/SectionHead.tsx`; delete `SectionHead.module.css`.
- [x] T056 [P] [WS8] Migrate `components/Legend.tsx`; delete `Legend.module.css`.
- [x] T057 [P] [WS8] Migrate `components/QuickActionButton.tsx`; delete `QuickActionButton.module.css`.
- [x] T058 [P] [WS8] Migrate `components/ActionGroup.tsx`; delete `ActionGroup.module.css`.
- [x] T059 [P] [WS8] Migrate `components/ComingSoonOverlay.tsx`; delete `ComingSoonOverlay.module.css`.
- [x] T060 [P] [WS8] Migrate `components/AgendaRow.tsx`; delete `AgendaRow.module.css`.

### Tiles

- [x] T061 [P] [WS8] Migrate `components/KpiTile.tsx`; delete `KpiTile.module.css`.
- [x] T062 [P] [WS8] Migrate `components/AgendaTile.tsx` (uses AgendaRow — after T060); delete `AgendaTile.module.css`.
- [x] T063 [P] [WS8] Migrate `components/BirthdaysTile.tsx`; delete `BirthdaysTile.module.css`.
- [x] T064 [P] [WS8] Migrate `components/FollowupsTile.tsx`; delete `FollowupsTile.module.css`.
- [x] T065 [P] [WS8] Migrate `components/ActionItemsTile.tsx`; delete `ActionItemsTile.module.css`.
- [x] T066 [P] [WS8] Migrate `components/RevenueTile.tsx`; delete `RevenueTile.module.css`.
- [x] T067 [P] [WS8] Migrate `components/TreatmentMixTile.tsx` (uses charts/Legend — after T051–T056); delete `TreatmentMixTile.module.css`.
- [x] T068 [P] [WS8] Migrate `components/DashboardHero.tsx`; delete `DashboardHero.module.css`.

### Skeletons & container

- [x] T069 [P] [WS8] Migrate `skeletons/KpiTileSkeleton.tsx`; delete `KpiTileSkeleton.module.css`.
- [x] T070 [P] [WS8] Migrate `skeletons/AgendaTileSkeleton.tsx`; delete `AgendaTileSkeleton.module.css`.
- [x] T071 [P] [WS8] Migrate `skeletons/TreatmentMixTileSkeleton.tsx`; delete `TreatmentMixTileSkeleton.module.css`.
- [x] T072 [WS8] Migrate `DashboardPageClient.tsx` (bento grid container — after all dashboard children); delete `DashboardPageClient.module.css`.

**Checkpoint**: Dashboard parity in both locales.

---

## Phase 10: Polish & Verification

- [x] T073 Sweep: `find apps/web/src -name "*.module.css"` → **zero results**; `grep -rn "\.module\.css" apps/web/src --include="*.tsx"` → **zero results**.
- [x] T074 Run `pnpm turbo run typecheck` (zero errors) and `pnpm turbo run build` (green).
- [ ] T075 Run `pnpm --filter web test:e2e`; fix any Cypress spec coupled to hashed CSS-Module class names (switch to roles/`data-testid`).
- [ ] T076 Manual visual spot-check in **`en` and `he`** across marketing, auth, dashboard, calendar, patients, appointments, soap-notes — confirm layout/spacing/responsive/RTL intact (color re-theme is intended).
- [x] T077 [P] Add a guard against new CSS Modules (e.g. an ESLint `no-restricted-imports` rule or a CI grep) so `*.module.css` cannot be re-introduced in `apps/web/src`.

---

## Dependencies & Execution Order

- **Phase 1 (Foundational)** blocks all workstreams — breakpoints, keyframes, and the FullCalendar vendor stylesheet must exist first.
- **WS1 (shared components)** should land before feature workstreams that render them (AppHeader/UserMenu/Avatar/etc.), though styling migration is per-file independent.
- **WS2–WS8** are otherwise independent of each other and can proceed in parallel by area.
- Within a workstream, container components depend on their children (noted inline: AppHeader←drawer/menu; FeatureGrid←FeatureCard; AppointmentModal←PatientPicker; SoapNoteList←Item; dashboard tiles←atoms/charts/rows; DashboardPageClient←all).
- **Phase 10 (Polish)** runs after all workstreams.

### Parallel Opportunities

- All `[P]` tasks within a workstream touch different files → parallelizable.
- Different workstreams (WS3–WS8) can be staffed in parallel once Phase 1 + WS1 land.

---

## Implementation Strategy

1. **Phase 1 foundational config** (breakpoints, keyframes, FullCalendar vendor CSS) — do first; keep the build green.
2. **WS1 shared components** — unblock feature chrome.
3. **WS2–WS8** feature verticals, leaf → container, each independently verifiable in en+he.
4. **Phase 10** — sweep, gates, E2E, dual-locale spot-check, and a guard rail against new CSS Modules.

Run typecheck after each workstream and the production build at least at every checkpoint; never leave a half-migrated component importing a deleted `*.module.css`.

---

## Notes

- **Re-theme is intentional** (blue→Heartwood); preserve layout/RTL/responsive/behavior exactly.
- `[P]` = different files, no incomplete dependency. Container tasks are intentionally non-`[P]` within their workstream.
- **No Git** — user manages Git manually.
- `packages/ui` is out of scope; `tokens.css` is retained (globals base + packages/ui).
- 68 component migration tasks (T005–T072) + 4 foundational (T001–T004) + 5 polish (T073–T077) = 77 tasks.
