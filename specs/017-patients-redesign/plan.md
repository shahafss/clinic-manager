# Implementation Plan: Patients Redesign — Plum & Crimson Patients List, New Patient and Patient Page

**Branch**: `017-patients-redesign` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/017-patients-redesign/spec.md` (approved by the owner 2026-12-10), the approved mockup `apps/web/.impeccable/mocks/round5/app-mockups.html` (screens "מטופלים", "מטופל חדש", "תיק מטופל" on its default "בקרוב" side, and the patients group under "טלפון"; sources `src/screens_b.html` lines 64–203, `src/screens_d.html` lines 107–167, `src/app.css`), 015's foundation (`specs/015-app-redesign/`) and 016's dialog work (`specs/016-calendar-redesign/`).

## Summary

017 moves the three patients pages (`/patients`, `/patients/new`, `/patients/[id]`) and everything on them from Heartwood to Plum & Crimson, following the approved mockup. The patient page becomes one long page: a header (initials, name, age, "patient since", the two quick actions, Edit, a "more" menu with Delete), a sticky side menu on tablets and computers (a sticky row of jump tabs on phones), and the sections Summary (details + three "coming soon" clinical sections), Appointments, Clinical notes (now every note), Herbal prescriptions ("coming soon"), Documents and Receipts ("coming soon"). Additions are exactly the spec's FR-003 list. The one server change is deleting a document: a soft delete (`Attachment.deletedAt`), a new audit action `ATTACHMENT_DELETE`, one new endpoint `DELETE /patients/:id/attachments/:attachmentId`, tenant-scoped through the existing Prisma extension, with a migration and Supertest E2E tests. Technically: the pure logic (age, next appointment, avatar tint, appointment filter, note list, current section, edit payload, numeric and month-year dates) goes to `packages/utils` with Jest tests; new building blocks in `components/ui/` (Panel, Badge, Avatar, Breadcrumb, ActionMenu, ConfirmDialog, Skeleton) plus extensions of Icon, Dialog and ComingSoon; the calendar's `AppointmentModal` gets an `initialPatientId`; every Heartwood piece only these pages used is deleted.

## Technical Context

**Language/Version**: TypeScript 6.0 (strict), React 19.3, Next.js 16.5 (App Router), NestJS 10, Prisma 5, Node 20+. `CLAUDE.md` §2 still names Next.js 14 and React 18; the versions here are the ones in `apps/web/package.json` (same note as 016). `apps/web/AGENTS.md` applies.

**Primary Dependencies**: next-intl 4.16, Tailwind CSS 3.4 (Preflight off), `@tanstack/react-query`, react-hook-form + Zod, `clsx`, 015/016's `components/ui/*`, `@clinic/utils/{date,treatment-type,attachment,dashboard}` and a new `@clinic/utils/patient` subpath; API: `nestjs-zod`, the tenant Prisma extension, `AuditService`. No new dependency.

**Storage**: PostgreSQL 16 (Postgres.app locally). One migration: `Attachment.deletedAt DateTime?` and `AuditAction` value `ATTACHMENT_DELETE` (data-model §1). Stored files are never removed. Messages in `apps/web/messages/{he,en}.json`.

**Testing**: Jest in `packages/utils` for the new and changed pure functions; Supertest E2E in `apps/api/test/e2e/patients/attachment-delete.e2e-spec.ts` (auth, tenant isolation, validation, happy path); Cypress in `apps/web/cypress/e2e` (updates listed in research R18 for FR-042, one new spec for the new flows). Owner rule: every test task is `[ASK]` — asked before it is written or run; only the named files run; Cypress only on the test stack, never against the development API. No test is written or run in planning.

**Target Platform**: evergreen browsers, 360px phones to 1920px+ desktops; `apps/web` on Vercel, `apps/api` on Railway.

**Project Type**: web application in a pnpm + Turborepo monorepo; 017 touches `apps/web`, `apps/api`, `packages/db`, `packages/utils`.

**Performance Goals**: SC-009: the list and a patient page with its sections appear no slower than before (10% tolerance on development timings; 016 found dev-server timings noisy, so the comparison is repeated on a production build if the dev numbers are inconclusive). No new data request on the list; the patient page adds one request (treatment types including archived ones, cached under the same key as the treatment-types page; not the calendar's active-only key).

**Constraints**: spec wins over mockup; behaviour unchanged except FR-003's list; existing hooks kept (FR-041); one look per screen and per component (FR-005, constitution VII); WCAG 2.1 AA (FR-037); no sideways scrolling from 360px (FR-036); Tailwind + `pc` tokens only, no new CSS Modules, no `any`, no casts, one component per file; client components import `@clinic/utils` by subpath only; git is the owner's; the dev servers on 3000/4000 are never stopped or restarted; `pnpm db:seed` is never run; the migration is applied to the development database only at a moment the owner agrees (T004).

**Scale/Scope**: 3 pages (+ 3 route files for titles, 1 loading screen); about 20 patients / notes components (10 new, 8 restyled, 9 deleted); 7 new building blocks and 6 extended (Icon, Dialog, ComingSoon, TextField, TextAreaField, SelectField); 1 new hook (`useKeyboardInset`) and 1 new utils subpath (`viewport`); 1 hook moved (`useIsMobile`); 1 new utils subpath with 6 modules and 2 date helpers; 1 endpoint, 1 service method, 1 audit method, 1 tenant-extension line, 1 migration; about 45 message keys added or changed and about 15 deleted; 1 new API E2E spec; 3 Cypress specs updated and 1 new.

## Constitution Check

_GATE: passed before Phase 0 research; re-checked after Phase 1 design (below)._

| Principle | Status | How this plan complies |
|---|---|---|
| I. Direct, complete code | PASS | Tasks name exact files; complete files, no placeholders. |
| II. Separation of concerns (NON-NEGOTIABLE) | PASS | New logic goes to `packages/utils/src/patient/` (age wording input, next appointment, avatar tint, appointment filter — today inline in `PatientAppointmentHistory`, note list items, current section, edit payload — today inline in `PatientProfile`) and `packages/utils/src/date/display.ts` (`formatDateNumeric`, `formatIsoDateNumeric`, `formatMonthYear`, `isSameLocalDay`). Each has a Jest task (`[ASK]`). In `apps/web` stay only: class-name maps, the DOM scroll reading of `useSectionSpy` (it measures and calls the pure `currentSectionId`), and `useIsMobile`. API: the controller binds routes and the user; `PatientService.deleteAttachment` orchestrates; the tenant scope stays in the Prisma extension. |
| III. SOLID & simplicity | PASS | No generic table block (one user: the list is a list of row links, research R5); one `ActionMenu` for the header and per-file menus; one `ConfirmDialog` for both deletions; the viewer and dialogs reuse 016's `Dialog`; `ComingSoon` gets a second layout instead of a second component (015 data-model §3.10). |
| IV. Type safety (NON-NEGOTIABLE) | PASS | The status filter's `e.target.value as …` cast disappears (a type guard over the status list); no `any`; message keys typed by next-intl; the new endpoint returns `Promise<void>`; tint indices are a union type. |
| V. Test-backed delivery (NON-NEGOTIABLE) | PASS, gated by the owner | Jest for every new or changed util; the new endpoint gets the four required Supertest groups; Cypress updates and one new spec (R18). All `[ASK]`. |
| VI. Multi-tenant isolation | PASS | The new endpoint reads and writes only through the tenant-scoped client; `Attachment` joins the extension's soft-delete models so every read in every service excludes deleted documents; the delete resolves the patient first (404 across clinics) and the attachment under that patient; E2E proves clinic B gets 404 and changes nothing. |
| VII. Component & styling discipline | PASS with recorded deviations | Thin `page.tsx` + `*PageClient` (unchanged pattern; the three `page.tsx` gain `generateMetadata`); React Query only; one component per file; Tailwind + `pc` tokens; no CSS Module; the pages move whole (FR-005). Deviations: the treatment tint's two custom properties in `style` on treatment badges and avatars (as 016; Complexity Tracking); Cypress specs not co-located (project `specPattern`, as 014–016). |
| Build gate | PASS | typecheck, lint, the agreed tests, then `pnpm turbo run build` are the last tasks. |

**Post-design re-check (after research.md, data-model.md, contracts/)**: unchanged. The design adds no dependency, one endpoint (tenant-scoped, audited), one migration (additive: a nullable column and an enum value), no CSS Module, no new route.

## Project Structure

### Documentation (this feature)

```text
specs/017-patients-redesign/
├── spec.md                       # approved spec
├── plan.md                       # this file
├── research.md                   # R0–R22
├── data-model.md                 # stored-data change, display model, utils, blocks, components, messages, deletions
├── quickstart.md                 # how to see and check
├── contracts/
│   ├── ui-contract.md            # pages, sections, menus, dialogs, keyboard, hooks before/after, behaviour unchanged
│   └── api-attachment-delete.md  # DELETE /patients/:id/attachments/:attachmentId
├── checklists/requirements.md
├── hook-inventory.md             # before (planning, re-checked by T001) and after (T090)
├── baseline-performance.md       # T002 (before) and T091 (after)
└── tasks.md                      # /speckit-tasks output
```

### Source Code (repository root)

```text
packages/db/prisma/
├── schema.prisma                                    # Attachment.deletedAt; AuditAction.ATTACHMENT_DELETE
└── migrations/2026121xxxxxxx_017_attachment_soft_delete/migration.sql   # NEW (T003)

apps/api/src/
├── common/tenant/tenant-prisma.ts                   # SOFT_DELETE_MODELS + 'Attachment'
├── common/audit/audit.service.ts                    # + attachmentDeleteWrite (batched with the marker)
└── patients/
    ├── patient.controller.ts                        # + DELETE :id/attachments/:attachmentId (204)
    └── patient.service.ts                           # + deleteAttachment
apps/api/test/e2e/patients/attachment-delete.e2e-spec.ts   # NEW [ASK]

packages/utils/
├── package.json                                     # + "./patient" export
└── src/
    ├── index.ts                                     # + patient namespace export (as the others)
    ├── patient/{nextAppointment,avatarTint,appointmentFilter,noteListItems,currentSection,updatePayload,index}.ts  # NEW (+ .test.ts [ASK])
    ├── viewport/{keyboardInset,index}.ts             # NEW subpath (+ test [ASK])
    └── date/display.ts                              # + formatDateNumeric, formatIsoDateNumeric, formatMonthYear, isSameLocalDay; − formatDobWithAge (+ tests [ASK], computeAge tests added)

apps/web/
├── tailwind.config.ts                               # + pc-shimmer keyframes/animation
├── messages/{he,en}.json                            # data-model §7
└── src/
    ├── lib/useIsMobile.ts                           # MOVED from features/calendar/hooks/ (3 importers updated)
    ├── lib/useKeyboardInset.ts                      # NEW: --pc-keyboard-inset for the sticky form footer (iOS)
    ├── components/ui/
    │   ├── Panel/Panel.tsx                          # NEW: white, 1px pc-hair, radius 12px
    │   ├── Badge/Badge.tsx                          # NEW: neutral | soon | tint
    │   ├── Avatar/InitialsAvatar.tsx                # NEW: tinted rounded square, sm | md | lg
    │   ├── Breadcrumb/Breadcrumb.tsx                # NEW
    │   ├── ActionMenu/ActionMenu.tsx                # NEW: "more" button + menu
    │   ├── ConfirmDialog/ConfirmDialog.tsx          # NEW: on Dialog (center sm)
    │   ├── Skeleton/Skeleton.tsx                    # NEW: shimmer bar
    │   ├── Icon/iconPaths.ts                        # + note, more, trash, upload, eye, download, file, image, pulse, refresh
    │   ├── Dialog/Dialog.tsx                        # width + 'lg' (960px) for the viewer
    │   ├── TextField, TextAreaField                 # + hint (TextField), + errorAttrs (both)
    │   ├── SelectField/SelectField.tsx              # + hideLabel
    │   ├── ComingSoon/ComingSoon.tsx                # layout 'page' | 'section'; badge via Badge
    │   └── icons/{Calendar,ChevronDown,ChevronRight,Download,Eye,FileEdit,FileText,Image,Paperclip,Trash,Upload}Icon.tsx   # DELETED (searched first)
    ├── app/[locale]/(app)/patients/
    │   ├── page.tsx, new/page.tsx, [id]/page.tsx    # generateMetadata: titles in the page's language (FR-040)
    │   ├── loading.tsx                              # restyled (spinner on pc-ground)
    │   ├── PatientsPageClient.tsx                   # heading + count, search, button, list, states
    │   ├── new/NewPatientPageClient.tsx             # breadcrumb, heading, form card
    │   └── [id]/PatientDetailPageClient.tsx         # record frame, header, side menu / tabs, sections, dialogs
    └── features/
        ├── appointments/components/AppointmentModal/AppointmentModal.tsx   # + initialPatientId
        ├── calendar/hooks/useIsMobile.ts            # DELETED (moved)
        ├── patients/
        │   ├── api/usePatients.ts                   # + useDeleteAttachment
        │   ├── api/usePatientAttachments.ts         # DELETED (unused duplicate)
        │   ├── hooks/useSectionSpy.ts               # NEW
        │   ├── lib/patientSections.ts               # NEW: section ids, message keys, icons (data, no logic)
        │   ├── lib/appointmentHistoryWindow.ts      # NEW: the history query's from / to constants (one shared query key)
        │   └── components/
        │       ├── PatientSearch/                   # restyled
        │       ├── PatientTable/                    # list rows (table look, phone rows), paging; data via props
        │       ├── PatientListSkeleton/             # NEW
        │       ├── PatientListEmpty/                # NEW: "no patients yet"
        │       ├── PatientForm/                     # create only, mockup layout, Cancel, toast
        │       ├── PatientRecordHeader/             # NEW
        │       ├── PatientSectionNav/               # NEW: side menu (≥641px) and jump tabs (≤640px)
        │       ├── PatientSection/                  # NEW: Panel + title row + body, scroll target
        │       ├── PatientSoonSection/              # NEW (added in Phase C, T067): one "coming soon" section (PatientSection + soon badge + ComingSoon)
        │       ├── PatientDetailsSection/           # NEW (from PatientProfile view part)
        │       ├── PatientDetailsEditForm/          # NEW (from PatientProfile edit part)
        │       ├── NextAppointmentValue/            # NEW
        │       ├── TreatmentBadge/                  # NEW: Badge tint with the treatment colour
        │       ├── AppointmentStatusBadge/          # NEW: Badge + StatusDot (replaces _shared/ApptStatusBadge)
        │       ├── PatientAppointmentHistory/       # restyled + filter via utils; AppointmentRow restyled
        │       ├── DocumentsSection/                # replaces DocumentsCard
        │       ├── DocumentDropArea/                # NEW
        │       ├── DocumentRow/                     # NEW: icon buttons (≥641px) / ActionMenu (≤640px)
        │       ├── AttachmentViewerModal/           # on ui/Dialog, same privacy lifecycle
        │       ├── PatientProfile/                  # DELETED (split above)
        │       ├── DocumentsCard/                   # DELETED (replaced)
        │       └── _shared/                         # DELETED (all seven)
        └── soap-notes/components/
            ├── SoapNoteForm/                        # restyled with TextAreaField; same form everywhere (FR-023)
            ├── SoapNoteItem/                        # restyled; S/O/A/P letters; linked appointment line
            ├── PatientNotesSection/                 # NEW: replaces StandaloneNotesCard, lists every note
            ├── StandaloneNotesCard/                 # DELETED
            └── SoapNoteList/                        # DELETED (no user; searched first)

apps/web/cypress/e2e/
├── patients-redesign.cy.ts                          # NEW [ASK]
└── patients-crud, soap-note-form, attachment-view   # UPDATED [ASK] (routing-flattening holds unchanged)
```

Each "coming soon" section is a `ComingSoon` with `layout="section"` placed by the page client; there is no separate component for them.

**Structure Decision**: the existing layout. Shared blocks in `apps/web/src/components/ui/` (015 R7); patients pieces in `features/patients/`; note pieces in `features/soap-notes/`; pure logic in `packages/utils/src/{patient,date}`; the API change inside `apps/api/src/patients/` and the two common services it already uses.

## Key Design Decisions (details in research.md)

1. **Soft delete through the tenant extension** (R1–R3): `Attachment` joins `SOFT_DELETE_MODELS`, so list, view-url, download-url and the delete's own lookup all skip deleted rows with no per-query code; the marker and the audit row are written in one transaction; the stored file is kept; `204 No Content`.
2. **One long page** (R6–R8): sections are `<section id>` targets; the side menu and the phone tabs are lists of jump links (not ARIA tabs), `aria-current="location"` plus weight and ground mark the current one; a rAF-throttled scroll reading feeds the pure `currentSectionId`; `scroll-margin-top` keeps titles clear of the 78px header (and of the sticky tab row on phones).
3. **Quick actions** (R9): "new note" opens the notes section's form through lifted state, scrolls there and focuses Subjective; "new appointment" opens 016's `AppointmentModal` with `initialPatientId` (and `initialStartsAt` = now, as the dashboard does); booking invalidates `['appointments']` as today, so the section and the next appointment update.
4. **Every note in the notes section** (R10): `noteListItems` joins notes with the history query's appointments; a linked note shows the appointment's date and treatment; both places read the same React Query cache, so an edit shows in both.
5. **Menus and dialogs** (R11–R13): one `ActionMenu` (menu button pattern, focus returned to its trigger before an item's action runs so a dialog opened from a menu returns focus correctly); `ConfirmDialog` for patient and document deletion; the viewer moves onto `Dialog` (new `lg` width) keeping its fetch-to-blob lifecycle exactly.
6. **Phones** (R14): one `useIsMobile` (moved to `src/lib/`) decides where an action lives, so each hook exists once at every width; layout-only differences are CSS (`max-[640px]:`).
7. **Wording** (R15): the mockup's words on the patients pages; keys shared with the calendar's new-patient form (`patients.form.*`) are not changed — the patients pages read new `patients.fields.*` keys; gender-free age and "since" lines.
8. **Clean-up** (R17): `_shared/*`, `PatientProfile`, `DocumentsCard`, `StandaloneNotesCard`, `SoapNoteList`, the unused `usePatientAttachments.ts`, eleven `components/ui/icons/*` and `formatDobWithAge` are deleted after repository-wide searches.

## Implementation Phases (tasks.md expands these)

1. **Setup**: hook inventory re-check and speed baseline before any change; the migration created (not applied) and applied at an owner-agreed moment.
2. **Foundation**: API delete (schema, extension, audit, service, controller); utils (`patient/*`, date helpers) with their `[ASK]` tests; `useIsMobile` move; icons; new and extended blocks; messages; `useDeleteAttachment`.
3. **US3 (P1) list and new patient**: list page, rows, skeleton, empty states, paging; new-patient page, form, toast; titles.
4. **US1 (P1) the patient page**: frame, header, side menu and tabs, details (view), next appointment, age, quick actions with `AppointmentModal` `initialPatientId`.
5. **US2 (P1) every action**: edit form, delete dialog, appointments section and rows, notes section (every note), note form, documents section with delete, viewer.
6. **US4 (P2) "coming soon" sections**: `ComingSoon` section layout and the five sections.
7. **US5 (P2) phones**: tabs, header "more", rows, sticky form footer, document "more" menus, touch targets.
8. **US6 (P1) languages, widths, keyboard, contrast**: coordinator walks; fixes go back to the owning task's files.
9. **Clean-up (FR-043)**: deletions after searches.
10. **Tests (`[ASK]`)**: Jest, API E2E, Cypress updates and new spec.
11. **Polish and gates**: hook inventory after, speed after, typecheck, lint, build.

## Notes for the owner

### Approval needed at this gate

- **Database migration** (T003, T004): the document-delete change adds one empty column (`deletedAt` on documents) and one audit kind. The migration file is created without touching any database (T003). Applying it to your development database (`clinic` on Postgres.app) is its own step at a moment you choose (T004), because your running API on port 4000 needs the new column and the regenerated Prisma client; it does not stop your servers, and nothing is deleted or reseeded. Production gets it through the usual deploy (`prisma migrate deploy`).

- **One sentence added to the approved spec (FR-017)**: if deleting a patient fails, the confirmation dialog stays open and says so. Today the failure is silent; a dialog that stays open without a word would look stuck. It is a message, not a new action. Say if you would rather keep it silent.

### Where the plan follows the mockup or the spec in a way you will see (no decision needed; say so if you disagree)

1. **The appointment rows keep the time range** ("01/12/2026 · 12:15–13:00"): the mockup draws only the start time, but today's rows show the range and the spec keeps all of today's content (FR-002, FR-020).
2. **The appointments and notes lists keep today's inner scrolling** once they are long (as today), so a patient with hundreds of visits does not make the page endless; the side menu still reaches every section.
3. **Phone tabs stay under the header while scrolling** (sticky), so the current section is always marked; the mockup is a still picture and does not say.
4. **Dates are written the way each language writes them** ("14.05.1985" in Hebrew, "05/14/1985" in English), from the browser's own date rules, as the calendar does; the mockup shows slashes in Hebrew.
5. **Avatar colours reuse the eight treatment tints minus the neutral one**, chosen by a fixed rule from the patient's id (the mockup does the same; FR-007 says the colour carries no meaning).
6. **"Treatment series" line drops the mockup's example "treatment 4 of 6"**: FR-027 forbids figures; the phone version's shorter approved line is used everywhere.
7. **Gender-free wording**: "בת 41 · מטופלת מאז מרץ 2025" becomes "גיל 41 · בטיפול מאז מרץ 2025", and the herbal and receipts lines drop "למטופלת" (FR-006). All new Hebrew (✚) and all English are approved by you on the finished pages (data-model §7).
8. **The appointment row's note label stays "רשומת SOAP"** (the mockup draws no text there; FR-006 keeps today's words). If you prefer "סיכום טיפול" there too, say so at the copy review.
9. **Patient delete keeps today's confirmation text and "אישור" / "ביטול"**, now in a dialog titled "מחיקת מטופל".
10. **Status names on the patients pages use the mockup's words** (only "אושר" differs from today's "מאושר"); the calendar keeps "מאושר" — FR-006 names exactly this case.
11. **The patient page's edit form uses the mockup's labels too** ("סיבת הפנייה", "(לא חובה)"), like the new-patient form, so one page never shows two wordings of the same field.
12. **The notes section is ordered by the date each note shows**: a note linked to an appointment shows and sorts by the appointment's date; an unlinked note by when it was written. Today's list held only unlinked notes, so for those nothing changes.
13. **The "סיכום חדש" button in the notes title row is the normal button size** (the button block has no smaller size; adding one for one button is not worth it).

### Follow-ups seen while reading, not part of 017

- The appointment date filters compare the UTC calendar day of each appointment (today's behaviour, kept by FR-002): an appointment late in the evening in Israel can fall on the next day's filter. A fix belongs in its own small change.
- `usePatientList` is also used by the calendar's patient picker and the header search; nothing changes there.
- The patient form's validation messages are English in both languages (the shared Zod schema's strings; same as 015/016 noted).
- Restoring a deleted document is done by hand in the database (clear `deletedAt`); the app has no restore (spec Out of Scope).

### Risks

| Risk | Mitigation |
|---|---|
| A restyle changes behaviour (FR-002) | Handlers, payloads and query keys are listed in contracts/ui-contract.md §8; the reviewer diffs each against `HEAD`; the moved inline logic has unit tests (`[ASK]`). |
| Another read of `Attachment` starts hiding or showing rows differently | `Attachment` reads are only in `PatientService` (three) and `test-utilities` (raw client, unaffected); research R1 lists them; the E2E covers list, view and download after delete. |
| The audit row and the deletion marker get out of step | One transaction for both writes (R2); E2E checks both. |
| The migration disturbs the owner's running API | The schema edit and migration file (T003) are made in the same sitting as the apply (T004), at the owner's moment: a changed schema regenerates the Prisma client on any turbo typecheck, and that client would read a column the database does not yet have. Additive only. |
| A hook is lost or doubled at a width | Inventory before (T001) and after (T090); `useIsMobile` decides placement so each hook is rendered once. |
| Focus is lost when a dialog opens from a menu that closes | `ActionMenu` returns focus to its trigger before running an item's action (R11); checked in the keyboard walk. |
| The sticky phone footer hides behind the on-screen keyboard on iOS | `interactive-widget=resizes-content` viewport hint plus `sticky bottom-0`; checked by the owner on a real phone at Phase D (R14). |
| Cypress specs wipe the database they run against | Never run against the development API; only `[ASK]` tasks, on the test stack. |
| The build clashes with the dev server's `.next` | The coordinator runs the build once, last (as 016). |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| `useKeyboardInset` sets `--pc-keyboard-inset` on `<html>` through `style.setProperty` (Principle VII: no inline styles) | The keyboard's height is known only at run time, from `window.visualViewport`; the footer reads the variable through a Tailwind class. No `style` attribute appears in JSX. | A fixed bottom padding (wrong for every keyboard height); doing nothing (iOS hides Save behind the keyboard, FR-029) |
| Inline `style` with two CSS custom properties (`--tint-bg`, `--tint-fg`) on treatment badges, next-appointment and note badges (Principle VII: no inline styles) | A treatment colour is user data (any hex); same rule and helper (`tintStyle`) as 016. Avatars use fixed tint classes (`bg-pc-tint-N-bg`), not inline style. | Runtime-generated classes per colour (more code, same effect) |
| `features/patients/hooks/useSectionSpy.ts` reads element positions in `apps/web` (Principle II) | Reading the DOM is I/O and cannot live in `packages/utils`; the decision (`currentSectionId`) is pure and in utils with tests. | Moving DOM reads into utils breaks "pure functions only" |
| Cypress specs in `apps/web/cypress/e2e/`, not next to the components (Principle VII "co-located") | The project's `specPattern`; every spec lives there (as 014–016). | A Cypress configuration change for one feature |
| Not a violation, recorded for clarity: tests are written after the code and only when the owner approves each `[ASK]` task (Principle V asks for tests before "done", not tests first) | The owner's standing rule; the specs wipe the database they run against and there is no local test stack. 017 is not done until T080–T088 are green and the build passes (T095 says so). | — |
