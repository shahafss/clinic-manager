# UI Contract: Patients Redesign (017)

What the implementation must do, screen by screen, in terms a reviewer can check against the running app and the code. Values and files: data-model.md. Reasons: research.md.

## 1. Patients list (`/patients`)

| Element | Contract |
|---|---|
| Frame | `pc-ui`, `pc-ground`, inner max 1120px; `<main>` |
| Heading row | `h1` "מטופלים"; under it `patient-list-count` = `patients.list.count` with `data.total` (the current search's total; while loading: not shown); search (`patient-search`) and "מטופל חדש" (`new-patient`, `ButtonLink` primary with `plus`) on the row's end; phones: button stays on the heading row, search moves below |
| Search | today's behaviour exactly: `defaultValue` from `q`, every change `router.replace` with `q` set or removed and `page` removed |
| Loading | `PatientListSkeleton` (three rows) inside the `Panel`; the region has `aria-busy="true"` and a visually hidden "טוען מטופלים…" |
| Error | `InlineMessage` error with `patients.list.loadingError` inside the `Panel` |
| Empty clinic (`total === 0` and no `q`) | `PatientListEmpty` (`patient-list-empty`): `people` icon, "עדיין אין מטופלים", the line, "מטופל חדש" button |
| No match | "לא נמצאו מטופלים" (today's text) centred in the `Panel` whenever the page has no items and it is not the empty-clinic case (a search with no match, or a `page` past the last one — as today, where any empty page shows it) |
| Rows | `<ul>` of `<li><Link data-cy="patient-row" href="/patients/:id">`; avatar (md, `patientAvatarTint(id)`), name (500, truncated with `title`), phone `<bdi dir="ltr">`, email `<bdi dir="ltr">` or "—", arrow (`left` in he / `right` in en, `aria-hidden`); phones: avatar, name over phone, arrow; email hidden |
| Paging | only when pages > 1: Previous / "page / pages" / Next (`secondary` buttons, disabled at the ends), `router.replace` with `page` (today) |

## 2. New patient (`/patients/new`)

| Element | Contract |
|---|---|
| Frame | inner max 640px; `Breadcrumb` (מטופלים › מטופל חדש); `h1` "מטופל חדש" |
| Form | `Panel`; rows: full name + phone; email + date of birth; reason; notes (phones one per row); ids `fullName`, `phone`, `email`, `dateOfBirth`, `mainComplaint`, `notes`; optional fields with the "(לא חובה)" hint; `max` on the date = today (as today); `noValidate`; zod resolver `createPatientSchema` (as today) |
| Errors | field errors at the field (015 `ErrorTooltip`, `aria-invalid`, `aria-describedby`); general error `InlineMessage` at the top of the card (`patients.form.errors.generic`, today's text) |
| Footer | Cancel (`patient-form-cancel`, secondary `ButtonLink` to `/patients`, nothing saved) and Save (`patient-form-submit`, primary, `loading` while submitting, label "שמירת מטופל"); phones: sticky at the bottom, above the on-screen keyboard (`--pc-keyboard-inset`), two equal buttons |
| Success | `addToast(patients.new.saved, 'success')`, then `router.push('/patients')` |

## 3. Patient page (`/patients/[id]`)

### 3.1 Frame and states

- Loading: breadcrumb with a skeleton name, header skeleton, three section skeletons.
- Not found (error or no patient): breadcrumb (מטופלים only) and a `Panel` with "מטופל לא נמצא." (today's text).
- Loaded: wrapper `data-cy="patient-profile"` containing the header and the grid.

### 3.2 Header

| Element | Desktop / tablet (≥ 641px) | Phone (≤ 640px) |
|---|---|---|
| Avatar | lg 64px, `patientAvatarTint(id)` | 52px |
| Name | the page's only `h1`, 28px | 22px |
| Line | `patient-age` "גיל {age}" (only with a date of birth) · "בטיפול מאז {month year}" | same |
| Quick actions | "סיכום" (`patient-quick-note`, secondary, `note`), "תור" (`patient-quick-appointment`, primary, `cal`) | same, sharing the row's width |
| Edit | button (`edit-patient`, secondary, `pencil`) | item in "more" (`edit-patient`) |
| More | `ActionMenu` (`patient-more`, label "עוד פעולות") with Delete (`delete-patient`, danger) | `ActionMenu` bordered with Edit and Delete |

Edit and the quick actions stay visible while the details are in edit mode; Edit is disabled then (the form is already open). Delete opens `ConfirmDialog` (`confirm-delete-patient` on Confirm).

### 3.3 Side menu and tabs

- `nav` (`patient-section-nav`, `aria-label` "חלקי התיק") with six links (`patient-section-link`, `data-section=<id>`), in order Summary, Appointments (count), Clinical notes (count), Herbal prescriptions (soon), Documents (count), Receipts (soon).
- Current link: `aria-current="location"`, weight 600, `pc-teal-soft` ground, `pc-teal-ink` text. Soon links: `pc-quiet` text + `Badge soon sm`.
- Click / Enter: jump to the section (`scrollIntoView`, smooth unless reduced motion), focus its `h2` without a second scroll; the address does not change.
- Desktop: sticky column 200px. Phones: sticky row under the header, scrolls sideways, the current chip kept in view.

### 3.4 Sections

| Section | Contract |
|---|---|
| Details (`patient-section-summary`) | title "פרטים"; view `<dl>`: phone, email, date of birth (date · age, page language), reason, next appointment (`patient-next-appointment`), notes; "—" for empty; edit mode replaces the `<dl>` with `PatientDetailsEditForm` (Save `save-patient-edit`, Cancel; general error) — saving `PATCH /patients/:id` with `patientUpdatePayload` (today's payload), closing on success |
| Points / Diagnosis / Series | `PatientSection` with title and `Badge soon` (`coming-soon-badge`), body `ComingSoon layout="section"`; no fields, buttons, figures, dates, or patient data |
| Appointments (`patient-section-appointments`, `patient-appointment-history`) | title "טיפולים" + count badge + status `SelectField` (end of title row); from / to date fields and Clear below; rows newest first; empty messages as today; row toggle expands notes + SOAP block; add / edit SOAP via `SoapNoteForm` (hooks kept) |
| Clinical notes (`patient-section-notes`, `unlinked-notes-section`) | title "סיכומי טיפול" + count (all notes) + "סיכום חדש" (`add-unlinked-soap-note`); form at the top when open; every note newest first (`soap-note-item`), linked ones with the appointment's date and `TreatmentBadge`; Edit (`edit-soap-note`) |
| Herbal prescriptions (`patient-section-herbs`) | "coming soon" as above |
| Documents (`patient-section-documents`) | title "מסמכים" + count; hidden input `attachment-input` (accept = allowed types); drop area (≥ 641px) / upload button (≤ 640px), each with `attachment-select-btn`; uploading / upload error; rows (`attachment-item`) with View (`attachment-view`, images and PDFs), Download (`attachment-download`), Delete (`attachment-delete`) — icon buttons with `aria-label`s on desktop, `ActionMenu` (`attachment-more`, label "פעולות עבור {fileName}") on phones; loading / error / empty |
| Receipts (`patient-section-receipts`) | "coming soon" as above |

### 3.5 Dialogs

| Dialog | Contract |
|---|---|
| New appointment | 016 `AppointmentModal` `mode="create"`, `initialPatientId`, `initialStartsAt` = now; submit → `createAppointment.mutateAsync(values)` then close; refusals shown inside as in the calendar; full-screen on phones |
| Delete patient | `ConfirmDialog`: "מחיקת מטופל", today's question, "אישור" (`confirm-delete-patient`) / "ביטול"; Cancel focused first; success → `/patients`; failure → error inside, dialog stays |
| Delete document | `ConfirmDialog`: "מחיקת מסמך", "למחוק את {fileName}? …", "מחיקה" (`confirm-delete-attachment`) / "ביטול"; success → closes, list refetches (row and count gone), and the focus moves to the documents section's `h2` (the opener no longer exists); failure → error inside, row stays |
| Viewer | research R13; `attachment-viewer-modal`, `attachment-viewer-close`, `attachment-viewer-image`, `attachment-viewer-iframe` |

## 4. Keyboard and focus

- Tab order on the patient page: breadcrumb link → quick note → quick appointment → Edit → more → side menu links → section contents in page order.
- `ActionMenu`: Enter / Space / ArrowDown open and focus the first item; arrows move (wrap), Home / End; Enter / Space activate; Escape / Tab close; focus returns to the trigger before an item's action runs.
- Dialogs: focus trapped (native `<dialog>`), Escape closes, focus returns to the opener. While a delete is pending, Confirm shows `loading`, Cancel is disabled and Escape does nothing, so a failure always shows in the open dialog. After a document delete succeeds, the focus moves to the documents section's title (the opener is gone).
- Visible focus ring everywhere (`.pc-ui`); inputs use their inset edge.

## 5. Test hooks

### 5.1 Before → after (every hook that exists today)

| Hook | Before (role) | After (element, same role) |
|---|---|---|
| `new-patient` | list header link | list heading row "מטופל חדש" `ButtonLink` (the empty state's button has no hook) |
| `patient-search` | search input | search input |
| `patient-row` | row link | row link (one element; table look ≥ 641px, phone row ≤ 640px) |
| `patient-form-submit` | new-patient Save | new-patient Save (also kept in `AppointmentNewPatientForm`, 016) |
| `patient-profile` | profile card (name + details) | record wrapper (header + sections) |
| `edit-patient` | Edit button | Edit button (≥ 641px) / "more" item (≤ 640px) |
| `delete-patient` | Delete button | "more" item (all widths) |
| `confirm-delete-patient` | banner Confirm | dialog Confirm |
| `save-patient-edit` | edit Save | edit Save |
| `attachment-input` | hidden file input | hidden file input |
| `attachment-select-btn` | drop zone "browse" | drop area "בחרו קובץ" (≥ 641px) / "העלאת קובץ" (≤ 640px) |
| `attachment-item` | file row | file row |
| `attachment-view` | View | icon button (≥ 641px) / menu item (≤ 640px) |
| `attachment-download` | Download | icon button / menu item |
| `attachment-viewer-modal`, `-close`, `-image`, `-iframe` | viewer parts | viewer parts |
| `documents-accordion-toggle` | collapse toggle | **removed** (role gone, FR-024; no check uses it) |
| `patient-appointment-history` (testid) | history card | appointments section |
| `appointment-history-row`, `appointment-history-row-toggle` | row, its toggle | row, its toggle |
| `add-soap-note`, `edit-linked-soap-note` | row SOAP add / edit | same |
| `unlinked-notes-section` | standalone notes card | notes section (every note) |
| `add-unlinked-soap-note` | "new note" | "סיכום חדש" |
| `soap-note-item`, `edit-soap-note` | note, its Edit | same |
| `soap-note-form`, `soap-subjective`, `soap-objective`, `soap-assessment`, `soap-plan`, `soap-error-*`, `soap-save` | note form parts | same |

### 5.2 New

`patient-list-count`, `patient-list-empty`, `patient-form-cancel`, `patient-more`, `patient-quick-note`, `patient-quick-appointment`, `patient-age`, `patient-next-appointment`, `patient-section-nav`, `patient-section-link` (+ `data-section`), `attachment-delete`, `attachment-more`, `confirm-delete-attachment`, `coming-soon-badge` (existing testid, now also on the five section badges).

### 5.3 Ids used as hooks by Cypress

`#fullName`, `#phone`, `#email`, `#mainComplaint` on the new-patient form (`patients-crud.cy.ts`); `#profile-mainComplaint` on the edit form (`patients-crud.cy.ts`), with its siblings `#profile-fullName`, `#profile-phone`, `#profile-email`, `#profile-dateOfBirth`, `#profile-notes`. They stay. (The calendar dialog's new-patient form has its own `#fullName`, `#phone`, `#email`; the two forms never share a page.)

## 6. Language and direction

`dir` from the locale (as today). Icons that point (breadcrumb separator, row arrow) flip by `rtl:`/`ltr:`. Phone numbers, emails, file names, sizes in `<bdi>` (`dir="ltr"` for phone and email). Dates, times and the age through `Intl` in the page's language.

## 7. Behaviour that must not change (FR-002)

Same requests, payloads and query keys as `HEAD` for: list (`GET /patients?q&page&pageSize=20`), create (`POST /patients`, sanitised date of birth), update (`PATCH /patients/:id` with today's payload), patient delete (`DELETE /patients/:id`), attachments list / presign / PUT / confirm, view-url and download-url (download via `window.location.href`), appointments (`GET /appointments?from=epoch&to=now+365d&patientId`), SOAP list / create / update (`appointmentId` only when created from a row), appointment create (same body as the calendar's). Invalidations unchanged.

## 8. Handlers to diff against `HEAD` (reviewer checklist)

`PatientSearch.handleChange`, `PatientTable.goToPage`, `PatientForm.onSubmit` (+ toast), `PatientProfile.enterEdit` / `handleSave` / `handleDelete` (now in the details and header components), `DocumentsCard.handleFileChange` / `handleDrop` / `handleDownload` / `triggerDownload`, `uploadAttachment`, `AttachmentViewerModal` fetch effect, `PatientAppointmentHistory` filter, `AppointmentRow` add / edit, `SoapNoteForm.onValid`, `StandaloneNotesCard` new note.
