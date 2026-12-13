---
description: 'Task list for 017-patients-redesign'
---

# Tasks: Patients Redesign — Plum & Crimson Patients List, New Patient and Patient Page

**Input**: Design documents from `specs/017-patients-redesign/`: spec.md (approved 2026-12-10), plan.md, research.md (R0–R22), data-model.md, contracts/ui-contract.md, contracts/api-attachment-delete.md, quickstart.md, hook-inventory.md

**Tests**: Mandatory per constitution Principle V (Jest for `packages/utils`, Supertest E2E for the new endpoint, Cypress for web flows). **Owner rule: ask before writing or running any test.** Every test task is marked **[ASK]**. The coordinator asks the owner before delegating it, and runs only the minimum needed: the named spec or file, never the full suite. The tests are still required for the Definition of Done; the owner decides when they are written and run.

**Visual source of truth**: `apps/web/.impeccable/mocks/round5/app-mockups.html`, screens "מטופלים", "מטופל חדש", "תיק מטופל" (its default "בקרוב" side) and the patients group under "טלפון".
- Markup: `round5/src/screens_b.html` lines 64–203 and `round5/src/screens_d.html` lines 107–167.
- Styles: `round5/src/app.css` — `.page`, `.inner`, `.ptop`, `.card`, `.crumbs`, `.badge`, `.av`, `.sk`, `.tbl`, `.dl`, `.pthead`, `.ptgrid`, `.side`, `.stack`, `.two`, `.soonbox`, `.arow`, `.notei`, `.soap`, `.drop`, `.prow`, `.stick`, `.tabsx` and the `.phone` rules.
- Icons: `ICONS` in `round5/build_round5.py`.
- The dark top bar, the dashed note strips and the captions are mockup tooling, not part of the design.

**Where the spec and the mockup disagree, the spec wins**:
- behaviour stays (FR-002); the additions are only FR-003's list;
- the mockup's words replace today's on these pages (FR-006), but texts shared with other screens do not change (research R15);
- existing hooks stay (FR-041);
- every case is listed in plan.md "Notes for the owner".

Exact sizes and colours are in data-model.md §4–§5.1. Pages, sections, menus, dialogs, keyboard and every hook are in contracts/ui-contract.md. The endpoint is in contracts/api-attachment-delete.md.

**Global rules for every task**:

- **Styling**:
  - Use Tailwind utilities with the `pc` tokens only.
  - In a 017 file never use:
    - a Heartwood name (`bg-canvas`, `bg-surface*`, `text-ink*`, `border-line*` (the Heartwood one; the `pc` one is `border-pc-line`), `terra`, `sage`, `font-display`, `rounded-pill`, `var(--ink)`, `var(--surface)` …);
    - a literal colour;
    - a new `*.module.css`.
  - The Tailwind scale names (`text-sm`, `p-4`, `gap-3`, `rounded-md`, `shadow-md` …) are **Heartwood values** in this project. Write every size, padding, margin and gap as a bracket px value (`h-[40px]`, `text-[13.5px]`, `px-[9px]`). Use `rounded-pc-*`, `shadow-pc-*`, `ease-pc` and `duration-150`.
  - `font-medium`, `font-semibold` and `font-bold` are fine.
  - Every page root carries `pc-ui` so inputs inherit Rubik and the focus ring.
  - The phone breakpoint is ≤ 640px: `max-[640px]:` in classes, `useIsMobile` (from `@/lib/useIsMobile` after T029) only where an element moves between places (research R14).
- **The one inline style**: `style={tintStyle(tint)}` (`@/lib/tintStyle`), which sets only `--tint-bg` and `--tint-fg`, on treatment badges (plan Complexity Tracking). Avatars use fixed tint classes, not inline style. No other `style` attribute.
- **Preflight is off**:
  - reset margins on `h1`–`h3`, `p`, `dl`, `dd` (`m-0`);
  - lists: `list-none m-0 p-0`;
  - every border needs `border-solid` (with `border-0` first when only one side is wanted);
  - plain buttons need `bg-transparent border-0 p-0 cursor-pointer`;
  - links need `no-underline` where the design has none.
- **Direction**:
  - Use logical utilities only (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`); never `left` or `right`.
  - Pointing glyphs (breadcrumb separator, row arrow) flip with `rtl:` / `ltr:`.
  - Phone numbers and emails in `<bdi dir="ltr">`; file names and sizes in `<bdi>`; dates and times through `Intl` in the page's language.
- **States**: every interactive element 017 builds or restyles has default, hover, pressed (`active:`), keyboard focus (the `.pc-ui` ring, or the inset teal edge on fields), and disabled where it can be disabled; loading and error where the task names them.
- **Motion**: every animation utility is paired with `motion-reduce:animate-none`; smooth scrolling only without reduced motion. Transitions are colour or opacity only, 150ms.
- **Code**:
  - One React component per `.tsx` file.
  - No `any` and no casts (`as`). `const` by default.
  - No logic or formatting helpers inside components; pure logic goes to `packages/utils`.
  - Client components import `@clinic/utils` only through subpaths (`@clinic/utils/patient`, `/date`, `/treatment-type`, `/attachment`, `/avatar` …), never through the root barrel, which pulls in `node:crypto`.
  - `apps/web` reads `@clinic/utils` from its `dist/`: after changing `packages/utils`, run `pnpm --filter @clinic/utils build` before type-checking the web app.
- **Behaviour**:
  - Do not change handlers, payloads, schemas, API calls, query keys, invalidations or message values unless the task says so. contracts §7 and §8 list what the reviewer diffs against `HEAD`.
  - Every hook in contracts §5.1 stays on the element playing the same role, rendered once at every width. New hooks are those in contracts §5.2.
- **Messages**:
  - Every new `t('…')` key must exist in both `apps/web/messages/he.json` and `en.json`; keys are not type-checked.
  - No user-visible text is hard-coded.
  - `patients.form.*` and `appointments.*` are shared with the calendar and are not changed (research R15).
- **Next.js**: this is Next.js 16.5 and React 19.3, not the versions `CLAUDE.md` names. Read `apps/web/AGENTS.md` before touching a route file. Links and navigation hooks come from `@/i18n/routing`.
- **Shell**:
  - The owner's dev servers run on ports 3000 (web) and 4000 (API). Never stop or restart them, never start a second dev server, and never start a watch-mode command.
  - Give every command a timeout through the tool's own timeout setting (the `timeout` program does not exist on this Mac).
  - **Never run `pnpm db:seed`. Never run a Cypress spec against the owner's development API**: the specs wipe the database they run against.
  - Never run a Prisma command that touches a database (`migrate dev`, `migrate deploy`, `db push`, `migrate reset`), and never edit `schema.prisma`; only the coordinator does, in T003 and T004.
  - Do not write or run tests unless the task is an approved `[ASK]` task.
  - **Do not commit, branch, stash or push.** Git is the owner's.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task).
- **[Story]**: US1–US6 from spec.md.
- **[ASK]**: test task. The owner must approve it before it is written or run.
- **[COORD]**: done by the coordinator, not delegated to the implementer. This covers checks in the built-in browser against the owner's running dev server, the migration and the build.

---

## Phase 1: Setup

**Purpose**: record what must not change, before anything changes, and prepare the one database change.

- [X] T001 [COORD] Re-check the "Before" table of `specs/017-patients-redesign/hook-inventory.md` against the code at the start of Phase C.
  - Search every `data-cy` and `data-testid` in `apps/web/src/features/patients/`, `apps/web/src/features/soap-notes/` and `apps/web/src/app/[locale]/(app)/patients/`.
  - It must agree with contracts §5.1. Note any difference for the coordinator to settle before Phase 2 (FR-041, SC-008).
- [X] T002 [COORD] Before any implementer batch, record the speed baseline in `specs/017-patients-redesign/baseline-performance.md` (research R19).
  - Run on the owner's running dev server, in the built-in browser, at 1440×900 with the cache disabled, signed in.
  - Pages: `/patients` (time to the first `[data-cy="patient-row"]`) and one fixed patient's page `/patients/<id>` with appointments, notes and documents (time until `[data-testid="patient-appointment-history"]`, `[data-testid="unlinked-notes-section"]` and the first `[data-cy="attachment-item"]` are all present), plus Largest Contentful Paint (`PerformanceObserver`).
  - Reload five times each; note the medians and the patient id used.
  - Development timings are noisy: they are used only to compare before and after on the same server (SC-009).
- [X] T003 [COORD] **At the owner's moment, immediately before T004** (same sitting), write the schema change and its migration without touching any database (research R3, data-model §1). Not earlier: once `schema.prisma` changes, any `pnpm turbo run typecheck` / `lint` / `build` rebuilds `@clinic/db` (`prisma generate && tsc`, a `^build` dependency), the new client selects `Attachment.deletedAt`, and the owner's watching API on port 4000 would fail every document read until T004 adds the column.
  - In `packages/db/prisma/schema.prisma`: add `deletedAt DateTime?` to `model Attachment` (after `uploadedAt`, with the data-model §1.1 comment) and `ATTACHMENT_DELETE` to `enum AuditAction`.
  - Generate the SQL with `prisma migrate diff --from-schema-datamodel <HEAD copy of the schema in the scratchpad> --to-schema-datamodel prisma/schema.prisma --script` (run in `packages/db`), and save it as `packages/db/prisma/migrations/<YYYYMMDDHHMMSS>_017_attachment_soft_delete/migration.sql`.
  - Confirm the SQL is exactly the two statements of data-model §1.2. **Do not use `migrate dev`**: the development database has the 013 migration applied, which this branch lacks, and `migrate dev` would offer a reset.
  - Run `prisma validate`, then go straight on to T004.
- [X] T004 [COORD] **At a moment the owner agrees to**, apply the migration to the development database and regenerate the client: `set -a; source .env; set +a; pnpm --filter @clinic/db exec prisma migrate deploy && pnpm --filter @clinic/db exec prisma generate` (quickstart §1).
  - Confirm with a read-only query that `"Attachment"."deletedAt"` exists and `ATTACHMENT_DELETE` is in `"AuditAction"`.
  - The owner's servers are not stopped; nothing is deleted or reseeded.
  - **Needs the owner's approval at the Phase B gate and the owner's moment.** T003 + T004 block T005–T008 (batch A). Batches B and C may run before them: the schema is unchanged then, so their typechecks regenerate the same client.

---

## Phase 2: Foundational (blocks every story)

**Purpose**: the server's document delete, the pure logic, the building blocks, the messages and the data hooks that every story uses.

### Document delete on the server (FR-044 to FR-046, contracts/api-attachment-delete.md)

- [X] T005 Add `'Attachment'` to `SOFT_DELETE_MODELS` in `apps/api/src/common/tenant/tenant-prisma.ts` (research R1). Change nothing else in the extension.
- [X] T006 Add `attachmentDeleteWrite(input)` to `apps/api/src/common/audit/audit.service.ts` (research R2, data-model §1.3).
  - Input: `{ userId, attachmentId, patientId, fileName, mimeType, ipAddress, userAgent }`, typed like the existing `recordAttachmentView` input; `clinicId` comes from `this.tenant.clinicId`, as in the existing methods (contract §3, data-model §1.3).
  - It **returns the un-awaited** `auditLog.create(...)` Prisma promise (no `async`), so the caller can batch it in a transaction: `action: 'ATTACHMENT_DELETE'`, `resourceType: 'Attachment'`, `resourceId: attachmentId`, `metadata: { fileName, mimeType, patientId, ipAddress, userAgent }`.
  - Follow the file's "one narrow method per action" rule and its doc-comment style.
- [X] T007 Add `deleteAttachment(patientId, attachmentId, context)` to `apps/api/src/patients/patient.service.ts`, after T005 and T006 (research R2).
  - `findOrThrow(patientId)` first (404 "Patient not found").
  - `this.db.attachment.findFirst({ where: { id: attachmentId, patientId } })`; none → `NotFoundException('Attachment not found')`.
  - Then `this.db.$transaction([this.db.attachment.update({ where: { id }, data: { deletedAt: new Date() } }), this.audit.attachmentDeleteWrite({...})])`.
  - The caller's user id, IP and user agent come in the same shape the view and download methods take. The stored object is not touched.
- [X] T008 Add `@Delete(':id/attachments/:attachmentId')` with `@HttpCode(204)` to `apps/api/src/patients/patient.controller.ts`, after T007.
  - Bind `id`, `attachmentId`, `@CurrentUser()` and `@Req()` exactly as the `view-url` route does, and return `Promise<void>`.
  - Routing and binding only; no logic in the controller.
  - Check `pnpm --filter api typecheck`.

### Pure logic (`packages/utils`, data-model §3)

- [X] T009 [P] Create `packages/utils/src/patient/nextAppointment.ts`: `nextAppointment(appointments, now)` per data-model §3.1 (earliest `startsAt >= now`, not `CANCELLED`, ties keep the first, `[]` → `null`). `AppointmentStatus` comes from `packages/utils/src/appointment/status.ts` (the utils-local copy), as `src/calendar/` does.
- [X] T010 [P] Create `packages/utils/src/patient/avatarTint.ts`: `AvatarTintIndex` and `patientAvatarTint(patientId)` = (sum of UTF-16 code units mod 7) + 1; `''` → 1 (research R22).
- [X] T011 [P] Create `packages/utils/src/patient/appointmentFilter.ts`: `AppointmentStatusFilter`, `AppointmentFilter`, `EMPTY_APPOINTMENT_FILTER`, `isAppointmentStatusFilter`, `hasActiveFilter`, `filterAppointments`.
  - `filterAppointments` reproduces **exactly** today's inline filter in `apps/web/src/features/patients/components/PatientAppointmentHistory/PatientAppointmentHistory.tsx` (status match unless `'ALL'`; day = `startsAt.slice(0, 10)`; from / to inclusive string compare). Read that code first.
  - `isAppointmentStatusFilter` checks against `'ALL'` and `APPOINTMENT_STATUSES` from `packages/utils/src/appointment/status.ts` (no cast).
- [X] T012 [P] Create `packages/utils/src/patient/noteListItems.ts`: `NoteListItem` and `noteListItems(notes, appointments)` (every note, newest first by its `date` — the linked appointment's `startsAt`, otherwise the note's `createdAt` (data-model §3.1, research R10) — stable for equal dates; appointment joined by `appointmentId` or `null`).
- [X] T013 [P] Create `packages/utils/src/patient/currentSection.ts`: `currentSectionId(sections, offset, atBottom)` (`[]` → `null`; `atBottom` → last id; else the last section whose `top <= offset`; none → the first id).
- [X] T014 [P] Create `packages/utils/src/patient/updatePayload.ts`: `PatientEditValues` and `patientUpdatePayload(values)`, reproducing **exactly** today's payload clean-up in `PatientProfile.handleSave` (`apps/web/src/features/patients/components/PatientProfile/PatientProfile.tsx`; read it first): copies all fields, drops `dateOfBirth` and `email` when empty.
- [X] T015 Create `packages/utils/src/patient/index.ts` re-exporting T009–T014; add `export * as patient from './patient';` to `packages/utils/src/index.ts`; add the `"./patient"` entry to `exports` in `packages/utils/package.json` in the same shape as `"./calendar"`. After T009–T014.
- [X] T016 Add `formatDateNumeric`, `formatIsoDateNumeric`, `formatMonthYear` and `isSameLocalDay` to `packages/utils/src/date/display.ts` and export them from `src/date/index.ts` (data-model §3.2).
  - `formatIsoDateNumeric` builds a local `Date` from `'YYYY-MM-DD'` (no UTC shift); reuse `isoToLocalDate` if it fits.
  - Do not delete `formatDobWithAge` yet (its user goes in T073; T077 deletes it).
  - Then run `pnpm --filter @clinic/utils build` and `pnpm --filter @clinic/utils typecheck`.

### Design language and building blocks (`apps/web/src/components/ui/`, data-model §4)

- [X] T017 Add `--pc-shimmer: #f7f7fa` (one-line comment: mockup `.sk`) to `:root` in `apps/web/src/styles/design-system/plum-crimson.css`, and to `apps/web/tailwind.config.ts`: colour `pc.shimmer`, keyframes `pc-shimmer` (background-position `0 0` → `-200% 0`), animation `pc-shimmer` 1.6s linear infinite. Change or remove no existing entry.
- [X] T018 Add the icons `note`, `more`, `trash`, `upload`, `eye`, `download`, `file`, `image`, `pulse` and `refresh` to `apps/web/src/components/ui/Icon/iconPaths.ts`, copied from `ICONS` in `apps/web/.impeccable/mocks/round5/build_round5.py`, and to the icon-name union.
  - `more` is three stroked circles of radius 1.3 in the mockup (`build_round5.py`), which the current `Icon` renderer already draws; `Icon.tsx` does not change.
- [X] T019 [P] Create `apps/web/src/components/ui/Panel/Panel.tsx` (data-model §4.1): `as?: 'div' | 'section'`, `className` for layout only, rest props passed through; white, 1px `border-solid border-pc-hair`, `rounded-pc-xl` (12px), no shadow.
- [X] T020 [P] Create `apps/web/src/components/ui/Badge/Badge.tsx` (data-model §4.1): `tone: 'neutral' | 'soon' | 'tint'`, `size?: 'md' | 'sm'`, `style` accepted only for `tint` (typed so other tones cannot take it), rest props; numbers `tabular-nums`.
- [X] T021 [P] Create `apps/web/src/components/ui/Avatar/InitialsAvatar.tsx` (data-model §4.1): `name`, `tint: AvatarTintIndex` (from `@clinic/utils/patient`), `size: 'sm' | 'md' | 'lg' | 'phoneLg'`; text `fullNameInitials(name)` from `@clinic/utils/dashboard` (as `PatientProfile` uses it today); a fixed `Record<AvatarTintIndex, string>` of `bg-pc-tint-N-bg text-pc-tint-N-fg` classes; `aria-hidden`.
- [X] T022 [P] Create `apps/web/src/components/ui/Breadcrumb/Breadcrumb.tsx` (data-model §4.1): `<nav aria-label={label}>` with an `<ol>`; links via `Link` from `@/i18n/routing` with `textLinkClasses`; separator `Icon` `left` under `rtl:` and `right` under `ltr:`, 14px, `aria-hidden`; the last item `aria-current="page"`, truncated with `title`.
- [X] T023 Create `apps/web/src/components/ui/ActionMenu/ActionMenu.tsx` after T018 (research R11, contracts §4): trigger (`Button` quiet `iconOnly` with `more`, `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, required `aria-label`, `triggerAttrs` for `data-cy`, `bordered` variant); `role="menu"` panel with `role="menuitem"` buttons.
  - Keyboard: Enter / Space / ArrowDown open and focus the first item; arrows move with wrap; Home / End; Enter / Space activate; Escape and Tab close and return focus to the trigger; a pointer press outside closes.
  - **On activation: close, focus the trigger, then run `onSelect`.**
  - Items 38px tall (44px at ≤ 640px), radius 7px, hover / focus ground `pc-fill`, `danger` items `pc-err`; panel white, `shadow-pc-pop`, radius 10px, padding 6px, `z-40`, at the trigger's inline end; not portalled.
  - If the item list type needs a separate type file, keep it in the same folder.
- [X] T024 Create `apps/web/src/components/ui/ConfirmDialog/ConfirmDialog.tsx` (research R12, data-model §4.1) on 016's `Dialog` (`variant="center"`, `width="sm"`, no backdrop close): `h2` title, body, optional `InlineMessage` error, footer Cancel (`secondary`, `initialFocusRef`) and Confirm (`crimson`, `loading` while `onConfirm` is pending, `confirmAttrs` for `data-cy`); Cancel disabled while pending, and `onClose` ignored while pending (Escape and Cancel do nothing until the request settles), so a failure is always shown in the open dialog (FR-017, FR-044).
- [X] T025 [P] Create `apps/web/src/components/ui/Skeleton/Skeleton.tsx` after T017 (data-model §4.1): `shape?: 'bar' | 'square'`, `className` for size only; the gradient of `pc-fill-2` and `pc-shimmer` through Tailwind arbitrary values with `var(--pc-*)` (no literal colour), `bg-[length:200%_100%]`, `animate-pc-shimmer motion-reduce:animate-none`, `aria-hidden`.
- [X] T026 [P] Add `'lg'` to `Dialog`'s `width` in `apps/web/src/components/ui/Dialog/Dialog.tsx`: `w-[min(960px,92vw)]` (research R13). Existing widths unchanged.
- [X] T027 Extend `apps/web/src/components/ui/ComingSoon/ComingSoon.tsx` after T020 (data-model §4.2): `layout?: 'page' | 'section'` (default `'page'`, unchanged look); `'section'` renders only the body row (36px icon tile, radius 9px, `pc-fill` ground, glyph `pc-nav`; line 14px `pc-quiet`; gap 12px). The page layout's badge becomes `Badge tone="soon"` with `data-testid="coming-soon-badge"` (same look). The Reminders and Receipts pages (015) must look exactly as before.
- [X] T028 [P] Add `hint?: string` to `apps/web/src/components/ui/TextField/TextField.tsx`, rendered after the label in `pc-quiet` weight 400, the same way `TextAreaField` renders its `hint`. In the same file add `'tel'` to the `type` union, so phone fields keep the phone keypad (today's forms use `type="tel"`).
- [X] T028a Add `errorAttrs?: Record<`data-${string}`, string>` to `apps/web/src/components/ui/TextAreaField/TextAreaField.tsx` and `apps/web/src/components/ui/TextField/TextField.tsx` (after T028), spread onto their `ErrorTooltip` (which already passes rest props to its element), so a caller can put a test hook on the error text (`soap-error-*`, FR-041). Every existing caller renders exactly as before.
- [X] T028b [P] Add `hideLabel?: boolean` to `apps/web/src/components/ui/SelectField/SelectField.tsx`: the `<label>` stays in the DOM, linked by `htmlFor`, but visually hidden (the project's existing screen-reader-only utility, `sr-only`) when true. Every existing caller renders exactly as before.
- [X] T029 Move `apps/web/src/features/calendar/hooks/useIsMobile.ts` to `apps/web/src/lib/useIsMobile.ts` unchanged, and update its three importers (`CalendarView.tsx`, `AppointmentModal.tsx`, `AppointmentDetailsModal.tsx`). Search the repository (including `cypress/`) for the old path first.

### Messages and data hooks

- [X] T030 Add the keys of data-model §7.1 and change the values of §7.2 in `apps/web/messages/he.json` and `apps/web/messages/en.json`, in their existing groups. Delete nothing yet (T078). The ICU plural of `patients.list.count` exactly as data-model §7.1.
- [X] T031 Add `useDeleteAttachment(patientId)` to `apps/web/src/features/patients/api/usePatients.ts`: `DELETE /patients/:id/attachments/:attachmentId` through the existing API client, invalidating `['patients', 'attachments', patientId]` on success and **returning** that `invalidateQueries` promise from `onSuccess`, as the file's other mutations do, so `mutateAsync` resolves after the refetch (research R20).
- [X] T032 [P] Create `apps/web/src/features/patients/lib/patientSections.ts` with `PATIENT_SECTIONS`, `PatientSectionId` and a `patientSectionDomId(id)` constant map (`patient-section-<id>`), data only (data-model §2.1). Also create `apps/web/src/features/patients/lib/appointmentHistoryWindow.ts` exporting `APPOINTMENT_HISTORY_FROM = epochIso()` and `APPOINTMENT_HISTORY_TO = daysFromNowIso(365)` (moved from the module constants at the top of `PatientAppointmentHistory.tsx`, same values, evaluated once at module load), so every user of the history query shares **one** query key and one request (research R20). In the same task, change `PatientAppointmentHistory.tsx` to import these two constants in place of its own (nothing else in that file changes here), so the page client and the section share the key from batch E on.

**Checkpoint**: `pnpm --filter @clinic/utils build`, then `pnpm turbo run typecheck` passes. No screen has changed yet except the moved hook.

---

## Phase 3: User Story 3 — Patients list and new patient (P1)

**Goal**: `/patients` and `/patients/new` in the new look, behaviour unchanged, with the count, the two empty states, skeleton rows, the toast and Cancel.

**Independent test**: open the list with and without patients, search, page, open a patient; create a patient, see the toast and the list; Cancel saves nothing (spec US3).

- [X] T033 [P] [US3] Restyle `apps/web/src/features/patients/components/PatientSearch/PatientSearch.tsx` (data-model §5): 015's search field look (40px, `pc-fill` ground, no edge at rest, `search` icon at the start), 300px wide, full width at ≤ 640px. `handleChange` and `patient-search` unchanged.
- [X] T034 [P] [US3] Create `apps/web/src/features/patients/components/PatientListSkeleton/PatientListSkeleton.tsx`: three rows (square 36px + two bars, mockup `.sk`) from `Skeleton`, and a visually hidden `patients.list.loading`.
- [X] T035 [P] [US3] Create `apps/web/src/features/patients/components/PatientListEmpty/PatientListEmpty.tsx` (`data-cy="patient-list-empty"`): `people` icon, `h2` `patients.list.emptyTitle`, line `patients.list.emptyBody`, a primary "new patient" `ButtonLink` to `/patients/new` with `plus` (no `data-cy`; contracts §5.1).
- [X] T036 [US3] Rewrite the presentation of `apps/web/src/features/patients/components/PatientTable/PatientTable.tsx` (research R5, contracts §1, data-model §5.1).
  - Props: `data: PatientListResponse`, `page`, `onPageChange`; it no longer fetches (the page client owns the one `usePatientList`).
  - An `aria-hidden` header row (name, phone, email) and a `<ul>` of `<li><Link data-cy="patient-row" href="/patients/:id">`: `InitialsAvatar` md with `patientAvatarTint(id)`, name (500, truncated, `title`), phone and email in `<bdi dir="ltr">` (email "—" when empty), arrow `left` (he) / `right` (en). At ≤ 640px: avatar, name over phone, arrow; email hidden with CSS.
  - Paging only when pages > 1: Previous / "page / pages" / Next (`secondary`, disabled at the ends). `goToPage` logic unchanged (contracts §8): it moves into `PatientsPageClient` as the `onPageChange` handler (same `router.replace` with `page`), since `PatientTable` no longer reads the router.
- [X] T037 [US3] Rewrite `apps/web/src/app/[locale]/(app)/patients/PatientsPageClient.tsx` after T033–T036 (contracts §1).
  - `pc-ui` page on `pc-ground`, inner max 1120px; `h1`; `patient-list-count` with `data.total` (hidden while loading); `PatientSearch` and the `new-patient` `ButtonLink` on the heading row (at ≤ 640px the button stays on the heading row and the search moves under it).
  - One `usePatientList` with today's `q`, `page`, `pageSize`; inside a `Panel`: skeleton (`aria-busy`) / `InlineMessage` error (`patients.list.loadingError`) / `PatientListEmpty` (total 0, no `q`) / today's "no patients found" (no items on this page while there is a search, or a page past the last one — today any empty page shows it) / `PatientTable`. The exact rule: `total === 0 && !q` → empty clinic; otherwise `items.length === 0` → "no patients found".
- [X] T038 [US3] Rewrite `apps/web/src/features/patients/components/PatientForm/PatientForm.tsx` as create-only (contracts §2, data-model §5).
  - Remove the `mode: 'edit'` branch and `patientId` prop after a repository-wide search confirms no user (research R17).
  - `Panel`; rows full name + phone, email + date of birth, reason, notes (one per row at ≤ 640px); `TextField` / `TextAreaField` with the new `patients.fields.*` labels and the `patients.fields.optional` hint on optional fields; ids `fullName`, `phone`, `email`, `dateOfBirth`, `mainComplaint`, `notes` kept; phone `type="tel"` (as today); date `max` = today; `noValidate`; same zod resolver and submit payload (today's date-of-birth clean-up).
  - General error `InlineMessage` at the top of the card (today's text). Field errors as 015.
  - Footer: Cancel (`patient-form-cancel`, `secondary` `ButtonLink` to `/patients`) and Save (`patient-form-submit`, primary, `loading`, `patients.new.save`); at ≤ 640px `sticky bottom-[var(--pc-keyboard-inset,0px)]`, white, `pc-hair` top edge, two equal buttons. The page client calls `useKeyboardInset()` (T038a) so the footer stays above the on-screen keyboard where the browser does not resize the layout (iOS Safari).
  - On success: the 015 toast (`patients.new.saved`, success; the provider in `src/components/Toast/`, used as in `CalendarPageClient.tsx`), then `router.push('/patients')`.
- [X] T039 [US3] Rewrite `apps/web/src/app/[locale]/(app)/patients/new/NewPatientPageClient.tsx` (`pc-ui`, `pc-ground`, inner max 640px, `Breadcrumb` with `patients.breadcrumb` label and items מטופלים › מטופל חדש, `h1` `patients.new.title`, `PatientForm`), and in `new/page.tsx` add `generateMetadata` (`patients.new.title`) and `export const viewport = { interactiveWidget: 'resizes-content' }` (research R14). Confirm the rendered viewport meta still contains `width=device-width, initial-scale=1`.
- [X] T038a [US3] Keep the new-patient footer above the on-screen keyboard (FR-029, research R14).
  - `packages/utils/src/viewport/keyboardInset.ts`: `keyboardInset(layoutHeight, visualHeight, visualOffsetTop)` → `Math.max(0, Math.round(layoutHeight - visualHeight - visualOffsetTop))`; `src/viewport/index.ts`, the `"./viewport"` export in `package.json` and `export * as viewport` in `src/index.ts`, as T015 does for `patient`. Rebuild `@clinic/utils`.
  - `apps/web/src/lib/useKeyboardInset.ts`: while mounted, listens to `window.visualViewport` `resize` and `scroll` (when it exists), sets `--pc-keyboard-inset` in px on `document.documentElement` from `keyboardInset(window.innerHeight, vv.height, vv.offsetTop)`, and removes the variable on unmount. No React state, no inline style attribute.
  - Call it from `NewPatientPageClient.tsx` (T039). Where the browser resizes the layout (Chrome with `interactive-widget=resizes-content`), the inset is 0 and nothing changes.
- [X] T040 [P] [US3] In `apps/web/src/app/[locale]/(app)/patients/page.tsx` add `generateMetadata` (`patients.list.title`) following 015's reminders page; restyle `apps/web/src/app/[locale]/(app)/patients/loading.tsx` to 015's `RouteLoadingSpinner` on `pc-ground` inside `pc-ui` (research R21).
- [X] T041 [COORD] [US3] Walk the list and new patient in the built-in browser at 1440px and 390px in Hebrew and English: count, search, paging, both empty states (empty clinic only if the owner's data allows; otherwise by reading the code path), skeleton, create with toast, Cancel, sticky footer. Report differences from contracts §1–§2.

**Checkpoint**: the list and new-patient pages are complete in the new look.

---

## Phase 4: User Story 1 — The patient page as one long, navigable page (P1)

**Goal**: the record frame — header with age, "patient since" and quick actions; side menu / phone tabs that follow the scroll; the details with the next appointment; loading and not-found states.

**Independent test**: open a patient; jump to every section from the menu; the current entry follows the scroll; the age and the next appointment are right; "new appointment" opens with the patient chosen (spec US1). "New note" completes with T060.

- [X] T042 [P] [US1] Add `initialPatientId?: string` to `apps/web/src/features/appointments/components/AppointmentModal/AppointmentModal.tsx`; it seeds the form's default `patientId` (`appointment?.patientId ?? initialPatientId ?? ''`). Nothing else changes; every current caller behaves as before.
- [X] T043 [P] [US1] Create `apps/web/src/features/patients/components/PatientSection/PatientSection.tsx` (data-model §5): `Panel as="section"`, `id`, `aria-labelledby`, title row (`h2` 16px 600 with `tabIndex={-1}`, `badge?`, `actions?` at the end), body padding 14/18/18px (12/14/14px at ≤ 640px), `scroll-mt-[calc(var(--pc-header-h)+16px)] max-[640px]:scroll-mt-[calc(var(--pc-header-h)+64px)]`, rest attributes passed through (hooks).
- [X] T044 [P] [US1] Create `apps/web/src/features/patients/hooks/useSectionSpy.ts` (research R7): passive `scroll` and `resize` listeners throttled with `requestAnimationFrame`; reads each section's `getBoundingClientRect().top`; `offset` = header height + 24px (+ the tab row's height at ≤ 640px); `atBottom` when the page is scrolled to its end; calls `currentSectionId` from `@clinic/utils/patient`; returns the current id. Cleans up on unmount.
- [X] T045 [US1] Create `apps/web/src/features/patients/components/PatientSectionNav/PatientSectionNav.tsx` after T032 (contracts §3.3, data-model §5.1).
  - Props `current`, `counts` (`Partial<Record<PatientSectionId, number>>`; a missing count shows no badge), `onJump(id)`.
  - `<nav data-cy="patient-section-nav" aria-label={t('patients.record.nav.label')}>` with six `<a href="#patient-section-<id>" data-cy="patient-section-link" data-section={id}>`; current: `aria-current="location"`, weight 600, `pc-teal-soft` / `pc-teal-ink`; soon entries `pc-quiet` + `Badge tone="soon" size="sm"`; counts `Badge neutral sm`.
  - Click / Enter: `preventDefault`, then `onJump(id)`.
  - ≥ 641px: sticky column (`sticky self-start top-[calc(var(--pc-header-h)+20px)]` — `self-start`, because a stretched grid item cannot stick), links 38px. ≤ 640px: sticky row under the header (`top-[var(--pc-header-h)]`), white, `pc-hair` bottom edge, `overflow-x-auto` with no visible scrollbar, chips 36px; the current chip scrolled into view when it changes (row only, 16px margin; see research R7 as corrected in Phase C).
  - One element tree; the two looks are CSS (`max-[640px]:`), so the hooks exist once.
- [X] T046 [P] [US1] Create `apps/web/src/features/patients/components/TreatmentBadge/TreatmentBadge.tsx`: props `treatmentTypeId` and `types` (the list the page client loads once with `useTreatmentTypeList(true)` and passes down; the badge fetches nothing); `Badge tone="tint"` with `style={tintStyle(treatmentTint(colorHex))}` (`@clinic/utils/treatment-type`) and the type's name; archived types are in that list, so an old appointment still shows its treatment's name and colour; the neutral tint only when the id does not resolve or the colour is invalid (015 rule). The name is shown as stored, as the calendar's blocks show it.
- [X] T047 [P] [US1] Create `apps/web/src/features/patients/components/AppointmentStatusBadge/AppointmentStatusBadge.tsx`: `Badge neutral` with `StatusDot` and the name from the new patients-only keys `patients.record.status.*` (data-model §7.1: the mockup's "אושר" for `CONFIRMED`; the other four as today). `appointments.status.*` is not changed: the calendar keeps "מאושר" (FR-006). If `StatusDot showLabel` can only read `appointments.status`, render the dot without its label and the text from the new key beside it.
- [X] T048 [US1] Create `apps/web/src/features/patients/components/NextAppointmentValue/NextAppointmentValue.tsx` after T046 (research R8): from `nextAppointment(appointments, new Date())` — "היום, {time}" via `isSameLocalDay` and `patients.record.details.today`, otherwise "{date}, {time}" (`formatDateNumeric` and the existing time formatter of `@clinic/utils/date`), then `TreatmentBadge`; "—" when none; while the history query is pending, a `Skeleton` bar instead of any value (no "—" that only means "not loaded yet"); `data-cy="patient-next-appointment"`. Dates and times in `tabular-nums`.
- [X] T049 [US1] Create `apps/web/src/features/patients/components/PatientDetailsSection/PatientDetailsSection.tsx` (view mode; contracts §3.4, data-model §5): `PatientSection` with id `patient-section-summary`, title `patients.record.details.title`; `<dl>` 150px / 1fr (108px at ≤ 640px), in order phone, email, date of birth (`formatIsoDateNumeric` + `patients.record.details.dobWithAge` with `computeAge`), reason, next appointment (`NextAppointmentValue`), notes (`whitespace-pre-wrap`, not cut); "—" for empty values. Props carry the patient, `appointments` (or `undefined` while pending) and `treatmentTypes`, all from the page client; an `editing` slot is added in T054.
- [X] T050 [US1] Create `apps/web/src/features/patients/components/PatientRecordHeader/PatientRecordHeader.tsx` after T021, T023 (contracts §3.2, data-model §5.1).
  - `InitialsAvatar` with `size="lg"` and `className` carrying the phone size (`max-[640px]:` 52px, radius 12px, 18px text; layout only, no `useIsMobile`; T021's block accepts a `className` for size overrides), `h1` name, line `patient-age` "גיל {age}" (only with a date of birth) · `patients.record.since` with `formatMonthYear(createdAt)`.
  - Actions: "סיכום" (`patient-quick-note`, secondary, `note`), "תור" (`patient-quick-appointment`, primary, `cal`); ≥ 641px: Edit (`edit-patient`, secondary, `pencil`, disabled while editing) and `ActionMenu` (`patient-more`, `patients.record.more`) with Delete (`delete-patient`, danger); ≤ 640px: the two quick actions share the row with a bordered `ActionMenu` holding Edit and Delete. `useIsMobile` decides, so each hook is rendered once.
  - Props: callbacks `onQuickNote`, `onQuickAppointment`, `onEdit`, `onDelete`, and `editing`.
- [X] T051 [US1] Rewrite `apps/web/src/app/[locale]/(app)/patients/[id]/PatientDetailPageClient.tsx` after T042–T050 (research R6, R8, R9, R21; contracts §3).
  - Loading: breadcrumb with a skeleton name, header skeleton, three section skeletons, and a visually hidden `h1` (`patients.record.tabTitle`). Not found: breadcrumb (מטופלים only) and a `Panel` whose message is the page's `h1` (`patients.profile.notFound`).
  - Loaded: `pc-ui` on `pc-ground`, inner max 1280px; wrapper `data-cy="patient-profile"`; `Breadcrumb`; `PatientRecordHeader`; grid `[200px_1fr]` gap 28px (one column at ≤ 640px) with `PatientSectionNav` and the sections column (gap 18px).
  - Queries: today's patient query; the history query `useAppointmentList({ from: APPOINTMENT_HISTORY_FROM, to: APPOINTMENT_HISTORY_TO, patientId })` with the T032 constants — never a newly computed date, so the key equals the history section's and React Query sends one request; `useTreatmentTypeList(true)` — **including archived types**, because a patient's history reaches back to treatments that have since been archived (the treatment-types page already calls it this way); notes and attachments for the counts (data-model §2.1).
  - Jump: `scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })` on the section, then `focus({ preventScroll: true })` on its `h2`.
  - Quick appointment: `AppointmentModal` `mode="create"`, `initialPatientId`, `initialStartsAt={nowDatetimeLocalValue()}`, `onSubmit` awaiting `useCreateAppointment().mutateAsync(values)` then closing, exactly as `CalendarPageClient`'s create branch (research R9).
  - Quick note: sets `newNoteOpen` and jumps to the notes section (the notes section consumes it in T060).
  - Until Phase 5, the Appointments, Clinical notes and Documents sections render today's components (`PatientAppointmentHistory`, `StandaloneNotesCard`, `DocumentsCard`) unchanged inside the sections column. Leave no Heartwood wrapper of the page itself.
  - Edit and Delete: the header's `onEdit` / `onDelete` are wired in T054 and T055 (batch F). In this task they only set the page client's `editing` / `deleteOpen` state, which nothing reads yet; batch E's review does not expect editing or deleting to work. The page is not shipped between batches E and F.
- [X] T052 [P] [US1] In `apps/web/src/app/[locale]/(app)/patients/[id]/page.tsx` add `generateMetadata` → `patients.record.tabTitle` (no patient name; FR-040).
- [X] T053 [COORD] [US1] Walk the record frame at 1440px and 390px in Hebrew: header, breadcrumb, age with and without a date of birth; next appointment (today, later, none, cancelled-only); quick appointment opens with the patient chosen and the booking shows in the history; the menu jump to Summary. The full menu and scroll checks wait for T068, when every section has its id.

**Checkpoint**: the record frame works; the three content sections still show today's components.

---

## Phase 5: User Story 2 — Every patient action of today keeps working in the new look (P1)

**Goal**: edit, delete, appointments with filters and notes, every note in the notes section, documents with upload, view, download and the new delete.

**Independent test**: run every flow of spec "What exists today" plus document delete (spec US2); the requests and payloads are the same as `HEAD` (contracts §7).

- [X] T054 [US2] Create `apps/web/src/features/patients/components/PatientDetailsEditForm/PatientDetailsEditForm.tsx` (contracts §3.4): today's six fields with ids `profile-fullName`, `profile-phone`, `profile-email`, `profile-dateOfBirth`, `profile-mainComplaint`, `profile-notes`; `TextField` / `TextAreaField` with the `patients.fields.*` labels and the `patients.fields.optional` hint on optional fields (the mockup's words, as the new-patient form; not today's `patients.form.*` labels), phone `type="tel"`; Save (`save-patient-edit`, `patients.form.submitEdit` / submitting — unchanged shared keys) and Cancel; general error `InlineMessage`; `PATCH /patients/:id` through today's mutation with `patientUpdatePayload(values)`; closes on success. Wire it into `PatientDetailsSection` (edit mode replaces the `<dl>`) and the page client's `editing` state (`enterEdit` / `handleSave` as today, contracts §8).
- [X] T055 [US2] In `PatientDetailPageClient.tsx`, after T024 and T054: Delete from the header opens `ConfirmDialog` (`patients.record.deleteTitle`, today's `profile.deleteConfirm`, `common.confirm` with `confirmAttrs={{ 'data-cy': 'confirm-delete-patient' }}`, `common.cancel`); confirm runs today's delete mutation, then `router.push('/patients')`; on failure the dialog stays with `patients.record.deleteError`.
- [X] T056 [P] [US2] Restyle `apps/web/src/features/soap-notes/components/SoapNoteForm/SoapNoteForm.tsx` after T028a (data-model §5): `TextAreaField` for the four sections with their `data-testid`s kept; field errors as 015 tooltips carrying `soap-error-subjective` … through `errorAttrs`; Save (`soap-save`, primary) and Cancel (secondary). The element ids are built with `useId()` (prefix + section name) instead of today's fixed `soap-subjective` …, because with every note listed two forms can be open at once (no Cypress spec uses these ids; only the `data-testid`s). Add `autoFocusFirst?: boolean` that calls react-hook-form's `setFocus('subjective')` after mount. `onValid` unchanged.
- [X] T057 [P] [US2] Restyle `apps/web/src/features/soap-notes/components/SoapNoteItem/SoapNoteItem.tsx` (data-model §5): `soap-note-item`; collapsed toggle (date via `formatDateNumeric(iso, locale)` from `@clinic/utils/date`, `tabular-nums` · `TreatmentBadge` when linked · assessment line truncated) and Edit (`edit-soap-note`, quiet, `pencil`); expanded S/O/A/P grid (22px letter column, letters `pc-teal-ink` 600) and the created / updated line (dates through `formatDateNumeric` in the page's language — no `isoToLocalDate`, which uses the browser's language); editing shows `SoapNoteForm`. New optional props `date` (the date to show; default the note's `createdAt`), `appointment` (`{ startsAt, treatmentTypeId } | null`) and `treatmentTypes` (passed down, not fetched).
- [X] T058 [US2] Restyle `apps/web/src/features/patients/components/PatientAppointmentHistory/AppointmentRow.tsx` after T046, T047, T056 (data-model §5): row toggle (`appointment-history-row-toggle`, `aria-expanded`) with date (`formatDateNumeric(startsAt, locale)`, replacing `isoToLocalDate`) · time range (`formatTimeRange`, as today) in `tabular-nums`, `TreatmentBadge`, `AppointmentStatusBadge` at the end, `down` chevron rotating; expanded: appointment notes, the SOAP block (S/O/A/P), `SoapNoteForm` for add / edit; hooks `appointment-history-row`, `add-soap-note`, `edit-linked-soap-note` kept; add / edit logic unchanged.
- [X] T059 [US2] Restyle `apps/web/src/features/patients/components/PatientAppointmentHistory/PatientAppointmentHistory.tsx` after T011, T028b, T043, T058 (contracts §3.4): `PatientSection` (id `patient-section-appointments`, `data-testid="patient-appointment-history"`, title `patients.profile.history.title` + count badge), status `SelectField` in the title row (label `patients.profile.history.filterStatus` with `hideLabel` from T028b, `onChange` guarded by `isAppointmentStatusFilter`, no cast; option names from `patients.record.status.*`, "all" from `filterAll`); from / to `TextField type="date"` and Clear (`quiet`, shown when `hasActiveFilter`) under the title; `filterAppointments`; list `max-h-[384px] overflow-y-auto` (today's `max-h-96`); empty messages as today. It receives `treatmentTypes` from the page client and passes them to its rows. It keeps its own `useAppointmentList` call but with the T032 constants `APPOINTMENT_HISTORY_FROM` / `APPOINTMENT_HISTORY_TO` in place of its module constants (same values, same key as the page client's call, one request). Its sort (`compareByIsoDesc`) and loading state stay as today.
- [X] T060 [US2] Create `apps/web/src/features/soap-notes/components/PatientNotesSection/PatientNotesSection.tsx` after T012, T056, T057 (research R10, contracts §3.4): props `patientId`, `appointments` and `treatmentTypes` from the page client (it fetches only `useSoapNoteList`, as today), `formOpen`, `onFormOpenChange`; `PatientSection` (id `patient-section-notes`, `data-testid="unlinked-notes-section"`, title `patients.profile.soap.standaloneTitle` + count of all notes, "סיכום חדש" `add-unlinked-soap-note` primary, size `md` — the `Button` block has no smaller size and none is added for one button); props `formOpen` and `onFormOpenChange` (the page client's `newNoteOpen`); the form at the top with `autoFocusFirst` when opened by the quick action; `noteListItems(notes, appointments)` rendered as `SoapNoteItem`s, each showing `item.date` (the same date the list is sorted by); inner scroll `max-h-[256px] overflow-y-auto` (today's `max-h-64` in `StandaloneNotesCard`). The new note is created unlinked, as `StandaloneNotesCard` does today.
- [X] T061 [P] [US2] Create `apps/web/src/features/patients/components/DocumentDropArea/DocumentDropArea.tsx` (data-model §5): dashed 1.5px `pc-field` edge, radius 10px, padding 16/18px, white; `upload` icon 22px; `patients.profile.attachments.dropHint` + quiet link-styled button `patients.profile.attachments.choose` (`attachment-select-btn`) that opens the file input; `limits` line 13px; drag-over state `pc-teal` edge and `pc-teal-soft` ground; `onDrop` passed in (today's `handleDrop`).
- [X] T062 [P] [US2] Create `apps/web/src/features/patients/components/DocumentRow/DocumentRow.tsx` after T023 (data-model §5, contracts §3.4): `attachment-item`; `file` / `image` icon; name (`<bdi>`, truncated, `title`); size `pc-quiet` `tabular-nums` `<bdi>`; ≥ 641px icon buttons View (`attachment-view`, images and PDFs only), Download (`attachment-download`, pending label as today), Delete (`attachment-delete`), each with an `aria-label`; ≤ 640px an `ActionMenu` (`attachment-more`, `patients.profile.attachments.fileActions`) with the same items carrying the same hooks. `useIsMobile` decides.
- [X] T063 [US2] Create `apps/web/src/features/patients/components/DocumentsSection/DocumentsSection.tsx` after T031, T061, T062, replacing `DocumentsCard` (contracts §3.4, §3.5).
  - `PatientSection` (id `patient-section-documents`, title `patients.profile.attachments.documentsTitle` + count); hidden input `attachment-input` with today's `accept`; `DocumentDropArea` (≥ 641px) or a full-width `secondary` "העלאת קובץ" button with `attachment-select-btn` (≤ 640px); uploading and upload-error `InlineMessage`s; list of `DocumentRow`; loading / error / empty.
  - Move `handleFileChange`, `handleDrop`, `handleDownload`, `triggerDownload` and the upload flow from `DocumentsCard` **unchanged** (contracts §8).
  - Delete: `ConfirmDialog` (`deleteTitle`, `deleteBody` with the file name, `patients.profile.attachments.delete` with `confirm-delete-attachment`, `common.cancel`); confirm awaits `useDeleteAttachment(patientId).mutateAsync(id)` (whose `onSuccess` returns the `invalidateQueries` promise, so the row is gone when it resolves) then closes; an effect that runs after the dialog has unmounted (for example keyed on a `focusDocumentsTitle` flag set on success) focuses the documents section's `h2` — the page is inert while the modal is open, and the row's button no longer exists for the dialog to return to (FR-038); failure shows `deleteError` and the row stays.
  - The viewer state as in `DocumentsCard`.
- [X] T064 [US2] Move `apps/web/src/features/patients/components/AttachmentViewerModal/AttachmentViewerModal.tsx` onto `Dialog` after T026 (research R13): `variant="center" width="lg" closeOnBackdrop`, height `h-[min(80vh,720px)]`, `data-cy="attachment-viewer-modal"` on the dialog, header `h2` file name (truncated, `title`) and Close (`attachment-viewer-close`, `aria-label` `closeViewer`); body `pc-fill`, `Spinner` while loading, `InlineMessage` on error. Remove its own `showModal` / `close` effect. **The fetch-to-blob lifecycle stays line for line** (`useAttachmentViewUrl`, `fetch` + `AbortController`, `useObjectUrlForBlob`, `<img>` / `<iframe>` with `referrerPolicy="no-referrer"`, `attachment-viewer-image`, `attachment-viewer-iframe`).
- [X] T065 [US2] In `PatientDetailPageClient.tsx`, after T059, T060, T063: replace today's three components with `PatientAppointmentHistory` (restyled), `PatientNotesSection` and `DocumentsSection`; pass the counts to `PatientSectionNav` (appointments unfiltered, all notes, documents; absent while loading); wire `newNoteOpen` to `PatientNotesSection` so the quick note opens the form, scrolls there and focuses Subjective.
- [X] T066 [COORD] [US2] After T004 and T065, walk every flow on a test patient of the owner's choosing (never a real patient's documents): edit and cancel, delete patient (cancel only, unless the owner agrees to a throwaway patient), filters, row expand and add / edit a SOAP note, the same note seen in both places, new note from the section and from the quick action, upload, view (image and PDF), download, document delete (cancel, then confirm on a test file) and its audit row (read-only query). Compare the network requests with contracts §7.

**Checkpoint**: every action works in the new look; the page has no Heartwood left except the "coming soon" placement of Phase 6.

---

## Phase 6: User Story 4 — "Coming soon" sections (P2)

**Goal**: the five placeholder sections, placed as in the mockup, with no data.

**Independent test**: the five sections show title, badge, icon and one line; nothing else, and no patient data is read (spec US4, SC-005).

- [X] T067 [US4] In `PatientDetailPageClient.tsx`, after T027 and T065, place the five "coming soon" sections (contracts §3.4, data-model §2.1): inside the Summary area after the details, "Points in the last treatment" (`pulse`) and "Diagnosis" (`eye` or the mockup's icon) side by side from 1024px and stacked below, then "Treatment series" (`refresh`); after Clinical notes, "Herbal prescriptions" (`patient-section-herbs`); after Documents, "Receipts" (`patient-section-receipts`). Each is a `PatientSection` with its title, `Badge tone="soon"` with `data-testid="coming-soon-badge"` and `ComingSoon layout="section"` with the `patients.record.soon.*` texts. Icons as the mockup draws them: Points `pulse`, Diagnosis `eye`, Series `refresh`, Herbal prescriptions `leaf`, Receipts `receipt` (all exist in `iconPaths.ts`). No props carry patient data.
- [X] T068 [COORD] [US4] Check the five sections in both languages and at 1440 / 1024 / 768 / 390px: placement, texts, no fields, figures, dates or buttons; read the code to confirm no patient data reaches them (SC-005). Then check the side menu and phone tabs on the complete page: every entry jumps with its title visible below the header (and below the tab row on phones), the current entry follows scrolling including the last section (Receipts), the counts match the sections, and the quick "new note" lands in the notes section with the focus in Subjective (US1 AS-4, AS-5, AS-7).

---

## Phase 7: User Story 5 — Patients pages on a phone (P2)

**Purpose**: the phone layouts are built inside the component tasks above (each names its ≤ 640px look, so no file is edited twice). This phase checks them as a whole and fixes what the walk finds.

- [X] T069 [COORD] [US5] Walk at 360px and 390px in Hebrew and English (research R14, contracts §1–§3): list rows without email; new patient one field per row with the sticky footer, including with the on-screen keyboard emulated as far as the built-in browser allows (the owner checks a real phone at Phase D); header with the two quick actions and the bordered "more" (Edit, Delete); sticky tab row scrolling sideways with the current chip in view; documents "upload file" button and per-file "more"; touch targets ≥ 44px except where the mockup draws smaller (tab chips 36px); new appointment full-screen.
- [X] T070 [US5] Fix the differences T069 reports, in the files of the task that owns each element.

---

## Phase 8: User Story 6 — Hebrew and English, every width, keyboard and contrast (P1)

- [X] T071 [COORD] [US6] Walk the three pages, the menus and dialogs in Hebrew and English at 360, 768, 1024, 1440 and 1920px (SC-006, SC-007): no sideways page scrolling; mirror in English (side menu side, arrows, button order); a keyboard-only pass in contracts §4's order (menus, both confirmations, the viewer: focus in, Escape, focus back to the opener); a contrast check of text on tints, status badges, avatar grounds, soon badges and the drop-area edge; reduced motion (no smooth scroll, no shimmer); the three tab titles in both languages, without the patient's name; no Heartwood colour, font or shape (SC-001).
- [X] T072 [US6] Fix the differences T071 reports, in the files of the task that owns each element.

---

## Phase 9: Clean-up (FR-043, research R17)

**Purpose**: delete what only the old patients pages used. Search the whole repository before each deletion (`grep -rn` over `apps/` and `packages/`, including `cypress/`). If a user remains, keep the item and report it.

- [X] T073 [P] Delete `apps/web/src/features/patients/components/PatientProfile/`, `apps/web/src/features/patients/components/DocumentsCard/` and `apps/web/src/features/patients/components/_shared/` (all seven files).
- [X] T074 [P] Delete `apps/web/src/features/soap-notes/components/StandaloneNotesCard/` and `apps/web/src/features/soap-notes/components/SoapNoteList/`.
- [X] T075 [P] Delete `apps/web/src/features/patients/api/usePatientAttachments.ts`.
- [X] T076 [P] Delete `apps/web/src/components/ui/icons/{CalendarIcon,ChevronDownIcon,ChevronRightIcon,DownloadIcon,EyeIcon,FileEditIcon,FileTextIcon,ImageIcon,PaperclipIcon,TrashIcon,UploadIcon}.tsx` and their barrel exports if any. `CheckIcon`, `CloseIcon`, `LeafIcon`, `PencilIcon` and `PlusIcon` stay.
- [X] T077 Delete `formatDobWithAge` from `packages/utils/src/date/display.ts` and its export, after T073; also delete `isoToLocalDate` if the repository-wide search finds no user left after T057, T058 and T073 (research R17). Rebuild `@clinic/utils`.
- [X] T078 Delete the keys of data-model §7.3 from both `apps/web/messages/he.json` and `en.json`, each after a repository-wide search for the key (also search for dynamic key prefixes such as `` t(`profile.attachments.${…}`) ``). `patients.form.back` is the one `patients.form.*` key deleted (its only user, the old back link, is gone); this is the single exception to the "`patients.form.*` is not changed" rule.
- [X] T079 Search `apps/web/src/styles/` and `apps/web/src/styles/globals.css` for Heartwood rules used only by the patients pages or the notes (class or variable names found only in the deleted files). Delete those; report any that remain in use elsewhere.

---

## Phase 10: Tests [ASK] (Principle V, FR-042, research R18)

**Purpose**: the tests the Definition of Done needs. **Every task here waits for the owner's approval.**
- Jest runs only the named files: `pnpm --filter @clinic/utils test -- <names>`.
- The API E2E runs only its spec: `pnpm --filter api test:e2e -- attachment-delete` (on this machine there is no Docker, so `bootTestDatabase` uses the local `clinic_test` database: it applies the migrations, including 017's, and empties its tables. It never touches the development database `clinic`).
- Cypress specs are written here but run only on the test stack (CI), never against the development API.

- [X] T080 [P] [ASK] Jest `packages/utils/src/patient/nextAppointment.test.ts` and `avatarTint.test.ts`: future, past-only, cancelled-only, none, one exactly now, ties, unsorted input; avatar: stable per id, always 1–7, `''` → 1 (SC-004).
- [X] T081 [P] [ASK] Jest `packages/utils/src/patient/appointmentFilter.test.ts` and `noteListItems.test.ts`: every status, `ALL`, from only, to only, both inclusive, the type guard, `hasActiveFilter`; notes: linked, unlinked, appointment missing from the list, newest first, equal times stable. Also: a note written today for last month's appointment sorts by the appointment's date (the date it shows), not by when it was written; a linked note whose appointment is not in the list falls back to its own `createdAt`.
- [X] T082 [P] [ASK] Jest `packages/utils/src/patient/currentSection.test.ts` and `updatePayload.test.ts`: empty, above the first, between, exactly at a top, `atBottom`; payload: empty email and date of birth dropped, others kept unchanged.
- [X] T083 [P] [ASK] Add cases to `packages/utils/src/date/display.test.ts`: `formatDateNumeric`, `formatIsoDateNumeric` (no UTC shift near midnight), `formatMonthYear` in `he` and `en-US`, `isSameLocalDay`; and `computeAge` (birthday today, the day before, 29 February in a leap and a non-leap year, under one year).
- [X] T083a [P] [ASK] Jest `packages/utils/src/viewport/keyboardInset.test.ts`: no keyboard (0), keyboard open, visual viewport scrolled (`offsetTop`), rounding, never negative.
- [X] T084 [ASK] Create `apps/api/test/e2e/patients/attachment-delete.e2e-spec.ts` following `attachment-view.e2e-spec.ts`'s setup, with the groups of contracts/api-attachment-delete.md §4: auth (401 without a token), not-found validation (unknown patient, unknown attachment, another patient's attachment, already deleted), tenant isolation (clinic B gets 404 and the row is untouched), happy path (204; the list no longer has it; view-url and download-url 404; one `ATTACHMENT_DELETE` audit row with the metadata; the stored object not touched).
- [X] T085 [P] [ASK] Update `apps/web/cypress/e2e/patients-crud.cy.ts` per research R18: delete through `patient-more` → `delete-patient` → `confirm-delete-patient` in the dialog.
- [X] T086 [P] [ASK] (Optional hardening) Update `apps/web/cypress/e2e/soap-note-form.cy.ts` per research R18 (each test signs up a fresh clinic, so the test should still pass unchanged; this only makes it robust to every note being listed): scope the unlinked-note edit test to `[data-testid="unlinked-notes-section"]` and the note's text.
- [X] T087 [P] [ASK] Update `apps/web/cypress/e2e/attachment-view.cy.ts` per research R13 / R18: close by a click outside the dialog's box.
- [X] T088 [P] [ASK] Create `apps/web/cypress/e2e/patients-redesign.cy.ts` per research R18, following the existing specs' fixtures: list count and empty state; new patient Cancel and toast; side menu jump and `aria-current`; quick note focuses Subjective; quick appointment with the patient chosen; document delete (cancel, confirm); at 390px: tabs, header "more" with Edit, document "more".
- [ ] T089 [ASK] Check the Cypress results of the owner's pull request (CI runs the whole suite on pull requests to `master`; there is no local test stack): read T085–T088; confirm `routing-flattening.cy.ts`, `new-patient-and-appointment.cy.ts`, `existing-patient-appointment.cy.ts`, `global-patient-search.cy.ts` and `patient-picker-initial-list.cy.ts` still pass unchanged; compare the suite with `master` and report only new failures.

---

## Phase 11: Polish and gates

- [X] T090 [COORD] Record the hook inventory after the change in `specs/017-patients-redesign/hook-inventory.md`, under the "After" heading, with the same scope as T001 plus the new components. Every "Before" hook except `documents-accordion-toggle` must exist once, on an element playing the same role, at both 1440px and 390px; the new hooks must be as in contracts §5.2 (SC-008).
- [X] T091 [COORD] Record the speed after the change in `baseline-performance.md`, under the same conditions as T002 and the same patient. Each median must be within 10% of the T002 baseline (SC-009). If not, report it; repeat on a production build only if the owner agrees (research R19).
- [X] T091a [COORD-added in Phase C after T091] The patient page measured 388 ms median against 336 ms before (+15%, over SC-009's 10%). The data requests run in parallel and take about 25 ms; the delay is before the first API call (page JavaScript). In `PatientDetailPageClient.tsx`, load `AppointmentModal` only when it opens (`next/dynamic`, client only, no loading UI; keep the `AppointmentModalProps` type import), so the quick-appointment dialog and its dependencies leave the page's first load. No other change. Then T091 is re-measured.
- [X] T092 Run `pnpm turbo run typecheck` (zero errors).
- [X] T093 Run `pnpm turbo run lint` (zero errors; existing warnings are noted, not fixed).
- [X] T094 [COORD] Run `pnpm turbo run build` once, last (CLAUDE.md §7). It can clash with the dev server's `.next`, so the coordinator runs it with the owner's dev server in mind and reports the result.
- [X] T095 [COORD] Do a final pass of quickstart §3 and write the gate report for the owner (Phase D), including the list of ✚ Hebrew and ✎ English texts (data-model §7) for the owner to approve on the finished pages (FR-006), and the real-phone check of the sticky footer (FR-029). State plainly that 017 does not meet the Definition of Done (CLAUDE.md §7) until T080–T088 are written and green and T094 succeeds.

---

## Dependencies and Execution Order

- **Phase 1** comes first. T001 and T002 record the "before" state, before any batch. **T003 and T004 run together at the owner's moment and block T005–T008** (and T031's use against the running API, T066).
- **Phase 2** blocks every story. Inside it:
  - T005, T006 → T007 → T008;
  - T009–T014 → T015; T016 is independent; then `@clinic/utils` is built;
  - T017 → T025; T018 → T023 → T024 (with T026 independent); T020 → T027;
  - T019, T021, T022, T026, T028, T028b, T029, T030, T032 are independent; T028 → T028a; T031 is independent of the server code at compile time.
- **Phase 3 (US3)** needs Phase 2: T033–T035 first; T036 → T037; T038 → T039; T040 independent; T041 last.
- **Phase 4 (US1)** needs Phase 2: T042–T047 first (T046 → T048); T048 → T049; T050; then T051; T052 independent; T053 last.
- **Phase 5 (US2)** needs Phase 4 (T051 is the page it changes): T054 → T055; T056, T057 → T058 → T059; T056, T057 → T060; T061, T062 → T063; T064; then T065; T066 last (and after T004).
- **Phase 6 (US4)** needs T065. **Phase 7 and Phase 8** need Phases 3–6. **Phase 9** needs Phases 3–8 (the last users are gone). **Phase 10** needs the owner's agreement; each test needs its code. **Phase 11** is last; T094 comes after T092 and T093.

Files edited by more than one task, in this order:
- `PatientDetailPageClient.tsx`: T051 → T054 → T055 → T065 → T067 (→ T070, T072 fixes).
- `PatientDetailsSection.tsx`: T049 → T054.
- `PatientAppointmentHistory.tsx`: T032 (constants import only) → T059.
- `TextField.tsx`: T028 → T028a. `TextAreaField.tsx`: T028a only. `SelectField.tsx`: T028b only.
- `NewPatientPageClient.tsx`: T039 → T038a (run T038a right after T039).
- `packages/utils/src/index.ts` and `package.json`: T015 → T038a.
- `ComingSoon.tsx`: T027 only. `Dialog.tsx`: T026 only.
- `packages/utils/src/date/display.ts`: T016 → T077.
- `apps/web/messages/{he,en}.json`: T030 → T078.

### Batches for the implementer (run one at a time, each followed by review)

| Batch | Tasks | Notes |
|---|---|---|
| A | T005–T008 | server document delete (only after T004) |
| B | T009–T016 | pure logic and the `patient` subpath |
| C | T017–T032 (with T028a, T028b) | tokens, icons, blocks, the hook move, messages, data hooks |
| D | T033–T040, T038a | US3: list and new patient, keyboard inset |
| E | T042–T052 | US1: the record frame |
| F | T054–T065 | US2: every action and document delete |
| G | T067 | US4: "coming soon" sections |
| H | T070, T072 | fixes from the walks |
| I | T073–T079 | clean-up |
| J | T080–T088 | tests, only with the owner's agreement (any subset the owner approves) |
| K | T092, T093 | typecheck and lint |

Batches B and C do not depend on A and may run before T003/T004 if the owner's moment has not come yet; A must still come before F.

The coordinator's tasks (`[COORD]`):
- T001 and T002 before the first batch of any kind; T003 then T004 together at the owner's moment, before batch A;
- T041 after D, T053 after E, T066 after F, T068 after G;
- T069 and T071 before H;
- T089 with J;
- T090, T091, T094 and T095 at the end.

### Parallel examples

- Phase 2 logic: T009–T014 touch different files.
- Phase 2 blocks: T019, T020, T021, T022, T026 and T028 touch different files and need nothing but the tokens.
- Phase 5: T056 and T057; T061 and T062.
- Phase 10: every Jest file, and every Cypress file.

The owner's coordinator rules run implementer batches one at a time. `[P]` marks independence inside a batch, not parallel agents.

## Implementation Strategy

- **MVP**: Phases 1–3. The list and new-patient pages are in the new look and the document delete exists on the server.
- **Increment 2**: Phases 4–5. The patient page is in the new look with every action. This is the first increment the owner could ship, since FR-005 forbids a mixed page.
- **Increment 3**: Phase 6 ("coming soon"), then the phone and accessibility walks (Phases 7–8).
- **Completion**: Phases 9–11. 017 is not done until the agreed tests are green and `pnpm turbo run build` succeeds (CLAUDE.md §7).

## Requirement coverage

| Requirement | Tasks |
|---|---|
| FR-001, SC-001 | T017–T028, T033–T040, T043–T051, T054–T064, T067, T071 |
| FR-002, SC-002 | global rules, contracts §7–§8, T011, T014, T036, T038, T051, T054–T065, T066 |
| FR-003 | T042, T044–T051, T060, T063, T065, T067 (nothing else added) |
| FR-004 | T067, T068 (no demo content in any task) |
| FR-005 | T037, T039, T051, T065, T067, T073–T079 |
| FR-006 | T030, T078, T095 |
| FR-007 | T010, T021, T033, T036, T037 |
| FR-008 | T034, T035, T037 |
| FR-009 | T033, T036, T037 |
| FR-010 | T022, T028, T038, T039 |
| FR-011 | T038 |
| FR-012 | T043, T045, T050, T051 |
| FR-013 | T016, T049, T050, T083 |
| FR-014, SC-004 | T009, T048, T049, T080 |
| FR-015, SC-003 | T042, T050, T051, T056, T060, T065 |
| FR-016 | T013, T032, T043–T045, T051, T065 |
| FR-017 | T023, T024, T050, T054, T055 |
| FR-018 | T049 |
| FR-019 | T025, T040, T051 |
| FR-020, FR-021 | T011, T028b, T046, T047, T051 (archived types), T058, T059 |
| FR-022 | T012, T057, T060, T065 |
| FR-023 | T056, T058, T060 |
| FR-024 | T061–T063 |
| FR-025 | T026, T064 |
| FR-026, FR-027, FR-028, SC-005 | T027, T067, T068 |
| FR-029 | T036, T038, T038a, T039, T069, T083a |
| FR-030 | T045, T050 |
| FR-031 | T050 |
| FR-032 | T062, T063 |
| FR-033 | T023, T045, T069 |
| FR-034 | nothing to build: no header change in any task |
| FR-035 | global rules (direction), T022, T036, T057, T058, T071 |
| FR-036, SC-006 | T071 |
| FR-037, SC-007 | T021, T061, T071 |
| FR-038 | T023, T024, T051, T064, T071 |
| FR-039 | T025, T051, T071 |
| FR-040 | T039, T040, T052 |
| FR-041, SC-008 | T001, T028a, T056, T090, contracts §5 |
| FR-042 | T085–T089 (research R18) |
| FR-043 | T029, T038, T073–T079 |
| FR-044 | T024, T031, T062, T063 |
| FR-045, FR-046, SC-010 | T003–T008, T084, T066 |
| SC-009 | T002, T091 |
| Edge cases (spec) | long names, file names, emails: T036, T049, T050, T062 (truncate + `title`). Phone and email direction: global rules, T036, T049. 29 February and under one year: T016, T083. Next appointment later today / cancelled only: T009, T048, T080. Treatment without a valid colour: T046. Hundreds of appointments or notes: T059, T060 (inner scroll), T045. Nothing at all (counts 0, empty messages): T045, T059, T060, T063, T065. Deleted in another tab / unknown id: T051. Refused upload, two uploads, viewer failure: T063, T064. Search typed quickly / opened with `q` and `page`: T033, T036, T037. New appointment on a phone: T051, T069. English length 768–1280px: T071. Reduced motion: T025, T051, T071. Rubik fails: T071. Toast or header menus over the page: T023 (`z-40`), T071. Deleted document from an address obtained earlier: T005, T084. |
