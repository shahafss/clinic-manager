# Tasks: Patient Profile Page UI

**Plan**: [plan.md](./plan.md) · **Prototype**: `_design_prototypes/patient-profile/Patient Profile.html`
**Backend**: existing — `apps/api/src/{patients,appointments,soap-notes}/*`,
`packages/shared/src/schemas/{patient,appointment,soap-note,attachment}.ts`
**UI library**: in-house Tailwind + custom SVG icons.
**STRICTLY NO external icon/UI libraries** — no `lucide-react`, no `heroicons`,
no `shadcn/ui`. Icons come ONLY from the raw SVG `<path>` data in the prototype
or the existing set at `apps/web/src/components/ui/icons/*Icon.tsx`.

Legend: `[P]` = parallelizable. `★` = critical-path / highest-risk.
Route base = `apps/web/src/app/[locale]/(app)/patients/[id]/`.
Feature base = `apps/web/src/features/patients/` (+ `features/soap-notes/`).

---

## Group A — Architecture & Extraction

The prototype defines 9 components inline in one `<script type="text/babel">`.
Break them into one-component-per-file `.tsx` under the feature tree. The route
`page.tsx` is already a thin Server shell — keep it; rebuild only the client tree.

- [x] **T-001** Map prototype components → target files (no logic yet):
  - `PatientProfilePage` (root) → reshape existing `PatientDetailPageClient.tsx`
    (page layout: breadcrumb, vertical card stack, toast mount).
  - `PatientHeaderCard` → `features/patients/components/PatientProfile/PatientProfile.tsx`
    (rewrite — adds inline edit + inline delete-confirm).
  - `DocumentsCard` → `features/patients/components/DocumentsCard/DocumentsCard.tsx`
    (NEW — unifies current `AttachmentUploader` + `AttachmentList`).
  - `AppointmentsCard` + `ApptRow` → rewrite `PatientAppointmentHistory/PatientAppointmentHistory.tsx`
    + `PatientAppointmentHistory/AppointmentRow.tsx` (one component per file).
  - `ClinicalNotesCard` + `NoteItem` → `features/soap-notes/components/StandaloneNotesCard/StandaloneNotesCard.tsx`
    (reuse existing `SoapNoteList`/`SoapNoteItem` where they already cover this).
  - `SOAPView`, `SOAPForm` → reconcile with existing `SoapNoteItem`/`SoapNoteForm`
    (do NOT create a parallel SOAP form — extend the existing ones).
  - Shared atoms `CountBadge`, `SectionIcon`, `SectionTitle`, `Kicker`,
    `ApptStatus`, `GhostBtn`, `LinkBtn` → `features/patients/components/_shared/`
    (or `components/ui/` if reused app-wide), one component per file.
- [x] **T-002** Confirm `page.tsx` stays a thin Server Component shell
  (`metadata`/`dynamic` only) rendering `<PatientDetailPageClient>`; all UI/state
  is `'use client'`. No Server-Component data fetching, no Server Actions.
- [x] **T-003** `PatientDetailPageClient`: own page-level state (breadcrumb name
  from `usePatient`, toast). Render the 4 cards in order: header → documents →
  appointments → standalone notes. Mount the shared `Toast` primitive (009-B) —
  do NOT port the prototype's bespoke toast.

## Group B — Data Wiring (replace mock data, lose nothing)

Replace `PATIENT`, `APPTS`, `DOCS`, `NOTES` with real hooks. Every field/action
in the **Backend data shape** and **Actions to preserve** tables in
[plan.md](./plan.md) must be present. Add loading / error / empty states the
prototype's static seed never needed.

- [x] **T-004 ★** Header card data: `usePatient(patientId)` for view; map
  `fullName/phoneE164/email/mainComplaint/notes/dateOfBirth/createdAt`. Nullable
  fields (`email`, `mainComplaint`, `notes`, `dateOfBirth`) render `—`. Keep
  loading (`isPending`) + not-found (`isError`) states.
- [x] **T-005 ★** Header inline **edit** wired to `useUpdatePatient(id)` (PATCH).
  Map prototype edit fields to `updatePatientSchema` (sends free-form `phone`,
  not `phoneE164`). Client validation aligned to the shared Zod schema (fullName
  min 1; complaint ≤ 2000; notes ≤ 5000). Save → invalidate + exit edit; surface
  mutation error. **This replaces the current `?edit=1` route-swap for the header**
  (the standalone `PatientForm` remains the **/new** create flow — leave untouched).
- [x] **T-006** Header inline **delete-confirm banner** wired to `useDeletePatient`
  → on success `router.push('/patients')`. Replaces `window.confirm()`. Preserve
  `disabled` while pending.
- [x] **T-007 ★** Documents card data: list via `usePatientAttachments`; upload via
  `useUploadAttachment` (the existing presign → PUT → confirm flow — do NOT
  reimplement). File-vs-image icon from `mimeType`; size from `formatBytes`
  (util, T-014); date from `uploadedAt`. Preserve `ACCEPTED_TYPES` and the
  "Max 10 MB per file" copy from `schemas.ALLOWED_ATTACHMENT_MIME_TYPES` /
  `MAX_ATTACHMENT_SIZE_BYTES`. Keep uploading / error states.
- [x] **T-008 ★** Documents **View** + **Download** actions: View gated by
  `isInlineViewableMime(mimeType)` → opens `AttachmentViewerModal` (view-url
  hook); Download → `download-url` → `window.location.href`, with the per-row
  pending state. Both currently in `AttachmentList` — carry them over verbatim,
  do not drop the inline-view gating or the security comments.
- [x] **T-009 ★** Appointments card data: `useAppointmentList({ from: epochIso(),
  to: daysFromNowIso(365), patientId })`, sorted desc by `startsAt`
  (`compareByIsoDesc`). Render date + time range + status pill. **Appointment
  Notes** block reads `appointment.notes` (nullable, **read-only** here). Keep
  module-constant query keys (`HISTORY_FROM`/`HISTORY_TO`) so the cache key is stable.
- [x] **T-010 ★** Appointment SOAP wiring: linked note = `soapNotes.find(n =>
  n.appointmentId === appt.id)` from `useSoapNoteList(patientId)`. Read → S/O/A/P
  from `subjective/objective/assessment/plan`. Edit → `useUpdateSoapNote`. Add
  (when no linked note) → `useCreateSoapNote` with `appointmentId`. Reuse the
  existing `SoapNoteForm` (it already handles linked create/update) rather than
  the prototype's standalone `SOAPForm`.
- [x] **T-011 ★** Standalone clinical notes wiring: `useSoapNoteList(patientId)`
  filtered to `appointmentId === null`. "New Note" → `useCreateSoapNote` (no
  `appointmentId`). Edit → `useUpdateSoapNote`. Display created/updated timestamps
  (`isoToLocalDate`). Reuse `SoapNoteList`/`SoapNoteItem` data path.
- [x] **T-012** Reconcile SOAP form: the prototype `SOAPForm` requires all of
  S/O/A/P; the shared `soapNoteSectionsSchema` requires each non-empty. Ensure the
  rebuilt form enforces this (no empty-string submits) and surfaces per-field
  errors — do not create a second SOAP form component.

## Group C — UX Preservation (explicit requirements)

- [x] **T-013 ★** **Scrollable max-height regions** — implement all three with
  capped height + `overflow-y-auto` + thin-scrollbar styling (Tailwind tokens /
  arbitrary props; no inline styles):
  - General Notes box in the header card: `max-h-32` (128px).
  - Appointment History list: `max-h-96` (384px).
  - Standalone Clinical Notes list: `max-h-64` (256px).
  Port `scrollbarWidth:'thin'` / `scrollbarColor` to a reusable utility class.
- [x] **T-014** **Unified collapsible accordion for Attachments** (`DocumentsCard`):
  full-width header button (section icon + title + `CountBadge`), chevron that
  rotates 180° on open (220ms ease-out-cubic), body holding the drag-&-drop
  drop-zone **and** the file list. Default open. `aria-expanded` on the trigger.
  This replaces the current always-visible split sections.
- [x] **T-015 [P]** Preserve the other expand/collapse accordions: appointment
  rows (`ApptRow`) and standalone-note rows (`NoteItem`) each toggle their own
  body with the rotating chevron. Collapsing an expanded appointment row resets
  its `soapEdit`/`newSoap` sub-state (matches prototype `toggle`).
- [x] **T-016 [P]** Status pill (`ApptStatus`): port the 5-status config
  (SCHEDULED/CONFIRMED/COMPLETED/CANCELLED/NO_SHOW) to design-system tokens; labels
  via the existing `appointments.status` i18n namespace. Replace `color-mix(...)`
  tints with token-based arbitrary values.

## Group D — Design-System Mapping (prototype DSP → in-house Tailwind)

- [x] **T-017** Convert ALL prototype inline styles + `var(--*)` tokens to Tailwind
  utility classes mapped to `styles/design-system/*` + `tailwind.config.ts`. Map DS
  components: `Card` → existing card pattern; `Button` → in-house `Button`
  (primary/secondary/ghost/danger × sm); `Input` → existing field pattern; `Avatar`
  → in-house initials avatar (port `initials` derivation as a util). No inline styles.
- [x] **T-018 [P]** Ensure RTL-safe logical properties throughout (he/en):
  `ms-*/me-*`, `ps-*/pe-*`, `text-start/end`, logical borders — no hard `left/right`.
- [x] **T-019 [P]** Port keyframes/animations from the prototype into
  `styles/design-system/animations.css` if not already present: `cm-rise` (toast),
  chevron-rotate transition. Preserve any `prefers-reduced-motion: reduce` guard.

## Group E — Icons & Styling Strict Rule

**Confirmed constraint: ONLY raw SVG paths from the prototype OR the existing
icon set. NO external icon libraries.** Existing icons to reuse:
`PencilIcon` (Edit), `PlusIcon`, `CheckIcon`, `CloseIcon`, `ChevronLeft/RightIcon`.

- [x] **T-020** Add NEW icon components to `apps/web/src/components/ui/icons/`,
  one per file, copying the exact `<path>` data from the prototype and matching the
  existing `*Icon.tsx` signature (`size` prop, `viewBox 0 0 24 24`, `stroke`,
  `aria-hidden`, `focusable=false`):
  - `ChevronDownIcon` (accordion chevrons — prototype uses DS `chevronDown`).
  - `CalendarIcon` (appointments section — DS `calendar`).
  - `TrashIcon` (delete — DS `trash`).
  - `EyeIcon` (View — DS `eye`).
  - `DownloadIcon` (Download — DS `download`).
  - `PaperclipIcon`, `UploadIcon`, `FileTextIcon`, `ImageIcon`, `FileEditIcon`
    (raw SVGs already inlined in the prototype — lines 75–79).
  - Breadcrumb chevron (`M9 6l6 6-6 6`) — reuse `ChevronRightIcon`.
- [x] **T-021** Verify (grep) there is no `lucide-react` / `heroicons` /
  `@radix-ui` / `shadcn` import anywhere in the new files. Fail the task if found.

## Group F — Utils Extraction (no inline logic)

- [x] **T-022 [P]** Extract pure helpers to `packages/utils` (the prototype inlines
  `fmtBytes`/`fmtDate`, and `formatBytes` is duplicated inline in `AttachmentList`):
  - `formatBytes(bytes)` — KB/MB (consolidate the two existing inline copies).
  - `formatLongDate(iso)` — "Jan 12, 2024" (reuse/extend `@clinic/utils/date`).
  - `computeAge(dobIso, nowIso)` + `formatDobWithAge(dobIso)` → "Mar 15, 1990 · Age 35".
  - `getInitials(fullName)` — for the avatar (max 2 chars, uppercased).
  Import via subpaths (`@clinic/utils/date`, etc.) — NOT the root barrel
  (it pulls `node:crypto` and breaks the client bundle).
  <!-- 2026-07-05: shipped as `formatDateLong(iso, locale)` (extends the existing
  util, per the "reuse" instruction) and `initials`/`fullNameInitials` in
  `packages/utils/src/dashboard/initials.ts` rather than a literal `getInitials` —
  functionally equivalent. -->

## Group G — Pruning & Cleanup

- [x] **T-023** After parity is verified, remove the superseded components:
  `AttachmentUploader` + `AttachmentList` (folded into `DocumentsCard`) — only once
  no other importer exists (grep). Keep `AttachmentViewerModal` (still used by View).
  <!-- 2026-07-05: verified no importer existed anywhere in apps/web outside the
  two components themselves (one comment-only mention in attachment-view.cy.ts);
  deleted both directories. -->
- [x] **T-024** Do NOT port prototype mock-only artifacts: the hard-coded
  `PATIENT/APPTS/DOCS/NOTES` seeds, the `alert('Patient record deleted.')`
  placeholder, and the static "Age 35"/"since Jan 12, 2024" literals.

## Group H — Tests & Definition of Done

- [ ] **T-025 [P]** Jest unit tests for new `packages/utils` (T-022): `formatBytes`
  (B/KB/MB boundaries), `computeAge` (leap years, pre-birthday, null dob),
  `formatDobWithAge` (null → no age), `getInitials` (1 word, 3+ words, unicode).
- [ ] **T-026 [P]** Co-located component tests: `DocumentsCard` (accordion
  open/close, upload-accept types), `PatientProfile` (edit validation gating,
  delete-confirm banner), appointment row SOAP add/edit toggle.
- [ ] **T-027** Cypress E2E (extend the existing patient-profile spec; no snapshot
  tests): profile renders from API; inline edit saves; delete-confirm navigates
  to /patients; attachment upload → appears in list; View opens viewer for an
  image, Download for a PDF; appointment row expands and shows status + notes;
  add/edit SOAP on an appointment; create/edit a standalone note; the three
  scrollable regions cap height; attachments accordion collapses/expands.
- [ ] **T-028** DoD gates in order: (1) `pnpm turbo run typecheck` clean,
  (2) tests green + coverage gates met, (3) `pnpm turbo run build` succeeds
  (catches client/server boundary + bundling, e.g. the `@clinic/utils` barrel /
  `node:crypto` trap). Remove the `_design_prototypes/patient-profile/` scaffolding
  once integration is verified.

---

### Dependency notes

- **T-001/T-002/T-003** (architecture + shell) first. **T-022** (utils) and
  **T-020** (icons) unblock the data-wiring and styling groups.
- **Critical path**: the four data-bearing cards — **T-004/T-005** (patient edit),
  **T-007/T-008** (attachments + view/download), **T-009/T-010** (appointments +
  SOAP), **T-011/T-012** (standalone notes) — plus **T-013/T-014** (the explicit
  scroll + accordion UX). These carry all the regression risk: every preserved
  field and action lives here.
- Group H (tests/build) is the final gate; T-028 must pass before the prototype
  scaffolding is deleted.
