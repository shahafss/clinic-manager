# Data Model: Patients Redesign (017)

**Feature**: `017-patients-redesign` | **Date**: 2026-12-10

One stored-data change (document delete, §1). Everything else is the display model of the patients pages, the pure functions, the building blocks and components, the messages and the deletions. Visual values come from the approved mockup (`apps/web/.impeccable/mocks/round5/src/app.css` — `.page`, `.inner`, `.ptop`, `.card`, `.crumbs`, `.badge`, `.av`, `.sk`, `.tbl`, `.dl`, `.pthead`, `.ptgrid`, `.side`, `.stack`, `.two`, `.soonbox`, `.arow`, `.notei`, `.soap`, `.drop`, `.prow`, `.stick`, `.tabsx`, `.phone …`). Where the spec and the mockup disagree, the spec wins (plan.md lists each case).

---

## 1. Stored data (FR-044 to FR-046)

### 1.1 `packages/db/prisma/schema.prisma`

```prisma
model Attachment {
  id         String    @id @default(cuid())
  clinicId   String
  clinic     Clinic    @relation(fields: [clinicId], references: [id])
  patientId  String
  patient    Patient   @relation(fields: [patientId], references: [id])
  fileName   String
  storageKey String
  mimeType   String
  sizeBytes  Int
  uploadedAt DateTime  @default(now())
  deletedAt  DateTime? // NEW (017): set when a user deletes the document; the row and the stored file are kept (FR-046)

  @@index([clinicId, patientId])
  @@index([patientId])
}

enum AuditAction {
  ATTACHMENT_VIEW
  ATTACHMENT_DOWNLOAD
  ATTACHMENT_DELETE // NEW (017)
}
```

No index on `deletedAt` (a patient has a handful of documents; the existing `patientId` index serves the filtered list).

### 1.2 Migration `packages/db/prisma/migrations/<timestamp>_017_attachment_soft_delete/migration.sql`

```sql
ALTER TYPE "AuditAction" ADD VALUE 'ATTACHMENT_DELETE';
ALTER TABLE "Attachment" ADD COLUMN "deletedAt" TIMESTAMP(3);
```

Generated with `prisma migrate diff`, which touches no database (research R3); applied to the development database only at T004.

### 1.3 Rules

| Rule | Where |
|---|---|
| A document with `deletedAt` set is invisible to every read | `tenant-prisma.ts`: `SOFT_DELETE_MODELS = new Set(['Patient', 'Appointment', 'Attachment'])` |
| Delete = set `deletedAt = now()`; nothing else in the row changes; the stored object is not touched | `PatientService.deleteAttachment` |
| Each delete writes one `AuditLog` row in the same transaction | `AuditService.attachmentDeleteWrite` + `$transaction([...])` |
| Audit row: `action ATTACHMENT_DELETE`, `resourceType 'Attachment'`, `resourceId` = attachment id, `userId` = caller, `clinicId` = tenant, `metadata { fileName, mimeType, patientId, ipAddress, userAgent }` | same |
| Delete of an unknown, another patient's, another clinic's or already deleted document → 404 "Attachment not found"; of an unknown or other-clinic patient → 404 "Patient not found" | same |
| Restore = clear `deletedAt` by hand (no app feature) | — |

Wire shapes do not change: `AttachmentResponse` does not expose `deletedAt` (deleted rows are never returned).

---

## 2. Display model

### 2.1 Patient page sections

```ts
// apps/web/src/features/patients/lib/patientSections.ts (data, no logic)
export const PATIENT_SECTIONS = [
  { id: 'summary',      navKey: 'record.nav.summary',      soon: false },
  { id: 'appointments', navKey: 'record.nav.appointments', soon: false },
  { id: 'notes',        navKey: 'record.nav.notes',        soon: false },
  { id: 'herbs',        navKey: 'record.nav.herbs',        soon: true  },
  { id: 'documents',    navKey: 'record.nav.documents',    soon: false },
  { id: 'receipts',     navKey: 'record.nav.receipts',     soon: true  },
] as const;
export type PatientSectionId = (typeof PATIENT_SECTIONS)[number]['id'];
```

DOM ids are prefixed (`patient-section-summary`, …) to avoid clashes with other ids on the page. The Summary target is the Details section; the three clinical "coming soon" sections sit after it inside the Summary area and have no entry of their own (spec Assumptions).

| Section | Content | Count in menu |
|---|---|---|
| Summary | Details (view / edit), then Points in the last treatment + Diagnosis (two columns ≥ 1024px), Treatment series | — |
| Appointments | count, status filter (title row), from / to date filters, Clear, rows | number of appointments (unfiltered, as today's badge) |
| Clinical notes | count, "new note", note form, notes (every note) | number of all notes |
| Herbal prescriptions | "coming soon" | "בקרוב" badge |
| Documents | count, drop area / upload button, messages, files | number of documents |
| Receipts | "coming soon" | "בקרוב" badge |

While a count's query is loading, its badge is not shown (no invented 0). The same holds for the next appointment: a skeleton bar while the history query is pending, never "—".

Data flow: the page client loads the history appointments (shared key) and `useTreatmentTypeList(true)` once, and passes `appointments` and `treatmentTypes` down to the details, the history section, the notes section and every `TreatmentBadge` (props `treatmentTypeId`, `types`); no badge or row fetches.

### 2.2 Header line and details values

| Value | Source | Shown as |
|---|---|---|
| Age | `computeAge(dateOfBirth, new Date())` | header "גיל {age}"; details "{date} · גיל {age}"; absent without a date of birth |
| Patient since | `formatMonthYear(createdAt, locale)` | "בטיפול מאז {monthYear}" |
| Date of birth | `formatIsoDateNumeric(dateOfBirth, locale)` | e.g. "14.05.1985" (he), "05/14/1985" (en) |
| Next appointment | `nextAppointment(appointments, new Date())` | "היום, 12:15" or "{date}, {time}", then `TreatmentBadge`; "—" when none |
| Empty value | — | "—" (today's mark) |

---

## 3. Pure functions (`packages/utils`)

### 3.1 New subpath `@clinic/utils/patient` (`src/patient/`)

```ts
// nextAppointment.ts
export function nextAppointment<T extends { readonly startsAt: string; readonly status: AppointmentStatus }>(
  appointments: readonly T[],
  now: Date,
): T | null;
// earliest startsAt >= now (inclusive) whose status !== 'CANCELLED'; ties keep the first; [] → null.

// avatarTint.ts
export type AvatarTintIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export function patientAvatarTint(patientId: string): AvatarTintIndex;
// (sum of UTF-16 code units mod 7) + 1; '' → 1.

// appointmentFilter.ts
export type AppointmentStatusFilter = AppointmentStatus | 'ALL';
export interface AppointmentFilter {
  readonly status: AppointmentStatusFilter;
  readonly from: string; // 'YYYY-MM-DD' or ''
  readonly to: string;   // 'YYYY-MM-DD' or ''
}
export const EMPTY_APPOINTMENT_FILTER: AppointmentFilter;
export function isAppointmentStatusFilter(value: string): value is AppointmentStatusFilter;
export function hasActiveFilter(filter: AppointmentFilter): boolean;
export function filterAppointments<T extends { readonly startsAt: string; readonly status: AppointmentStatus }>(
  appointments: readonly T[],
  filter: AppointmentFilter,
): T[];
// exactly today's rule: status match unless 'ALL'; day = startsAt.slice(0, 10); from/to inclusive string compare.

// noteListItems.ts
export interface NoteListItem<N> {
  readonly note: N;
  readonly appointment: { readonly startsAt: string; readonly treatmentTypeId: string } | null;
  readonly date: string; // appointment.startsAt when linked and found, else note.createdAt
}
export function noteListItems<
  N extends { readonly appointmentId: string | null; readonly createdAt: string },
  A extends { readonly id: string; readonly startsAt: string; readonly treatmentTypeId: string },
>(notes: readonly N[], appointments: readonly A[]): NoteListItem<N>[];
// every note; appointment joined by id or null; sorted newest first by `date` (stable for equal dates),
// so the order always matches the date each note shows (a note written today for last month's visit sits at last month).

// currentSection.ts
export function currentSectionId(
  sections: readonly { readonly id: string; readonly top: number }[],
  offset: number,
  atBottom: boolean,
): string | null;
// [] → null; atBottom → last id; else the last section whose top <= offset; none → first id.

// updatePayload.ts
export interface PatientEditValues {
  readonly fullName: string; readonly phone: string; readonly email: string;
  readonly dateOfBirth: string; readonly mainComplaint: string; readonly notes: string;
}
export function patientUpdatePayload(values: PatientEditValues): {
  fullName: string; phone: string; email?: string; dateOfBirth?: string; mainComplaint: string; notes: string;
};
// exactly today's handleSave: copies all, drops dateOfBirth and email when empty.

// index.ts re-exports all of the above.
```

`AppointmentStatus` and `APPOINTMENT_STATUSES` come from `packages/utils/src/appointment/status.ts`, the utils-local copy of the same five values that `src/calendar/` and `src/dashboard/` use (corrected in Phase C after review).

### 3.2 `src/date/display.ts` additions

```ts
export function formatDateNumeric(iso: string, locale: string): string;
// Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) of an instant, local time.
export function formatIsoDateNumeric(ymd: string, locale: string): string;
// same format for a calendar date 'YYYY-MM-DD', built as a local Date (no UTC shift).
export function formatMonthYear(iso: string, locale: string): string;
// Intl { month: 'long', year: 'numeric' } — "מרץ 2025" / "March 2025".
export function isSameLocalDay(iso: string, now: Date): boolean;
```

`computeAge` (exists) gets tests: birthday today, the day before, 29 February in leap and non-leap years (birthday counted on 1 March), under one year (0). `formatDobWithAge` is deleted.

---

## 4. Building blocks (`apps/web/src/components/ui/`)

One component per file, Tailwind + `pc` tokens, `.pc-ui` focus ring; states: default, hover, focus, pressed, disabled where relevant.

### 4.1 New

| Block | Props | Look (mockup) |
|---|---|---|
| `Panel/Panel.tsx` | `as?: 'div' \| 'section'`, `className` (layout only), rest | white, 1px `pc-hair`, radius 12px (`rounded-pc-xl`), no shadow |
| `Badge/Badge.tsx` | `tone: 'neutral' \| 'soon' \| 'tint'`, `size?: 'md' \| 'sm'`, `children`, `style?` (only for `tint`, from `tintStyle`), rest | md: 22px tall, padding 0 8px, radius 6px, 12.5px weight 500; sm: 20px, 0 6px, 11.5px; neutral `pc-fill-2` ground `pc-nav` text; soon `pc-lavender` / `pc-soon-ink`; tint `var(--tint-bg)` / `var(--tint-fg)`; numbers `tabular-nums` |
| `Avatar/InitialsAvatar.tsx` | `name: string`, `tint: AvatarTintIndex`, `size: 'sm' \| 'md' \| 'lg' \| 'phoneLg'` | sm 28px radius 7px 11.5px; md 36px radius 9px 13px; lg 64px radius 14px 22px; phoneLg 52px radius 12px 18px; weight 600; `bg-pc-tint-N-bg text-pc-tint-N-fg` from a fixed map; text `fullNameInitials(name)` (`@clinic/utils/dashboard`); `aria-hidden` (the name is always next to it) |
| `Breadcrumb/Breadcrumb.tsx` | `label: string` (nav name), `items: readonly { label: string; href?: string; loading?: boolean }[]` | 13.5px `pc-quiet`; links `pc-teal-ink` (`textLinkClasses`); separator `Icon left` in RTL / `right` in LTR, 14px; an item with `href` is a link (also when last, e.g. the not-found page's "מטופלים"); an item without `href` is plain text, and the last such item has `aria-current="page"`, truncated with `title`; `loading` renders a skeleton bar (patient page loading state). Added in Phase C. |
| `ActionMenu/ActionMenu.tsx` | `label: string` (trigger `aria-label`), `items: readonly ActionMenuItem[]`, `triggerAttrs?` (data-cy), `bordered?` (phone header: 1px inset `pc-line`) | research R11 |
| `ConfirmDialog/ConfirmDialog.tsx` | `title`, `body: ReactNode`, `confirmLabel`, `cancelLabel`, `onConfirm: () => Promise<void>`, `onClose`, `error?: string`, `confirmAttrs?` | research R12; `Dialog center sm`; header 18/22/0px, body 16/22/20px, footer 14/22px with `pc-hair` top |
| `Skeleton/Skeleton.tsx` | `className` (size only), `shape?: 'bar' \| 'square'` | radius 6px (square 9px); ground `linear-gradient(90deg, var(--pc-fill-2) 25%, var(--pc-shimmer) 50%, var(--pc-fill-2) 75%)` 200% wide, `animate-pc-shimmer` 1.6s linear infinite, `motion-reduce:animate-none`; `aria-hidden` |

`ActionMenuItem = { id: string; label: string; icon?: IconName; danger?: boolean; disabled?: boolean /* added in Phase C */; onSelect: () => void; attrs?: Record<`data-${string}`, string> }`.

The skeleton's light middle colour: the mockup uses `#f7f7fa`; it is added as token `--pc-shimmer: #f7f7fa` (Tailwind `pc-shimmer`) so no literal colour sits in a component.

### 4.2 Extended

| Block | Change |
|---|---|
| `Icon/iconPaths.ts` | + `note`, `more`, `trash`, `upload`, `eye`, `download`, `file`, `image`, `pulse`, `refresh` (from `ICONS` in `build_round5.py`) |
| `Dialog/Dialog.tsx` | `width` adds `'lg'` → `w-[min(960px,92vw)]` (viewer) |
| `ComingSoon/ComingSoon.tsx` | `layout?: 'page' \| 'section'` (default `'page'`, unchanged). `'section'`: renders only the body row of a section — the icon tile (36px, radius 9px, `pc-fill` ground, glyph `pc-quiet`; the mockup's `#77727d` has no token and `pc-quiet` is the nearest — corrected in Phase C) and vertical padding 6px 0 2px (mockup `.soonbox`) and the line (14px `pc-quiet`); the section's title row (title + badge) belongs to `PatientSection`. The badge moves into the caller's title row via `Badge tone="soon"` with `data-testid="coming-soon-badge"`. The page layout's badge also becomes `Badge tone="soon"` (same look). No data props in either layout. |
| `TextField/TextField.tsx` | `hint?: string` shown after the label in `pc-quiet` weight 400 (as `TextAreaField`'s `hint`); `errorAttrs?` (below) |
| `TextField`, `TextAreaField` | `errorAttrs?: Record<`data-${string}`, string>` spread onto the `ErrorTooltip`, so the error text can carry a test hook (`soap-error-*`) |
| `SelectField/SelectField.tsx` | `hideLabel?: boolean`: the label stays for screen readers (`sr-only`) |
| `tailwind.config.ts` | keyframes `pc-shimmer` (background-position 0 → -200%), animation `pc-shimmer 1.6s linear infinite`; colour `pc-shimmer` |
| `plum-crimson.css` | `--pc-shimmer: #f7f7fa` |

### 4.3 Moved

`apps/web/src/lib/useIsMobile.ts` (from `features/calendar/hooks/useIsMobile.ts`; importers: `CalendarView`, `AppointmentModal`, `AppointmentDetailsModal`, and the new patients components).

New in `src/lib/`: `useKeyboardInset.ts` (sets `--pc-keyboard-inset` from `window.visualViewport` through the pure `keyboardInset` of `@clinic/utils/viewport`; research R14).

---

## 5. Feature components

| File | New / changed | Role |
|---|---|---|
| `app/[locale]/(app)/patients/page.tsx` | changed | `generateMetadata` → `patients.list.title`; renders `PatientsPageClient` |
| `app/[locale]/(app)/patients/new/page.tsx` | changed | `generateMetadata` → `patients.new.title`; `viewport = { interactiveWidget: 'resizes-content' }` |
| `app/[locale]/(app)/patients/[id]/page.tsx` | changed | `generateMetadata` → `patients.record.tabTitle` (no name) |
| `app/[locale]/(app)/patients/loading.tsx` | changed | spinner on `pc-ground`, `pc-ui` |
| `app/[locale]/(app)/patients/PatientsPageClient.tsx` | changed | reads `q`, `page` from the URL; one `usePatientList`; heading + count, `PatientSearch`, "new patient" `ButtonLink` (`data-cy="new-patient"`), then skeleton / error / empty / no-match / `PatientTable` |
| `app/[locale]/(app)/patients/new/NewPatientPageClient.tsx` | changed | `Breadcrumb`, `h1`, `PatientForm` |
| `app/[locale]/(app)/patients/[id]/PatientDetailPageClient.tsx` | changed | loading / not found (R21); record wrapper `data-cy="patient-profile"`; `Breadcrumb`; `PatientRecordHeader`; grid with `PatientSectionNav`; sections; state: `editing`, `newNoteOpen`, `appointmentOpen`, `deleteOpen`; `useSectionSpy` |
| `features/patients/components/PatientSearch/PatientSearch.tsx` | changed | classes only (015's search field look: 40px, `pc-fill`, no edge at rest, `search` icon, width 300px desktop / full on phones); behaviour and `patient-search` unchanged |
| `features/patients/components/PatientTable/PatientTable.tsx` | changed | props `data: PatientListResponse`, `page`, `onPageChange`; header row + row links (R5); paging (Previous / Next `secondary` buttons, "page / pages") |
| `features/patients/components/PatientListSkeleton/PatientListSkeleton.tsx` | new | three rows: 36px square + two bars (mockup) inside the `Panel`; `aria-busy` on the list region, visually hidden `patients.list.loading` |
| `features/patients/components/PatientListEmpty/PatientListEmpty.tsx` | new | "עדיין אין מטופלים" `h2` with `people` icon, the line, "new patient" button |
| `features/patients/components/PatientForm/PatientForm.tsx` | changed | create only; `Panel`; rows (full name + phone; email + date of birth; reason; notes); `TextField`/`TextAreaField` with `hint` "(לא חובה)"; ids `fullName`, `phone`, `email`, `dateOfBirth`, `mainComplaint`, `notes` kept; general error `InlineMessage`; footer Cancel (`ButtonLink` to `/patients`) + Save (`patient-form-submit`); on success `addToast(patients.new.saved, 'success')` then `router.push('/patients')`; phone footer sticky |
| `features/patients/components/PatientRecordHeader/PatientRecordHeader.tsx` | new | avatar, `h1` name, age / since line, actions: "סיכום" (secondary, `note`), "תור" (primary, `cal`), Edit (secondary, `pencil`, `edit-patient`; desktop only), `ActionMenu` (`patient-more`; desktop: Delete `delete-patient`; phones: Edit `edit-patient`, Delete `delete-patient`) |
| `features/patients/components/PatientSectionNav/PatientSectionNav.tsx` | new | side menu (≥ 641px) or sticky tab row (≤ 640px); props `current`, `counts`, `onJump(id)` |
| `features/patients/components/PatientSection/PatientSection.tsx` | new | `Panel as="section"`, `id`, `aria-labelledby`, title row (`h2` `tabIndex={-1}`, `badge?`, `actions?`), body padding 14/18/18px (phones 12/14/14px), `scroll-mt-*`; rest attributes (hooks) |
| `features/patients/components/PatientDetailsSection/PatientDetailsSection.tsx` | new | view: `<dl>` grid 150px / 1fr (phones 108px), 14.5px, `dt` `pc-quiet`; values in order phone, email, date of birth, reason, next appointment, notes (FR-018); phone and email `<bdi dir="ltr">`; notes `whitespace-pre-wrap` grows (no cut); edit: `PatientDetailsEditForm` |
| `features/patients/components/PatientDetailsEditForm/PatientDetailsEditForm.tsx` | new | today's edit form (same six fields, ids `profile-*`), `TextField` / `TextAreaField`; Save (`save-patient-edit`, label `form.submitEdit` / `submitting`) and Cancel; general error `InlineMessage`; payload via `patientUpdatePayload` |
| `features/patients/components/NextAppointmentValue/NextAppointmentValue.tsx` | new | the next-appointment value |
| `features/patients/components/TreatmentBadge/TreatmentBadge.tsx` | new | `Badge tone="tint"` with `tintStyle(treatmentTint(colorHex))`, name as stored; types from `useTreatmentTypeList(true)` (archived included); neutral tint only when the id does not resolve or the colour is invalid (015 rule) |
| `features/patients/components/AppointmentStatusBadge/AppointmentStatusBadge.tsx` | new | `Badge neutral` + `StatusDot`; name from `patients.record.status.*` |
| `features/patients/components/PatientAppointmentHistory/PatientAppointmentHistory.tsx` | changed | `PatientSection` (`data-testid="patient-appointment-history"`); status `SelectField` in the title row (label hidden with the new `hideLabel`, `isAppointmentStatusFilter` guard); from / to `TextField type="date"` (labels "מ" / "עד" as today) and Clear (`quiet`) below the title; `filterAppointments`; list `max-h-[384px] overflow-y-auto` as today (`max-h-96`); messages as today |
| `features/patients/components/PatientAppointmentHistory/AppointmentRow.tsx` | changed | row button (`appointment-history-row-toggle`, `aria-expanded`): date · time range (`tabular-nums`), `TreatmentBadge`, `AppointmentStatusBadge` at the end, chevron `down` rotating; expanded: appointment notes, the SOAP block (S/O/A/P letters `pc-teal-ink` 600, label and text), `SoapNoteForm` for add / edit; hooks kept |
| `features/patients/components/DocumentsSection/DocumentsSection.tsx` | new (replaces `DocumentsCard`) | `PatientSection`; hidden input `attachment-input`; `DocumentDropArea` (≥ 641px) or "העלאת קובץ" `secondary` full-width button (≤ 640px) — whichever is shown carries `attachment-select-btn`; uploading / upload error messages (`InlineMessage`); list of `DocumentRow`; loading / error / empty; viewer and delete dialog state |
| `features/patients/components/DocumentDropArea/DocumentDropArea.tsx` | new | 1.5px dashed `pc-field` edge (the mockup's `#b9bcc5` has no token; `pc-field` is the nearest and passes 3:1 for a control edge), radius 10px, padding 16/18px, white ground (the mockup's `#fcfcfd` is visually white); `upload` icon 22px; "גררו קבצים לכאן או" + `quiet` link-styled button "בחרו קובץ"; small line types + limit; drag-over state `pc-teal` edge and `pc-teal-soft` ground; drop handler as today |
| `features/patients/components/DocumentRow/DocumentRow.tsx` | new | `attachment-item`; `file` / `image` icon; name (`b`, truncated, `title`, `<bdi>`); size `pc-quiet` `tabular-nums` `<bdi>`; desktop: icon buttons View (`attachment-view`, images and PDFs), Download (`attachment-download`, label "מכין…" while pending), Delete (`attachment-delete`); phones: `ActionMenu` (`attachment-more`) with the same items and hooks |
| `features/patients/components/AttachmentViewerModal/AttachmentViewerModal.tsx` | changed | on `Dialog` (R13); lifecycle unchanged |
| `features/patients/hooks/useSectionSpy.ts` | new | R7 |
| `features/patients/api/usePatients.ts` | changed | + `useDeleteAttachment(patientId)`: `DELETE /patients/:id/attachments/:attachmentId`, invalidates `['patients','attachments',patientId]` |
| `features/soap-notes/components/SoapNoteForm/SoapNoteForm.tsx` | changed | `TextAreaField` for the four sections (`data-testid`s kept; element ids from `useId()` so two open forms never share ids), field errors as 015 tooltips with the `soap-error-*` hooks on the error text through the new `errorAttrs`, Save (`soap-save`, primary) and Cancel (secondary); `autoFocusFirst?: boolean` (react-hook-form `setFocus`); same form in both places (FR-023) |
| `features/soap-notes/components/SoapNoteItem/SoapNoteItem.tsx` | changed | `soap-note-item`; collapsed: toggle button (date `tabular-nums` · `TreatmentBadge` when linked · assessment line truncated), Edit (`edit-soap-note`, `quiet` `pencil`); expanded: S/O/A/P grid (22px letter column) and created / updated line; editing: `SoapNoteForm` |
| `features/soap-notes/components/PatientNotesSection/PatientNotesSection.tsx` | new (replaces `StandaloneNotesCard`) | `PatientSection` with `data-testid="unlinked-notes-section"`; count; "סיכום חדש" (`add-unlinked-soap-note`, primary md — `Button` has no smaller size); form when open; `noteListItems`; inner scroll `max-h-[256px]` as today's bounded list (`max-h-64`); messages |
| `features/appointments/components/AppointmentModal/AppointmentModal.tsx` | changed | + `initialPatientId?: string` → default `patientId` |

### 5.1 Sizes (mockup)

| Thing | Tablet / computer | Phone (≤ 640px) |
|---|---|---|
| Page | `pc-ground`, padding 28/40/56px (24px sides at 641–1023px), inner max 1120px (list), 640px (new patient), 1280px (patient page) | padding 18/16/28px; patient page: white header block edge to edge, sections padded 14/16px |
| List heading row | `h1` 26px 700 `pc-plum`; count line 14.5px `pc-quiet` 4px below; search 300px; gap 14px; 20px below | `h1` 22px; count 14px; button at the end of the heading row; search full width under it |
| Table | header 13px 500 `pc-quiet` padding 11/18px, `pc-hair` bottom; rows padding 12/18px, 14.5px, `pc-hair` dividers, hover ground; name cell gap 12px weight 500 | row padding 12/14px; name 500 over phone 13.5px `pc-quiet` |
| Breadcrumb | 13.5px, gap 8px, 16px below | same |
| New-patient card | `Panel`, body padding 20/18/18px gap 16px, two columns gap 16px; footer 14/18px `pc-hair` top, buttons at the end, gap 10px | one column; footer sticky, two equal buttons |
| Patient header | avatar 64px; `h1` 28px; line `pc-quiet` 2px below; gap 16px; actions gap 8px at the end; 22px below | avatar 52px; `h1` 22px; line 14px; actions row: two flex-1 buttons + 44px more |
| Grid | side 200px, gap 28px; side sticky 20px under the header; side links 38px, radius 8px, 14.5px 500 `pc-nav`, current `pc-teal-soft` / `pc-teal-ink` 600; count badges `sm` | tab row: chips 36px, padding 0 12px, radius 8px, 14px 500, `pc-fill` ground, current `pc-teal-soft` / `pc-teal-ink`; row padding 0 16px 12px, gap 6px |
| Sections | gap 18px; title row 14/18/0px gap 10px, `h2` 16px 600; body 14/18/18px | title row 14/14/0; body 12/14/14 |
| Details `dl` | 150px / 1fr, gap 9px 16px, 14.5px | 108px / 1fr |
| Row (`.arow`) | gap 12px, padding 11px 0, `pc-hair` divider, 14.5px | same |
| Note (`.notei`) | padding 12px 0, divider; SOAP grid 22px / 1fr gap 5px 10px 14px | same |
| Coming-soon row | icon tile 36px radius 9px `pc-fill`; line 14px `pc-quiet`; gap 12px | same |
| Drop area | dashed 1.5px, radius 10px, padding 16/18px, 14px; small 13px | replaced by the button |

---

## 6. Test hooks

Full before / after list: contracts/ui-contract.md §5 and hook-inventory.md. New hooks: `patient-more` (header "more" trigger), `patient-section-nav` (the nav), `patient-section-link` (+ `data-section`) (each side / tab link), `patient-quick-note`, `patient-quick-appointment`, `patient-list-count`, `patient-list-empty`, `patient-form-cancel`, `attachment-delete`, `attachment-more`, `confirm-delete-attachment`, `patient-next-appointment`, `patient-age`.

---

## 7. Messages (`apps/web/messages/{he,en}.json`)

Both files keep the same key set. ✔ = Hebrew from the approved mockup; ✚ = new Hebrew written in planning; ✎ = English written in planning. The owner approves all ✚ and ✎ on the finished pages (FR-006).

### 7.1 Added

| Key | Hebrew | English |
|---|---|---|
| `patients.list.count` | `{count, plural, one {מטופל אחד} other {# מטופלים}}` ✔ (form of "11 מטופלים") | `{count, plural, one {# patient} other {# patients}}` ✎ |
| `patients.list.emptyTitle` | עדיין אין מטופלים ✔ | No patients yet ✎ |
| `patients.list.emptyBody` | מטופל ראשון מוסיפים כאן, ואפשר גם מתוך קביעת תור. ✔ | Add your first patient here, or while booking an appointment. ✎ |
| `patients.new.title` | מטופל חדש ✔ | New patient ✎ |
| `patients.new.save` | שמירת מטופל ✔ | Save patient ✎ |
| `patients.new.saved` | המטופל נשמר ✔ | Patient saved ✎ |
| `patients.fields.fullName` | שם מלא ✔ | Full name ✎ |
| `patients.fields.phone` | טלפון ✔ | Phone ✎ |
| `patients.fields.email` | אימייל ✔ | Email ✎ |
| `patients.fields.dateOfBirth` | תאריך לידה ✔ | Date of birth ✎ |
| `patients.fields.reason` | סיבת הפנייה ✔ | Reason for visit ✎ |
| `patients.fields.notes` | הערות ✔ | Notes ✎ |
| `patients.fields.optional` | (לא חובה) ✔ | (optional) ✎ |
| `patients.breadcrumb` | נתיב ניווט ✚ | Breadcrumb ✎ |
| `patients.record.tabTitle` | תיק מטופל ✔ (the screen's name) | Patient record ✎ |
| `patients.record.age` | גיל {age} ✚ | Age {age} ✎ |
| `patients.record.since` | בטיפול מאז {date} ✚ | Patient since {date} ✎ |
| `patients.record.quickNote` | סיכום ✔ | Note ✎ |
| `patients.record.quickAppointment` | תור ✔ | Appointment ✎ |
| `patients.record.more` | עוד פעולות ✔ | More actions ✎ |
| `patients.record.deleteTitle` | מחיקת מטופל ✚ | Delete patient ✎ |
| `patients.record.deleteError` | מחיקת המטופל נכשלה. נסו שוב. ✚ | Could not delete the patient. Please try again. ✎ |
| `patients.record.nav.label` | חלקי התיק ✔ | Record sections ✎ |
| `patients.record.nav.summary` | תקציר ✔ | Summary ✎ |
| `patients.record.nav.appointments` | טיפולים ✔ | Treatments ✎ |
| `patients.record.nav.notes` | סיכומי טיפול ✔ | Treatment notes ✎ |
| `patients.record.nav.herbs` | מרשמי צמחים ✔ | Herbal prescriptions ✎ |
| `patients.record.nav.documents` | מסמכים ✔ | Documents ✎ |
| `patients.record.nav.receipts` | קבלות ✔ | Receipts ✎ |
| `patients.record.details.title` | פרטים ✔ | Details ✎ |
| `patients.record.details.reason` | סיבת הפנייה ✔ | Reason for visit ✎ |
| `patients.record.details.next` | הטיפול הבא ✔ | Next treatment ✎ |
| `patients.record.details.today` | היום ✔ | Today ✎ |
| `patients.record.details.nextAt` | {when}, {time} ✚ (added in Phase C: the next appointment as "היום, 18:00" / a date and time) | {when}, {time} ✎ |
| `patients.record.details.dobWithAge` | {date} · גיל {age} ✚ | {date} · age {age} ✎ |
| `patients.record.soon.points.title` | נקודות בטיפול האחרון ✔ | Points in the last treatment ✎ |
| `patients.record.soon.points.body` | כאן יופיעו הנקודות שנבחרו בכל טיפול. ✔ | The points chosen in each treatment will appear here. ✎ |
| `patients.record.soon.diagnosis.title` | אבחון ✔ | Diagnosis ✎ |
| `patients.record.soon.diagnosis.body` | כאן יופיעו ממצאי לשון ודופק. ✔ | Tongue and pulse findings will appear here. ✎ |
| `patients.record.soon.series.title` | סדרת טיפולים ✔ | Treatment series ✎ |
| `patients.record.soon.series.body` | כאן אפשר יהיה לעקוב אחרי סדרה. ✔ (phone version) | You will be able to follow a treatment series here. ✎ |
| `patients.record.soon.herbs.title` | מרשמי צמחים ✔ | Herbal prescriptions ✎ |
| `patients.record.soon.herbs.body` | כאן יישמרו הפורמולות שהתאמתם. ✚ (mockup line without "למטופלת") | The formulas you prescribe will be kept here. ✎ |
| `patients.record.soon.receipts.title` | קבלות ✔ | Receipts ✎ |
| `patients.record.soon.receipts.body` | כאן יופיעו הקבלות שהופקו. ✚ (mockup line without "למטופלת") | Issued receipts will appear here. ✎ |
| `patients.profile.history.filterStatus` | סטטוס ✚ (visually hidden label) | Status ✎ |
| `patients.profile.attachments.choose` | בחרו קובץ ✔ | choose a file ✎ |
| `patients.profile.attachments.dropHint` | גררו קבצים לכאן או ✔ | Drag files here or ✎ |
| `patients.profile.attachments.limits` | תמונות או PDF, עד 10MB לקובץ ✔ | Images or PDF, up to 10 MB per file ✎ |
| `patients.profile.attachments.uploadButton` | העלאת קובץ ✔ | Upload file ✎ |
| `patients.profile.attachments.delete` | מחיקה ✔ | Delete ✎ |
| `patients.profile.attachments.deleteTitle` | מחיקת מסמך ✚ | Delete document ✎ |
| `patients.profile.attachments.deleteBody` | למחוק את <name>{fileName}</name>? אי אפשר לבטל את המחיקה מתוך האפליקציה. ✚ | Delete <name>{fileName}</name>? This can't be undone from the app. ✎ (Phase C: `<name>` wraps the file name in `<bdi>` so a Latin file name reads correctly in Hebrew; the words are unchanged) |
| `patients.profile.attachments.deleteError` | מחיקת המסמך נכשלה. נסו שוב. ✚ | Could not delete the document. Please try again. ✎ |
| `patients.profile.attachments.fileActions` | פעולות עבור {fileName} ✚ | Actions for {fileName} ✎ |
| `patients.profile.soap.newNoteShort` | סיכום חדש ✔ | New note ✎ |
| `patients.record.status.SCHEDULED` | מתוכנן ✔ | Scheduled (as today) |
| `patients.record.status.CONFIRMED` | אושר ✔ (the calendar keeps "מאושר") | Confirmed (as today) |
| `patients.record.status.COMPLETED` | הושלם ✔ | Completed (as today) |
| `patients.record.status.CANCELLED` | בוטל ✔ | Cancelled (as today) |
| `patients.record.status.NO_SHOW` | לא הגיע ✔ | No-show (as today) |

### 7.2 Changed (keys used only by the patients pages and notes)

| Key | Before (he / en) | After (he / en) |
|---|---|---|
| `patients.profile.history.title` | היסטוריית פגישות / Appointment history | טיפולים ✔ / Treatments ✎ |
| `patients.profile.soap.standaloneTitle` | רשומות קליניות / Clinical Notes | סיכומי טיפול ✔ / Treatment notes ✎ |
| `patients.profile.attachments.documentsTitle` | מסמכים וקבצים מצורפים / Documents & Attachments | מסמכים ✔ / Documents ✎ |
| `patients.profile.delete` | מחק / Delete | מחיקה ✔ / Delete |
| `patients.profile.history.filterAll` | כל הסטטוסים / All Statuses | unchanged he ✔ / All statuses ✎ |

The status names (`appointments.status.*`) are shared with the calendar and do not change. FR-006 names exactly this case ("texts shared with other screens, for example the appointment status names, are changed only where the patients pages use them"), so the patients pages read the new `patients.record.status.*` keys above, where only `CONFIRMED` differs (the mockup's "אושר"); the calendar keeps "מאושר".

### 7.3 Deleted (each after a repository-wide search)

`patients.form.back`, `patients.profile.title`, `patients.profile.attachments.{title,upload,addFile,selectFile,noFileSelected,dropZone,browse,fileTypes}`, `patients.profile.soap.{title,generalNotes,addForAppointment,addUnlinked,newNote}` (`newNote` is replaced by `newNoteShort`), `patients.profile.details.{mainComplaint,patientSince}` (replaced by `record.*`), `patients.list.columns.createdAt` (unused today).

---

## 8. Deletions (FR-043)

research.md R17 is the list. Each deletion is preceded by a repository-wide search.
