# Research: Patients Redesign (017)

**Feature**: `017-patients-redesign` | **Date**: 2026-12-10

Each item: Decision, Rationale, Alternatives considered. Facts were read from the code at `1ea0eba` (branch `017-patients-redesign`).

---

## R0. Where Phase C runs

**Decision**: in this checkout (`/Users/shahaf/Desktop/Projects/ClinicManager`, branch `017-patients-redesign`), which is the folder the owner's dev servers serve (web 3000, API 4000). No worktree.

**Rationale**: 016's gate had to choose between a worktree and the main checkout; here the feature branch is already checked out where the servers run, `node_modules` exist and `packages/utils` builds there. Browser checks (`[COORD]`) see the 017 code directly.

**Alternatives**: a worktree with a second dev server (two installs, two servers; no gain).

---

## R1. Soft delete of a document: where the hiding happens

**Decision**: add `deletedAt DateTime?` to `Attachment` and add `'Attachment'` to `SOFT_DELETE_MODELS` in `apps/api/src/common/tenant/tenant-prisma.ts`. The extension then adds `deletedAt: null` to every read (`findFirst`, `findMany`, `count`, …) of `Attachment` that does not already constrain `deletedAt`.

Reads of `Attachment` today (searched): `PatientService.listAttachments` (`findMany`), `createAttachmentDownloadUrl` and `createAttachmentViewUrl` (`findFirst`) — all through the tenant client, so all three skip deleted documents with no code change; `TestUtilitiesService` uses the raw `PrismaService` for `deleteMany` (unaffected). No other module reads attachments (the AI assistant, 013, is not on this branch; when it lands, it gets the same behaviour through the extension).

**Rationale**: this is exactly how patients and appointments are soft-deleted today (spec FR-046: "the same way a deleted patient is kept today"); one line protects every present and future read; FR-045's "one already deleted MUST be refused as not found" falls out of the delete's own lookup.

**Alternatives**: `where: { deletedAt: null }` in each query (easy to forget in the next query); a hard delete with a copy in an archive table (more schema, not asked); deleting the stored object (FR-046 forbids).

---

## R2. The delete endpoint and its audit row

**Decision**:
- Route `DELETE /patients/:id/attachments/:attachmentId` on `PatientController`, `@HttpCode(204)`, `@CurrentUser()` and `@Req()` forwarded exactly as the view and download routes do (user id, IP, user agent).
- `PatientService.deleteAttachment(patientId, attachmentId, request)`: `findOrThrow(patientId)` (404 "Patient not found" across clinics or for a deleted patient); `attachment.findFirst({ where: { id: attachmentId, patientId } })` (404 "Attachment not found" for unknown, another patient's, another clinic's or already deleted); then **one transaction** with two writes: `attachment.update({ where: { id }, data: { deletedAt: now } })` and the audit row.
- `AuditService` gets one narrow method for the new action, following its "one method per action" rule. Because the two writes must commit together, the method returns the un-awaited Prisma write (`attachmentDeleteWrite(input)`), and the service passes both writes to `this.db.$transaction([...])` (Prisma's batch transaction, which the tenant-extended client supports for query-extension operations). Audit row: `action: 'ATTACHMENT_DELETE'`, `resourceType: 'Attachment'`, `resourceId: attachment.id`, `metadata: { fileName, mimeType, patientId, ipAddress, userAgent }` (the patient id is in the metadata because FR-045 asks "which document and patient"; `resourceId` stays a plain string, so the audit row outlives the document).
- Response: 204 with no body. The web client already accepts an empty 2xx body (`api-client.ts`: "A successful response may legitimately carry no body").

**Rationale**: FR-045 (signed-in only — the global JWT guard; own clinic only — the extension and the patient lookup; refuse as not found without revealing existence — same 404 text whether the row exists elsewhere or not; recorded in the audit trail). Audit and marker in one transaction: neither "deleted but not audited" nor "audited but not deleted" can happen. The view and download routes audit before minting; for a delete, atomicity is the equivalent guarantee.

**Alternatives**: audit then update sequentially (a failed update leaves a false audit row); update then audit (a failed audit leaves an unaudited deletion); an interactive transaction passing `tx` into `AuditService` (changes its constructor-injected client pattern for one method); `200` with the deleted row (no consumer needs it).

**Validation**: the route has no body and no query. "DTO validation" for it is the path parameters: an unknown or malformed id resolves to 404, exactly as the existing view-url E2E's "not-found validation" group does. No Zod schema is added to `packages/shared` (nothing to validate beyond existence).

---

## R3. Migration

**Decision**: edit `schema.prisma` (`Attachment.deletedAt DateTime?`; `enum AuditAction { … ATTACHMENT_DELETE }`), then write the migration **without touching any database**, with `prisma migrate diff`:

```bash
git show HEAD:packages/db/prisma/schema.prisma > "$SCRATCH/schema-before.prisma"
pnpm --filter @clinic/db exec prisma migrate diff \
  --from-schema-datamodel "$SCRATCH/schema-before.prisma" \
  --to-schema-datamodel prisma/schema.prisma --script
```

Its output goes into `packages/db/prisma/migrations/<YYYYMMDDHHMMSS>_017_attachment_soft_delete/migration.sql` (timestamp = the moment it is created, so it sorts after `20260616103822_012_auth_extensions`). Expected SQL:

```sql
ALTER TYPE "AuditAction" ADD VALUE 'ATTACHMENT_DELETE';
ALTER TABLE "Attachment" ADD COLUMN "deletedAt" TIMESTAMP(3);
```

Applying it to the development database (`prisma migrate deploy`, then `prisma generate`) is a separate coordinator step at a moment the owner agrees (T004). The API E2E stack applies migrations itself (`postgres-container.ts` runs `migrate deploy`).

**Why not `prisma migrate dev --create-only`**: it connects to the development database and a shadow database and checks for drift. The owner's `clinic` database has `20260823064355_013_ai_assistant` applied (from the 013 work, read from `_prisma_migrations` on 2026-12-10), which is not in this branch's migrations folder, so `migrate dev` would report drift and offer to reset the database. `migrate diff` between two schema files needs no database; `migrate deploy` applies only pending migrations and does not check drift, so T004 is safe with the extra 013 row present.

**Rationale**: the owner's API on port 4000 needs the column before the new code serves requests, so the apply moment is the owner's. Additive change: existing rows get `NULL` (= not deleted). `ALTER TYPE … ADD VALUE` is allowed inside Prisma's migration transaction on PostgreSQL 12+ because the new value is not used in the same transaction.

**Alternatives**: `migrate dev` (applies immediately, and here would ask for a reset because of the 013 drift); a hand-written migration (risks drift from `schema.prisma`; `migrate diff` writes exactly what Prisma expects).

---

## R4. Pure logic for `packages/utils`

**Decision**: a new subpath `@clinic/utils/patient` (`src/patient/index.ts`, `package.json` `exports["./patient"]`, `src/index.ts` `export * as patient from './patient'`), plus helpers in `src/date/display.ts`. Signatures in data-model §3. Summary:

| Function | Replaces / serves |
|---|---|
| `nextAppointment(appointments, now)` | FR-014 |
| `patientAvatarTint(patientId)` | FR-007 (fixed rule, no meaning) |
| `filterAppointments(appointments, filter)` + `isAppointmentStatusFilter(value)` | the inline filter and the `as` cast in `PatientAppointmentHistory` (same semantics as today, including the UTC-day comparison — FR-002; follow-up in plan.md) |
| `noteListItems(notes, appointments)` | FR-022 |
| `currentSectionId(sections, offset, atBottom)` | FR-016 / FR-030 current entry |
| `patientUpdatePayload(form)` | the inline payload clean-up in `PatientProfile.handleSave` (same result) |
| `formatDateNumeric(iso, locale)`, `formatIsoDateNumeric(ymd, locale)`, `formatMonthYear(iso, locale)`, `isSameLocalDay(iso, now)` | FR-013 (date of birth in the page's language), "patient since" (month and year), the appointment and note dates, "today" in the next appointment |
| `computeAge` (exists) | FR-013 age; gets its first tests (29 February, under one year, birthday today) |
| `formatDobWithAge` | deleted (English-only; its one user is replaced) |

**Rationale**: constitution II; each has edge cases worth a unit test (SC-004 names them).

**Alternatives**: putting them under `dashboard/` or `calendar/` (wrong owner; the patient page is their user).

---

## R5. Patients list: table look without a table block

**Decision**: keep the list as a `<ul>` of whole-row links (`patient-row` on the `<Link>`), drawn as the mockup's table: a white `Panel`, a header row (`aria-hidden`, as today) with the column names, rows with a 1px `pc-hair` divider, hover `#fafafc`-like ground (`pc-fill` at reduced strength is not a token; use `hover:bg-pc-ground`). Columns on tablets and computers: name (avatar + name), phone, email, arrow. On phones (≤ 640px) the same element becomes the mockup's row: avatar, name over phone, arrow; email hidden with CSS. The arrow icon is `left` in Hebrew and `right` in English (`rtl:`/`ltr:` variants around one `Icon`).

**Rationale**: the whole row is one action (open the patient), which a `<table>` cannot express without a stretched-link trick; today's structure and hook stay; FR-041 keeps `patient-row` on "the table row and the phone row" — one element serves both. Screen readers read each row link as "name, phone, email". A generic Table block has no second user (constitution III).

**Alternatives**: `<table>` with a stretched link in the name cell (`position: relative` on `<tr>` is unreliable; nested interactive semantics); separate phone and desktop markup (doubles the hook).

---

## R6. Patient page layout

**Decision**: `PatientDetailPageClient` renders, on `pc-ground`: breadcrumb; `PatientRecordHeader`; then a grid `[200px_1fr]` gap 28px from 641px (side menu column + sections column), one column on phones with the tab row. Max inner width 1280px, page padding 28/40/56px (tablet 24px sides, phone 0 with sections padded 14/16px). Sections in order (mockup): Summary = Details, then "Points in the last treatment" + "Diagnosis" (two columns from 1024px, stacked below), "Treatment series"; Appointments; Clinical notes; Herbal prescriptions; Documents; Receipts. Each section is a `PatientSection` (a `Panel` with a title row: `h2` 16px 600, count badge, optional actions at the end) with an `id` and `scroll-mt-*`.

The Summary jump target is the Details section; the side menu entry "Summary" covers Details and the three clinical "coming soon" sections (spec Assumptions).

**Rationale**: FR-012, FR-016, FR-026; mockup `.ptgrid`, `.stack`, `.two`.

**Alternatives**: keeping cards collapsible (FR-024 removes collapsing).

---

## R7. Side menu, phone tabs and the current section

**Decision**:
- **Markup**: `<nav aria-label="חלקי התיק">` with a list of `<a href="#<id>">` links. A click is handled: `preventDefault`, `scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })` on the target section, then focus moves to the section's `h2` (`tabIndex={-1}`, `preventScroll: true`) so keyboard and screen-reader users land in the section. The address does not change (no history entries).
- **Not ARIA tabs**: the phone row is the same jump links styled as chips (mockup `.tabsx`); there are no tab panels, so `role="tablist"` would be wrong. Arrow keys are not required; Tab moves between links (FR-038 "operable by keyboard").
- **Current entry**: `aria-current="location"`, weight 600, `pc-teal-soft` ground, `pc-teal-ink` text (more than colour: weight and ground). "Coming soon" entries use `pc-quiet` text and a `soon` badge; they still jump to their section.
- **Following the scroll**: `useSectionSpy(ids)` listens to `scroll` and `resize` (passive, throttled with `requestAnimationFrame`), reads each section's `getBoundingClientRect().top`, and calls `currentSectionId(positions, offset, atBottom)`; `offset` = header height + 24px (+ tab row height on phones); `atBottom` = the page is scrolled to its end (then the last section is current, so short last sections can be marked). *Added in Phase C (T070):* after a jump (side menu, phone chip, quick "new note") the jumped-to entry is pinned as current, because sections near the page end cannot reach the top and `atBottom` would otherwise mark the last one. The jump's own scroll ends on the window's `scrollend` (a short timeout as fallback, also when the page does not move); the next window `scroll` after that clears the pin and the rule above resumes. Typing never clears it; scrollbar, keyboard, focus and touch scrolling of the page do; a sideways swipe of the tab row does not (it scrolls the row, not the page). The phone tab row is 53px (4px top padding + 36px chips + 12px bottom padding + 1px edge).
- **Staying in view**: side menu `sticky top-[calc(var(--pc-header-h)+20px)]`; phone tab row `sticky top-[var(--pc-header-h)]`, white, with a `pc-hair` bottom edge, horizontally scrollable (`overflow-x-auto`, no visible scrollbar), the current chip scrolled into view when it changes by scrolling the row only (`scrollBy`, keeping the row's 16px padding as margin; never the page — corrected in Phase C).
- **Titles not under the header** (FR-016): sections carry `scroll-mt-[calc(var(--pc-header-h)+16px)]`, on phones `max-[640px]:scroll-mt-[calc(var(--pc-header-h)+64px)]` (tab row 36px + 12px padding + 1px edge + air).
- **Motion**: smooth scrolling only without reduced-motion (FR-039).

**Rationale**: the pattern that matches "jump to a section" semantics; pure decision in utils; sticky positioning needs no JavaScript.

**Alternatives**: `IntersectionObserver` (thresholds misbehave with very short and very long sections; still needs a tie-break rule); hash links that change the address (history noise; Next.js scroll restoration fights the sticky offset).

---

## R8. Age, "patient since", next appointment

**Decision**:
- Header line: "גיל {age} · בטיפול מאז {monthYear}" / "Age {age} · Patient since {monthYear}" (gender-free, FR-006); without a date of birth only the "since" part is shown (FR-013 AS-2). `age = computeAge(dateOfBirth, new Date())`; `monthYear = formatMonthYear(createdAt, locale)` ("מרץ 2025" / "March 2025").
- Details "Date of birth": `formatIsoDateNumeric(dateOfBirth, locale)` + " · " + "גיל {age}" / "age {age}"; "—" without one.
- Next appointment: `nextAppointment(historyAppointments, new Date())` over the appointments the history section already loads (epoch → now + 365 days, as today; a booking more than a year ahead is not shown — same window as the history). Shown as "היום, 12:15" / "Today, 12:15" when `isSameLocalDay`, otherwise "{date}, {time}"; then the `TreatmentBadge`. "—" when none. The value is computed on render; the page does not re-render on a timer (an appointment that starts while the page is open stays "next" until the next render or refetch — acceptable for a display value).

**Rationale**: FR-013, FR-014, SC-004; one data source for the history and the next appointment means they cannot disagree, and booking from the quick action updates both through the existing `['appointments']` invalidation.

**Alternatives**: a dedicated "next appointment" API (backend change, forbidden); a separate query from now onward (a second request for the same data).

---

## R9. Quick actions

**Decision**:
- **New note**: the page client owns `newNoteOpen`. The header's "סיכום" sets it to true and requests a jump to the notes section; `PatientNotesSection` shows `SoapNoteForm` at the top of its list while it is true; the form's `autoFocusFirst` prop focuses Subjective after mount (`focus()` scrolls it into view; the section jump runs first so the title is visible). The section's own "סיכום חדש" sets the same state (one form, never two). Closing the form (save or cancel) sets it to false.
- **New appointment**: the header's "תור" opens `AppointmentModal` (016) with `mode="create"`, `initialPatientId={patient.id}` (new optional prop: seeds the form's `patientId`; the picker already shows a chosen patient's name through `usePatient(value)`), `initialStartsAt={nowDatetimeLocalValue()}` (as the dashboard's quick action does), and an `onSubmit` that awaits `useCreateAppointment().mutateAsync(values)` and closes (exactly as `CalendarPageClient.handleModalSubmit`'s create branch). The dialog is full-screen on phones by its own `useIsMobile` (016). The patient remains changeable in the picker, as in the calendar ("otherwise behaving exactly as from the calendar").
- Labels: visible "סיכום" / "Note" and "תור" / "Appointment" (mockup), with `note` and `cal` icons; "תור" is the primary (teal) button, "סיכום" and "עריכה" secondary.

**Rationale**: FR-015, US1 AS-5/AS-6, SC-003; the only change outside the patients area is one optional prop (spec Out of Scope allows exactly this).

**Alternatives**: a patient-locked picker (the calendar has none; "exactly as from the calendar"); navigating to the calendar (two steps).

---

## R10. Every note in the notes section

**Decision**: `PatientNotesSection` (replaces `StandaloneNotesCard`, keeps `data-testid="unlinked-notes-section"` and `add-unlinked-soap-note`) reads `useSoapNoteList(patientId)` (all notes, server order `createdAt desc`) and the history query's appointments, and renders `noteListItems(notes, appointments)`: each item is the note plus `appointment: { startsAt, treatmentTypeId } | null` and `date`. A linked note's line shows the appointment's date and the `TreatmentBadge`; an unlinked note (or one whose appointment is not in the loaded window, or was deleted) shows the note's own creation date. The list is sorted newest first by that same `date`, so the order never contradicts the dates shown. Count in the title and in the side menu = all notes. "New note" creates an unlinked note, as today. The appointment row keeps reading the linked note from the same `useSoapNoteList` cache (`notes.find(n => n.appointmentId === appt.id)`), so an edit in one place re-renders both (one query key, invalidated by both mutations as today).

**Rationale**: FR-022 (owner, 2026-12-09); no new request.

**Alternatives**: a second query for linked notes (none needed; the list already returns every note).

---

## R11. "More" menus (`ActionMenu`)

**Decision**: one building block `components/ui/ActionMenu/ActionMenu.tsx`: a trigger (`Button` quiet, `iconOnly`, `more` icon, `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, required `aria-label`) and, while open, a menu panel (015's menu look: white, `shadow-pc-pop`, radius 10px, padding 6px; items 38px, 44px on phones; radius 7px; hover and active ground `pc-fill`; a `danger` item in `pc-err`) positioned under the trigger at the inline end. Behaviour (menu button pattern): opening focuses the first item; ArrowDown / ArrowUp move with wrap, Home / End jump; Enter / Space activate; Escape and Tab close and return focus to the trigger; a pointer press outside closes it. **On activation the menu closes and focuses its trigger first, then runs the item's action** (so a dialog opened from an item records the trigger as its opener and returns focus there, FR-038). Items: `{ id, label, icon?, danger?, onSelect, attrs? }` where `attrs` carries `data-cy`. Panel `z-40` (under the 78px header's `z-50` and the toast's 9999); it is not portalled, and no ancestor of its uses has `overflow: hidden` (checked in the walks).

Uses: the patient header (desktop: Delete; phones: Edit and Delete) and each document row on phones (View where possible, Download, Delete).

**Rationale**: FR-017, FR-031, FR-032, FR-038; 015 built the menu look for the user menu.

**Alternatives**: the native `popover` attribute (focus management still manual; anchoring needs CSS anchor positioning not in every target browser); reusing `UserMenu` (its items and data are user-specific).

---

## R12. Confirmation dialogs (`ConfirmDialog`)

**Decision**: `components/ui/ConfirmDialog/ConfirmDialog.tsx` on 016's `Dialog` (`variant="center"`, `width="sm"`; on phones it stays centred at `calc(100% - 32px)` — a short question does not need a sheet): title (`h2`), body text, an optional inline error (`InlineMessage` error), footer with Cancel (`secondary`) and Confirm (`crimson`, `loading` while pending). Props: `title`, `body`, `confirmLabel`, `cancelLabel`, `onConfirm: () => Promise<void>`, `onClose`, `error?`, `confirmAttrs?` (for `data-cy="confirm-delete-patient"`). The initial focus is Cancel (`initialFocusRef`), so Enter does not delete by accident. Escape and Cancel close, except while the confirm request is pending (then both do nothing, so a failure is always shown in the open dialog); a backdrop click does not (a destructive question should not vanish on a stray click; `closeOnBackdrop` false, the `Dialog` default).

Patient: title "מחיקת מטופל" ✚, body today's `profile.deleteConfirm`, confirm today's `common.confirm` ("אישור"), cancel `common.cancel`; on success `router.push('/patients')` (today); on failure the dialog stays with `patients.record.deleteError` ✚ (today the failure was silent — this is a message, not a new action; FR-002 keeps the flow).
Document: title "מחיקת מסמך" ✚, body "למחוק את {fileName}? אי אפשר לבטל את המחיקה מתוך האפליקציה." ✚ (FR-044 names the file and says it cannot be undone from the app), confirm "מחיקה" ✔, on success the dialog closes (the list refetches), on failure the error stays in the dialog (FR-044 "an error message says so").

**Rationale**: FR-017, FR-044; one block for two uses.

**Alternatives**: today's inline banner (FR-017 asks for a dialog).

---

## R13. Document viewer on the shared `Dialog`

**Decision**: `AttachmentViewerModal` renders `Dialog variant="center" width="lg" closeOnBackdrop` (new `lg` width: `w-[min(960px,92vw)]`; height `h-[min(80vh,720px)]` via `className`), `data-cy="attachment-viewer-modal"` on the `<dialog>` (rest props), header with the file name (`h2`, truncated, `title` attribute with the full name) and a Close icon button (`attachment-viewer-close`, `aria-label` `closeViewer`). The fetch-to-blob lifecycle is unchanged line for line: `useAttachmentViewUrl` (gcTime 0, no retry), `fetch` into a `Blob` with `AbortController`, `useObjectUrlForBlob` (revoked on unmount), `<img>` for images, `<iframe>` without `sandbox` with `referrerPolicy="no-referrer"` for PDFs. The component's own `showModal`/`close` effect is removed (the `Dialog` does it); Escape, Close and a backdrop click all call `onClose`, the parent unmounts the viewer, which revokes the URL (FR-025). Focus returns to the View button (desktop) or the file's "more" trigger (phones, R11).

The viewer's body ground is `pc-fill`; loading uses `Spinner`; an error uses `InlineMessage`.

**Rationale**: FR-025; the 016 frame gives focus trap, return, Escape and scroll lock.

**Alternatives**: restyling the viewer's own `<dialog>` (two dialog implementations).

**Test impact**: `attachment-view.cy.ts` closes by `click(0, 0)` on the dialog element; the shared `Dialog` closes only on a press-and-release outside its box, so that line must click outside the box (for example `cy.get('body').click(5, 5)` or a click on the dialog with coordinates outside its rectangle). Listed in R18.

---

## R14. Phones

**Decision**:
- **Breakpoint**: ≤ 640px (spec Assumptions; `max-[640px]:` in classes, `useIsMobile` in code). `useIsMobile` moves from `features/calendar/hooks/` to `src/lib/useIsMobile.ts` (it is now used by three features); its three importers (`CalendarView`, `AppointmentModal`, `AppointmentDetailsModal`) are updated; no behaviour change.
- **Where an action lives** is decided with `useIsMobile` so each hook is rendered once: header Edit (button vs menu item), document actions (icon buttons vs menu), drop area vs "upload file" button (`attachment-select-btn` on whichever is shown). Pure layout differences use CSS.
- **List**: rows per R5. **New patient**: one field per row; the footer (Cancel, Save) `sticky bottom-0` white with a `pc-hair` top edge (mockup `.stick`). For the on-screen keyboard, `new/page.tsx` exports `viewport = { interactiveWidget: 'resizes-content' }` (Chrome on Android then resizes the layout, keeping the sticky footer above the keyboard). iOS Safari does not shrink the layout viewport for the keyboard, so a `sticky bottom-0` footer can sit behind it: `useKeyboardInset` (T038a) reads `window.visualViewport` and sets `--pc-keyboard-inset` on the document, the footer's `bottom` uses that variable, and the arithmetic is the pure `keyboardInset` in `@clinic/utils/viewport` with a Jest test. Where the layout resizes, the inset is 0. Still checked on a real phone by the owner at Phase D (FR-029); the implementer checks that the page's rendered viewport meta still has `width=device-width, initial-scale=1`.
- **Patient page**: header white block (avatar 52px radius 12px, name 22px), the two quick actions sharing the width plus the 44px "more" button; sticky tab row (R7); sections padded 14/16px; touch targets ≥ 44px (FR-033): buttons and icon buttons are 44px below `sm` already (015 blocks), menu items 44px on phones, tab chips 36px tall as drawn (the mockup draws them smaller; FR-033 allows "where the mockup does not draw it smaller").
- **New-appointment dialog**: full-screen by 016's own rule.

**Rationale**: FR-029 to FR-034; 016 used the same approach (`open-create-appointment` rendered once).

**Alternatives**: CSS-only hiding of duplicate controls (two elements with one hook; Cypress `click()` fails on multiple matches).

---

## R15. Wording and message keys

**Decision**:
- Keys used **only** by the patients pages and notes change value in place to the mockup's words (`patients.profile.history.title` → "טיפולים", `patients.profile.soap.standaloneTitle` → "סיכומי טיפול", `patients.profile.attachments.*` …). Keys **shared** with another screen are not changed: `patients.form.*` is read by the calendar's `AppointmentNewPatientForm` and `AppointmentModal`, so the patients pages read new `patients.fields.*` labels, `patients.new.*` and `patients.record.*`; `appointments.status.*` stays (shared with the calendar).
- New texts in both languages (FR-006): data-model §7 is the full table, marking ✔ (mockup Hebrew), ✚ (new Hebrew written in planning), ✎ (English), all approved by the owner on the finished pages.
- Gender-free (FR-006): "גיל {age}" not "בת 41"; "בטיפול מאז" not "מטופלת מאז"; "שהתאמתם" / "שהופקו" without "למטופלת".
- Optional fields: the label text plus a separate "(לא חובה)" hint in `pc-quiet` (mockup `<em>`), via the `hint` slot `TextAreaField` already has and the same slot added to `TextField` (`hint?: string`, rendered after the label; 016's `TextAreaField` precedent).
- Tab titles (FR-040): `generateMetadata` in the three `page.tsx` files (015's reminders pattern): "מטופלים" / "Patients", "מטופל חדש" / "New patient", "תיק מטופל" / "Patient record" — the patient page's title never contains the name.

**Rationale**: FR-006 and its "shared texts change only where the patients pages use them".

**Alternatives**: changing `patients.form.*` (changes the calendar's dialog without owner approval).

---

## R16. Building blocks: which exist, which are new

| Spec group E item | Decision |
|---|---|
| table | none (R5) |
| patient avatar with initials | NEW `ui/Avatar/InitialsAvatar.tsx` (rounded square on a tint class; sizes 28/36/64, phone header 52). 016's `PatientInitials` (40px circle on the treatment tint, inside the calendar dialogs) stays. |
| badge (count, status, treatment tint, "coming soon") | NEW `ui/Badge/Badge.tsx` (`tone: 'neutral' \| 'soon' \| 'tint'`, `size: 'md' \| 'sm'` — sm for the side menu's 20px badges); status = `Badge` + `StatusDot showLabel` (feature component `AppointmentStatusBadge`); tint = feature component `TreatmentBadge`; `ComingSoon` uses `Badge tone="soon"` (keeps `data-testid="coming-soon-badge"`). |
| breadcrumb | NEW `ui/Breadcrumb/Breadcrumb.tsx` |
| "more" actions menu | NEW `ui/ActionMenu/ActionMenu.tsx` (R11) |
| side menu and phone tabs | feature component `PatientSectionNav` (one user) |
| file drop area | feature component `DocumentDropArea` (one user) |
| loading skeleton rows | NEW `ui/Skeleton/Skeleton.tsx` (a bar; the list skeleton composes it) + `pc-shimmer` keyframes |
| date field | existing `TextField type="date"` (016) |
| card | NEW `ui/Panel/Panel.tsx` (the working-page card: white, 1px `pc-hair`, radius 12px — the mockup's `.card`); 015's `Card` stays the auth card look |
| confirmation | NEW `ui/ConfirmDialog/ConfirmDialog.tsx` (R12) |
| icons | `iconPaths.ts` + `note`, `more`, `trash`, `upload`, `eye`, `download`, `file`, `image`, `pulse`, `refresh`, copied from `ICONS` in `build_round5.py` (all ten exist there; `more` is three stroked circles of radius 1.3 in the mockup, which the current `Icon` renderer already draws; `Icon.tsx` does not change) |
| existing, extended | `Dialog` (+ `width: 'lg'`), `ComingSoon` (+ `layout`), `TextField` (+ `hint`), `Icon` paths |
| existing, used as is | `Button`, `ButtonLink`, `TextField`, `TextAreaField`, `SelectField`, `StatusDot`, `TintSwatch`, `InlineMessage`, `Spinner`, `ErrorTooltip` |

**Rationale**: 015 decided each block is built with its first screen; blocks only for repeated or cross-area needs (constitution III).

---

## R17. Deletions (FR-043)

Each is preceded by a repository-wide search; anything with another user stays.

| Deleted | Last user moved by 017 |
|---|---|
| `features/patients/components/_shared/{ApptStatusBadge,CountBadge,GhostButton,Kicker,LinkButton,SectionIcon,SectionTitle}.tsx` | patients and notes components |
| `features/patients/components/PatientProfile/PatientProfile.tsx` | split into header, details, edit form |
| `features/patients/components/DocumentsCard/DocumentsCard.tsx` | `DocumentsSection` |
| `features/soap-notes/components/StandaloneNotesCard/StandaloneNotesCard.tsx` | `PatientNotesSection` |
| `features/soap-notes/components/SoapNoteList/SoapNoteList.tsx` | none today (searched: no importer) |
| `features/patients/api/usePatientAttachments.ts` | none today (duplicate of the hook in `usePatients.ts`) |
| `features/calendar/hooks/useIsMobile.ts` | moved to `src/lib/` |
| `components/ui/icons/{CalendarIcon,ChevronDownIcon,ChevronRightIcon,DownloadIcon,EyeIcon,FileEditIcon,FileTextIcon,ImageIcon,PaperclipIcon,TrashIcon,UploadIcon}.tsx` | patients and notes components (searched: no other importer) |
| `PatientForm`'s `mode: 'edit'` branch and `patientId` prop | none (the patient page edits with its own form; searched) |
| `packages/utils` `formatDobWithAge` | `PatientProfile` |
| message keys left unused (data-model §7.3) | |

**Kept**: `components/ui/icons/{CheckIcon,CloseIcon,LeafIcon,PencilIcon,PlusIcon}.tsx` (treatment types use them); `computeAge` (its user today is `formatDobWithAge`; 017's header and details use it directly); `isoToLocalDate` is deleted too if, after 017 replaces it with `formatDateNumeric` in `AppointmentRow` and `SoapNoteItem` (it formats in the browser's language, not the page's), the search finds no user (T077); Heartwood tokens and classes (dashboard and treatment types).

---

## R18. Tests affected (FR-042) and new

All `[ASK]`.

| Spec | Status after 017 | Change |
|---|---|---|
| `patients-crud.cy.ts` | breaks | Delete is inside "more": click the new hook `patient-more` (the header's "more" trigger), then `delete-patient`, then `confirm-delete-patient` in the dialog. Field ids `#fullName`, `#phone`, `#email`, `#mainComplaint` stay on the new-patient form (contracts §5.3) so creation steps hold. "No patients found" still shows for a search with no match. |
| `soap-note-form.cy.ts` | holds | each test signs up a fresh clinic, so the unlinked-note test still sees one note even though every note is now listed. Optional hardening (T086): scope the query to `[data-testid="unlinked-notes-section"]` and the note's text. The `soap-error-*` hooks stay on the error text (T028a, T056). |
| `attachment-view.cy.ts` | one step breaks | backdrop close: click outside the dialog box (R13). The visit uses the Hebrew URL (`/patients/<id>`); hooks unchanged. |
| `routing-flattening.cy.ts` | holds | `patient-profile` stays on the record wrapper. |
| `new-patient-and-appointment.cy.ts`, `existing-patient-appointment.cy.ts`, `global-patient-search.cy.ts`, `dashboard-*`, `global-header.cy.ts`, `patient-picker-initial-list.cy.ts`, `appointment-lifecycle.cy.ts` | hold | they reach the patients pages only through `patient-row`, URLs, or the calendar dialog, all kept. |
| NEW `patients-redesign.cy.ts` | — | list count and empty state; new patient Cancel and toast; side menu jump and current entry; quick "new note" focus; quick "new appointment" with the patient chosen; document delete (confirm, cancel); phone width: tabs, header "more" with Edit, document "more". |
| NEW `apps/api/test/e2e/patients/attachment-delete.e2e-spec.ts` | — | contracts/api-attachment-delete.md §4 |
| `packages/utils` Jest | — | one test file per new module; `display.test.ts` gains the date helpers and `computeAge`, loses `formatDobWithAge` if it had tests (it has none today). |

---

## R19. Performance baseline (SC-009)

**Decision**: as 016 (T002 before, T091 after): in the owner's dev server, time to the list's first row and to the patient page's sections (details, appointments, notes, documents) for a fixed seeded patient, five runs each, median. If the dev numbers are inconclusive (016's experience), repeat on a production build (`next build && next start` on another port — run by the coordinator, not a subagent, and only when the owner agrees, because it is a long-running server).

---

## R20. What the patient page fetches

Unchanged queries and keys: `['patients','detail',id]`, `['appointments','list',{from,to,patientId}]` (the `from` / `to` values are module-load constants today; they move to `features/patients/lib/appointmentHistoryWindow.ts` so the page client — for the next appointment and the count — and the history section use the identical key and React Query sends one request), `['soap-notes','list',patientId]`, `['patients','attachments',id]`; plus `['treatment-types','list',true]` via `useTreatmentTypeList(true)` — archived types included, because the history reaches back to treatments that may since have been archived (`useTreatmentTypeList()` without the flag drops them and the badge would lose its name); the treatment-types page uses the same key, the calendar uses the active-only key. Mutations and their invalidations unchanged; the new `useDeleteAttachment(patientId)` invalidates `['patients','attachments',patientId]`.

---

## R21. Loading and "not found" on the patient page

**Decision**: while the patient query is pending: the breadcrumb with a skeleton name, a header skeleton (avatar square + two bars), and the section column with three `Panel` skeletons (sections then load on their own, as today — spec Assumptions). On error or no patient: a centred message in a `Panel` (`patients.profile.notFound`, today's text) with the breadcrumb back to the list. The route `loading.tsx` (shared by the three pages) becomes 015's `RouteLoadingSpinner` on `pc-ground` (it already is the 015 spinner; only the ground and the `pc-ui` scope are added).

---

## R22. Avatar tint rule

**Decision**: `patientAvatarTint(patientId)` returns `1 | 2 | 3 | 4 | 5 | 6 | 7`: the sum of the id's character codes modulo 7, plus 1 (the same kind of fixed rule as `pickAvatarColorVariant`, which no screen uses any more). Tint 8 (neutral) is left out so an avatar never looks "colourless". The avatar block maps the index to `bg-pc-tint-N-bg text-pc-tint-N-fg` classes (a fixed map, no inline style). Every pair meets ≥ 6.4:1 (015 data-model §2).

**Rationale**: FR-007 (same patient, same colour; no meaning); the id is stable, the name may change.

**Alternatives**: hashing the name (colour changes on rename); always one colour (the mockup varies them).
