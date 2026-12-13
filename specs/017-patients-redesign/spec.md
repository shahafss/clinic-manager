# Feature Specification: Patients Redesign — Plum & Crimson Patients List, New Patient and Patient Page

**Feature Branch**: `017-patients-redesign`

**Created**: 2026-12-09

**Status**: Approved (owner, 2026-12-10). Ready for planning.

**Input**: User description: "Patients redesign (017): move the patients list (/patients), the new-patient page (/patients/new) and the patient page (/patients/[id]) with its documents, appointment history and clinical notes from the deprecated Heartwood look to Plum & Crimson, following the approved app mockup and the owner decisions recorded in specs/015-app-redesign/spec.md. The patient page becomes one long page with a side menu that jumps to its sections; it adds the patient's age, next appointment and quick actions for a new note and a new appointment; points in the last treatment, tongue and pulse findings, herbal prescriptions, treatment series and receipts appear as 'coming soon' sections with no fields and no invented data. All of today's content and actions stay. Phones: list rows with name and phone; the side menu becomes a scrolling row of tabs; Edit and Delete move into a 'more' button, as do each document's actions. No backend, database or stored-data change. Hebrew RTL first with English mirror, phone to wide desktop, keyboard, WCAG AA. Existing test hooks kept. Depends on 015 and 016."

## Depends on

- **015-app-redesign (foundation)**, merged to `dev`: the Plum & Crimson app tokens (meaning colours, the five appointment-status colours, the treatment tints and the tint rule), the 78px header, toasts, and the shared building blocks (button, button link, text link, text field, text area, select field, checkbox, card, inline message, error tooltip, spinner, icon, status dot, tint swatch, "coming soon" placeholder). 015's spec records the owner decisions for this feature ("Decisions recorded for the follow-up features → Patients feature"); they are carried in below and are not asked again.
- **016-calendar-redesign**, merged to `dev` (commit `1ea0eba`): the dialog frame (focus trap, focus return, Escape, scroll lock), the full-screen phone sheet, the segmented control, and the new-appointment dialog in the new look, which this feature opens from the patient page.

## How this feature fits the redesign

The owner split the app redesign into a foundation (015) followed by one feature per area (015 spec, "How the redesign is delivered"). The calendar (016) was the first area. This is the second: the patients pages. The dashboard with treatment types follows, then the AI assistant once 013 is merged. Until then those keep their look.

## Reference Material

- **Approved app mockup (owner, 2026-12-06)**: `apps/web/.impeccable/mocks/round5/app-mockups.html`, screens "מטופלים" (patients list, with its empty and loading states), "מטופל חדש" (new patient), "תיק מטופל" (patient page) and the patients group under "טלפון" (list, new patient, patient page on a phone). On the patient page the switch at the top defaults to "בקרוב": that side is what gets built; the "full proposal" side is not built. The dark bar, dashed note strips and captions are mockup tooling. Mockup content (names, numbers, dates, counts, notes) is fictional and is never shipped.
- **Owner decisions for this feature** (015 spec, Clarifications 2026-12-06 and "Decisions recorded for the follow-up features"):
  - The patient page follows the approved mockup: one long page whose side menu jumps to its sections.
  - Added: the side menu; the patient's age (from the stored date of birth) and next appointment (from stored appointments); quick action buttons for a new note and a new appointment.
  - "Coming soon" sections in the new design, with no fields and no invented data: points used in the last treatment, tongue and pulse findings, herbal prescriptions, treatment series, receipts. They reuse 015's "coming soon" placeholder.
  - All of today's content and actions stay: details, edit, delete with confirmation, documents, appointment history with filters, clinical notes.
  - Phones (approved as drawn): the patients list shows rows with name and phone; the side menu becomes a scrolling row of tabs; Edit and Delete move into a "more" button, and so do each document's actions.
  - Standing rules: everything the mockup shows is built; what does not exist yet gets the "coming soon" placeholder; no backend, database or stored-data change unless the owner decides otherwise.
- **Wherever this specification and the mockup disagree, this specification wins.**

## What exists today (and stays)

All in the Heartwood look.

- **Patients list (`/patients`)**: heading "מטופלים", a "מטופל חדש" button, a search field (name or phone) that keeps its term in the address, a list of 20 patients per page (name, phone, email; each row opens the patient), Previous / Next paging with "page / pages", and the messages "loading", "could not load" and "no patients found" (the same message for an empty clinic and for a search with no match).
- **New patient (`/patients/new`)**: a "back to patients" link and the patient form: full name, phone, email, main complaint, notes, date of birth (not in the future); field errors under each field, a general error if saving fails, one "save patient" button. After saving, the list opens. There is no page heading and no Cancel.
- **Patient page (`/patients/[id]`)**, four cards stacked in one narrow column:
  - Breadcrumb (Patients › name).
  - Details card: initials, name as the page heading, "patient since" with the full date; Edit and Delete; phone, email, date of birth with age (the date is written in English even on the Hebrew page), main complaint, notes. Edit turns the card into a form (the same six fields) with Save and Cancel and a general error. Delete shows a confirmation banner (Confirm / Cancel); after deleting, the list opens. Loading and "patient not found" messages.
  - Documents card (collapsible): a drop area with a "browse" button and the accepted types and size limit; uploading and upload-failed messages; the list of files (icon by type, name, size) with View (images and PDFs) and Download; loading, error and empty messages. View opens a viewer dialog that shows the image or PDF without the file's address ever entering the browser history; it closes with its × button, Escape or a click outside.
  - Appointment history card: a count; filters by status, from date and to date, with Clear; the patient's appointments newest first (date, time range, status badge), each expandable to show the appointment's notes and its clinical (SOAP) note, which can be added or edited there; "no appointments" and "no appointments match this filter" messages.
  - Clinical notes card: a count and a "new note" button; the notes not tied to an appointment, newest first, each showing its date and the assessment line, expandable to the four SOAP sections with created / updated dates, and editable; the note form (Subjective, Objective, Assessment, Plan; field errors; Save and Cancel).
- **Where these pieces are also used**: the new-appointment dialog (016) has its own short new-patient form, already in the new look; the header's patient search (015) opens the patient page.
- **Not present today**: deleting a document; deleting a clinical note; any herbal, points, tongue and pulse, series or receipts data.

## Screens and Components Moved to Plum & Crimson by 017

Required by the constitution (v1.4.0, Principle VII). After 017 every item below is fully Plum & Crimson; none mixes the two systems.

**A. Patients list (`/patients`)**: page heading with the patients count, search field, "new patient" button, the patients table (desktop and tablet) and patient rows (phone), paging, the loading state, the "no patients yet" empty state and the "no match" state, the load-error state, and the route's loading spinner.

**B. New patient (`/patients/new`)**: breadcrumb, page heading, the patient form (fields, field errors, general error, Cancel and Save), the phone layout with Save and Cancel kept in view, and the saved toast.

**C. Patient page (`/patients/[id]`)**:

- Breadcrumb; page header (initials, name, age and "patient since", quick actions, Edit, the "more" menu with Delete); the side menu (desktop and tablet) and the scrolling tabs (phone).
- Details section in view mode and edit mode; delete confirmation; loading and "not found" states.
- Sections in "coming soon" form: points in the last treatment, diagnosis (tongue and pulse), treatment series, herbal prescriptions, receipts.
- Appointments section: count, filters (status, from, to, clear), appointment rows with date and time, treatment and status badge, the expanded row with appointment notes and the clinical note (view, add, edit).
- Clinical notes section: count, "new note", the note list, the single note (collapsed and expanded), the note form.
- Documents section: drop area (desktop and tablet), upload button (phone), uploading and error messages, file list with its actions (and the phone "more" menu per file), empty, loading and error states, the document viewer dialog.

**D. Shared pieces of the patients area**: everything in `apps/web/src/features/patients/components/_shared/` (status badge, count badge, ghost button, kicker label, link button, section icon, section title). Each is replaced by a building block in the app's UI library or restyled, and deleted when its last user moves.

**E. Building blocks first needed here** (015 decided each block is built with the first screen that uses it, following the mockup): table, patient avatar with initials, badge (count, status, treatment tint, "coming soon"), breadcrumb, "more" actions menu, side menu and phone tabs, file drop area, loading skeleton rows, date field. Planning decides which already exist in a usable form and which are new.

**Not moved by 017**: the dashboard and the treatment-types page and dialog (their own feature); the AI assistant (after 013).

## Clarifications

### Session 2026-12-09 (decisions carried in from 015, not re-asked)

- One long patient page with a side menu; age, next appointment and the two quick actions added; five "coming soon" sections; all of today's content and actions stay; phone list rows, phone tabs, "more" button for Edit, Delete and each document's actions; no backend change — all as recorded in 015 (see Reference Material).
- Q: The mockup draws a Delete action on each document, but neither the app nor the server can delete a document today. Leave it out, or add it in this feature with the server change it needs? → A: Add it in this feature (FR-044 to FR-046). This is the one exception to "no backend change" in 017.
- Q: The mockup uses different words from today's for several things on the patients pages (for example "טיפולים" instead of "היסטוריית פגישות", "סיכומי טיפול" instead of "רשומות קליניות", "סיבת הפנייה" instead of "תלונה עיקרית"). Keep today's words, as the calendar did, or take the mockup's? → A: The mockup's words; English updated to match; the owner approves all texts on the finished pages (FR-006).
- Q: The clinical notes section lists only notes without an appointment today; the mockup draws it with each note's treatment. Which notes does it list? → A: Every note of the patient, newest first; a note tied to an appointment shows that appointment's treatment and date and can still be opened from its appointment row (FR-022).

### Session 2026-12-09 (clarify)

- Q: When a document is deleted, is the stored file removed for good or kept out of sight on the server so it can be recovered? → A: Kept out of sight and recoverable on request, like a deleted patient; the deletion is logged (FR-046).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - The patient page as one long, navigable page (Priority: P1)

A practitioner opens a patient between treatments and sees, on one page in the new look, who the patient is (name, age, patient since), how to reach them, why they came, and when they are next booked. A side menu jumps to the patient's appointments, notes, documents and the sections that are coming later. Two buttons at the top start the two things done most: writing a note and booking the next appointment.

**Why this priority**: The patient page is the practitioner's main working screen after the calendar, and the homepage advertises exactly this page.

**Independent Test**: Open a patient who has a date of birth, past and future appointments, notes and documents, in Hebrew and English; compare with the approved mockup; use every entry of the side menu and both quick actions; check that no Heartwood colour, typeface or shape remains.

**Acceptance Scenarios**:

1. **Given** a patient with a stored date of birth, **When** the page opens, **Then** the header shows the initials, the name as the page's one main heading, the age in whole years and the "patient since" date, in the look of the approved mockup.
2. **Given** a patient without a date of birth, **When** the page opens, **Then** no age is shown and nothing else is invented in its place.
3. **Given** a patient with an appointment that starts now or later and is not cancelled, **When** the details are shown, **Then** "next appointment" shows the earliest such appointment's date, start time and treatment (with its tint); **Given** no such appointment, **Then** "next appointment" shows the same empty mark as other empty details.
4. **Given** the side menu on a tablet or computer, **When** the practitioner chooses an entry, **Then** the page moves to that section and the entry is marked as current; **When** the practitioner scrolls, **Then** the current entry follows the section in view.
5. **Given** the "new note" quick action, **When** it is used, **Then** the note form opens in the clinical notes section and the page moves there with the focus in the form's first field.
6. **Given** the "new appointment" quick action, **When** it is used, **Then** the new-appointment dialog of the calendar opens with this patient already chosen; saving books the appointment exactly as from the calendar, and the page's appointments and next appointment update.
7. **Given** the side menu, **When** it lists sections that hold data, **Then** each shows its count (appointments, notes, documents); the sections that do not exist yet are marked "coming soon".

---

### User Story 2 - Every patient action of today keeps working in the new look (Priority: P1)

The practitioner edits and deletes a patient, uploads, views and downloads documents, filters the appointment history, opens an appointment's notes, and adds and edits clinical notes, exactly as before.

**Why this priority**: These pages hold medical records. A restyle that loses or breaks any of it is not acceptable.

**Independent Test**: Walk every flow in "What exists today" on the redesigned pages: edit and save, edit and cancel, a failed save, delete and confirm, delete and cancel, upload by drop and by button, an upload that fails, view an image and a PDF, download, filter by status and dates and clear, expand an appointment, add and edit its note, add, expand and edit a standalone note, submit a note with missing sections.

**Acceptance Scenarios**:

1. **Given** the Edit action, **When** it is used, **Then** the details section becomes a form with the same six fields filled in, Save and Cancel; saving updates the patient as today; a failed save keeps the form and shows the error.
2. **Given** the Delete action (inside the "more" menu), **When** it is used, **Then** a confirmation asks before anything is deleted; confirming deletes the patient as today and opens the list; cancelling changes nothing.
3. **Given** the documents section, **When** a file is dropped on the drop area or chosen with the button, **Then** it uploads as today, with the uploading and failure messages in the new look, and appears in the list.
4. **Given** a document that is an image or PDF, **When** View is chosen, **Then** the viewer dialog opens in the new look and shows it with the same privacy behaviour as today (the file's address never enters the browser history; the bytes are released on close); **When** Download is chosen, **Then** the file downloads as today.
5. **Given** a document, **When** Delete is chosen and confirmed, **Then** the document disappears from the list and the counts and can no longer be viewed or downloaded; **When** the confirmation is cancelled, **Then** nothing changes; **Given** a document of another clinic, **Then** the server refuses to delete it.
6. **Given** the appointments section, **When** the practitioner filters by status, from date or to date, or clears the filters, **Then** the list and its messages behave as today.
7. **Given** an appointment row, **When** it is expanded, **Then** it shows the appointment's notes and its clinical note, which can be added or edited there as today.
8. **Given** the clinical notes section, **When** a note is added, expanded or edited, **Then** it behaves as today, including field errors for missing sections.

---

### User Story 3 - Patients list and new patient in the new look (Priority: P1)

The practitioner finds a patient by name or phone in a clean table, sees how many patients they have, and adds a new patient on a clear form page.

**Why this priority**: The list is the way into every patient record; adding a patient is the first thing a new practitioner does.

**Independent Test**: Open the list in an empty clinic, a clinic with more than 20 patients, and while searching (with and without matches); add a patient with valid and invalid input; cancel the form.

**Acceptance Scenarios**:

1. **Given** the list, **When** it loads, **Then** it shows the heading with the number of patients, the search field, the "new patient" button and a table of patients (initials, name, phone, email, an arrow), each row opening the patient, in the look of the approved mockup.
2. **Given** a clinic with no patients, **When** the list opens, **Then** the designed empty state invites adding the first patient, with the "new patient" button; **Given** a search with no match, **Then** today's "no patients found" message is shown instead.
3. **Given** more patients than fit one page, **When** the list is shown, **Then** paging works as today, restyled.
4. **Given** the list is loading, **When** it is shown, **Then** placeholder rows in the new look keep the layout steady.
5. **Given** the new-patient page, **When** it opens, **Then** it shows the breadcrumb, the heading and the form in the mockup's layout, with optional fields marked as optional, Cancel and Save.
6. **Given** invalid input, **When** the form is submitted, **Then** each field error is shown at its field in the new look and the general error appears if saving fails; **Given** valid input, **Then** the patient is created as today, a "patient saved" toast appears, and the list opens; **Given** Cancel, **Then** the list opens and nothing is saved.

---

### User Story 4 - "Coming soon" sections (Priority: P2)

On the patient page the practitioner sees the sections the product promises: points used in the last treatment, diagnosis (tongue and pulse), treatment series, herbal prescriptions and receipts. Each says plainly that it is coming, without fields or sample content.

**Why this priority**: The owner's standing rule: everything shown is built, and what does not exist yet gets an honest placeholder. It does not change any work the practitioner can do today.

**Independent Test**: Open any patient in both languages and inspect the five sections and their side-menu entries.

**Acceptance Scenarios**:

1. **Given** any patient, **When** the page is shown, **Then** the five sections appear in the mockup's places, each with its title, a "coming soon" badge and one line saying what will appear there, using 015's "coming soon" placeholder.
2. **Given** these sections, **When** they are inspected, **Then** they contain no fields, no buttons that act, no figures, no dates and no sample content, and they show nothing about the patient.
3. **Given** the side menu, **When** it lists herbal prescriptions and receipts, **Then** each is marked "coming soon".

---

### User Story 5 - Patients pages on a phone (Priority: P2)

On a phone the practitioner scans patients as simple rows, adds a patient with Save always in reach, and uses the patient page with tabs along the top and the less common actions in a "more" button.

**Why this priority**: Practitioners check records between treatments on their phones; the owner approved the phone design as drawn.

**Independent Test**: At 360 and 390px wide, in both languages, search the list, add a patient with the on-screen keyboard open, open a patient, use each tab, edit and delete from "more", and use a document's "more" menu.

**Acceptance Scenarios**:

1. **Given** a phone, **When** the list opens, **Then** each patient is a row with initials, name and phone and an arrow; the email is not shown in the list (it stays on the patient page).
2. **Given** the new-patient page on a phone, **When** the form is filled with the on-screen keyboard open, **Then** the fields are one per row and Cancel and Save stay in view at the bottom.
3. **Given** the patient page on a phone, **When** it opens, **Then** the header shows initials, name, age and "patient since", the two quick actions and a "more" button holding Edit and Delete; below it the sections are a row of tabs that scrolls sideways and jumps to each section.
4. **Given** the documents section on a phone, **When** it is shown, **Then** an "upload file" button replaces the drop area and each file has a "more" button holding its actions.
5. **Given** a phone, **When** any action of User Story 2 is used, **Then** it works as on a computer, with touch targets of at least 44px.

---

### User Story 6 - Hebrew and English, every width, keyboard and contrast (Priority: P1)

Everything above works right to left in Hebrew and mirrored in English, from 360px to wide desktops, by keyboard, with readable contrast.

**Why this priority**: Right-to-left is first-class for the product, and a pastel palette fails contrast easily.

**Independent Test**: Walk the three pages, the viewer, the confirmation and the menus in both languages at 360, 768, 1024, 1440 and 1920px, once with the keyboard only, and run a contrast audit.

**Acceptance Scenarios**:

1. **Given** Hebrew, **When** any of the three pages is shown, **Then** layout, the side menu's side, arrows, text and button order run right to left; **Given** English, **Then** it is the mirror. Dates, times and the age are written in the page's language.
2. **Given** any width from 360px up, **When** the pages are used, **Then** there is no sideways page scrolling and every action is reachable.
3. **Given** the keyboard only, **When** the pages are used, **Then** every control (search, rows, paging, side menu, tabs, quick actions, "more" menus and their items, filters, rows, notes, documents, the drop area's button, the viewer, the confirmation) is reachable in a logical order with a visible focus ring; menus and dialogs take and return focus and close with Escape.
4. **Given** any text or control, **When** its contrast is measured, **Then** it meets WCAG 2.1 AA, including text on treatment tints, status badges and avatar grounds.

---

### Edge Cases

- A very long patient name, file name or email: cut with an ellipsis where space is short, full text available on hover and to screen readers; never overflowing a row or the header.
- A patient with no phone formatting surprises: phone numbers and emails inside Hebrew text read left to right in the correct order.
- A patient born on 29 February; a date of birth in the future is not possible (the form refuses it as today); a patient under one year old shows age 0.
- A patient whose next appointment is later today, or whose only future appointments are cancelled (then there is no next appointment).
- An appointment whose treatment type has no colour or an invalid one: the neutral tint (015 rule).
- A patient with hundreds of appointments or notes: the sections stay usable; the side menu still reaches them.
- A patient with nothing at all (no appointments, notes or documents): each section shows its empty message; counts show 0.
- The patient is deleted in another tab, or the address holds an unknown id: the "not found" state in the new look.
- Upload of a file type or size that is refused; two uploads one after the other; a viewer that fails to load the file.
- Search typed quickly, and the address opened with a search term and page number.
- The new-appointment dialog opened from the patient page on a phone: full-screen, as in the calendar.
- English labels longer than Hebrew in the side menu, the tabs and the header buttons: nothing overlaps or is cut between 768 and 1280px.
- Reduced-motion preference: jumping to a section and opening menus and dialogs do not animate beyond an instant change.
- The Rubik typeface fails to load: the pages stay readable.
- A toast or the header's menus open over the patient page: readable and above it.

## Requirements _(mandatory)_

### Functional Requirements

**Scope and limits**

- **FR-001**: Every screen and piece listed in groups A to E MUST be in the Plum & Crimson look in both languages, matching the approved mockup.
- **FR-002**: This feature MUST be a visual and interface redesign plus the additions the owner decided. Every action, flow, rule and message available on the patients pages today (see "What exists today") MUST remain available and behave the same. No backend, database or stored-data change is made, apart from deleting a document (FR-044 to FR-046).
- **FR-003**: The only additions are: the patient page's side menu and phone tabs (FR-016, FR-030); the age (FR-013); the next appointment (FR-014); the "new note" and "new appointment" quick actions (FR-015); the five "coming soon" sections (FR-026 to FR-028); the patients count, the "no patients yet" empty state and Cancel on the new-patient form (FR-007, FR-008, FR-010); the "patient saved" toast (FR-011); the "more" menus (FR-017, FR-031, FR-032); listing every clinical note in the notes section (FR-022); the mockup's wording (FR-006); and deleting a document (FR-044 to FR-046), which the owner decided on 2026-12-09 and which is the one server change of this feature.
- **FR-004**: Anything the design shows that the product cannot back with stored data MUST appear as 015's "coming soon" placeholder with no fields and no invented data, or not at all. Mockup demo content MUST never be shipped. The "full proposal" side of the mockup is not built.
- **FR-005**: No screen or component may mix the two design systems. When a page moves, all of it moves, including its menus, messages, empty, loading and error states. The dashboard and the treatment-types page keep their look.

**Wording**

- **FR-006**: The patients pages MUST use the approved mockup's words where they differ from today's (owner, 2026-12-09), for example "טיפולים" for the appointment history, "סיכומי טיפול" for the clinical notes, "מסמכים" for the documents, "סיבת הפנייה" for the main complaint, "(לא חובה)" for optional fields, "שמירת מטופל" for the save button and "מטופל חדש" as the new-patient heading. The English texts are updated to match in meaning. Where the mockup draws no text for a thing, today's words stay. Texts shared with other screens (for example the appointment status names) are changed only where the patients pages use them, unless the owner approves changing them everywhere. New texts (the count line, the empty-state lines approved in 015, the "coming soon" lines, "next appointment", the age, the toast, new accessible labels) MUST exist in both languages; because the product stores no gender, the age and "patient since" lines use wording that does not depend on gender. The owner approves the Hebrew and English on the finished pages. Nothing ships with wording the owner has not approved.

**Patients list**

- **FR-007**: The list MUST follow the mockup: soft grey page ground; heading with the number of patients matching the current search below it; the search field and the "new patient" button on the heading row; a white table card with the columns name (with the patient's initials in a tinted square), phone, email and an arrow; the whole row opens the patient. The initials' tint is chosen by a fixed rule from the patient's record so a patient always has the same colour; it carries no meaning.
- **FR-008**: The list MUST distinguish an empty clinic (the mockup's "no patients yet" state with its line and the "new patient" button) from a search with no match (today's "no patients found"). Loading shows placeholder rows as in the mockup; a load failure shows today's message in the new look.
- **FR-009**: Search MUST behave as today (name or phone, term kept in the address, paging reset on a new term). Paging MUST stay (20 per page, Previous, Next, page / pages), restyled.

**New patient**

- **FR-010**: The new-patient page MUST follow the mockup: breadcrumb (Patients › New patient) in place of today's back link, a page heading, the form in a white card with full name and phone on the first row, email and date of birth on the second, then the reason for coming (today's "main complaint") and notes; optional fields marked as optional; a footer with Cancel (returns to the list, nothing saved) and Save. Fields, validation, the no-future date of birth and the general error stay as today. Field errors are shown at their field with 015's blocks.
- **FR-011**: After a successful save the list opens, as today, and a success toast (015) says the patient was saved.

**Patient page — header, details, actions**

- **FR-012**: The patient page MUST follow the mockup's "בקרוב" side: breadcrumb; a header with the initials (larger, tinted as in FR-007), the name as the page's one main heading, and a line with the age and "patient since" (month and year); the quick actions and Edit on the header's end, followed by a "more" button holding Delete; below, a side menu next to a column of sections, wider than today's page.
- **FR-013**: The age MUST be computed from the stored date of birth in whole years on today's date, and shown only when a date of birth is stored. The date of birth in the details shows the date and the age, written in the page's language (today it is written in English on both pages).
- **FR-014**: "Next appointment" MUST show the earliest stored appointment of this patient that starts at or after the current time and is not cancelled: its date ("today" when it is today), start time and treatment with its tint. Without one, it shows the empty mark used by the other details.
- **FR-015**: The quick actions MUST be: "new note", which opens the standalone note form in the clinical notes section, moves the page there and puts the focus in the form; and "new appointment", which opens the calendar's new-appointment dialog (016) with this patient already chosen, otherwise behaving exactly as from the calendar. After booking, the appointments section and the next appointment update.
- **FR-016**: The side menu MUST list, in the mockup's order: Summary (the details and the three "coming soon" clinical sections), Appointments (count), Clinical notes (count), Herbal prescriptions ("coming soon"), Documents (count), Receipts ("coming soon"). Choosing an entry moves the page to its section without hiding the section's title under the header; the entry of the section in view is marked as current, by more than colour alone. The side menu stays in view while the page scrolls on tablets and computers.
- **FR-017**: Edit MUST turn the details section into today's edit form (same six fields, Save, Cancel, general error) in the new look. Delete MUST ask for confirmation in a dialog (015 / 016 dialog frame) with today's wording, confirm and cancel; confirming deletes as today and opens the list; if deleting fails, the dialog stays open and says so (today the failure is silent; a dialog that stays open without a word would look stuck — added in planning 2026-12-10, for the owner to confirm at the Phase B gate).
- **FR-018**: The details section MUST show, in this order: phone, email, date of birth with age, reason for coming (main complaint), next appointment, notes, with "—" for empty values as today. Long notes stay readable (the section may scroll or grow; nothing is cut off without a way to read it).
- **FR-019**: The page's loading and "patient not found" states MUST be in the new look.

**Patient page — appointments**

- **FR-020**: The appointments section MUST keep today's content: the count, the filters (status, from date, to date, clear), newest first, the expandable rows with the appointment's notes and the clinical note (view, add, edit), and both empty messages. Each row MUST show, as the mockup draws it, the date and time, the treatment with its tint, and the status as a badge with the 015 status colour and its name.
- **FR-021**: The status, from and to filters MUST use the new select and date fields; the status filter sits in the section's title row as in the mockup, the date filters next to it or below it where space is short.

**Patient page — clinical notes**

- **FR-022**: The clinical notes section MUST keep today's content and actions: the count, "new note", the note list newest first, each note collapsed (date and one line) and expandable to the four SOAP sections with the S, O, A, P letters as in the mockup and the created / updated dates, Edit, and the note form with its field errors, Save and Cancel. The section MUST list every clinical note of the patient, newest first (owner, 2026-12-09): a note tied to an appointment shows that appointment's date and treatment with its tint; a note without one shows its own date. A note tied to an appointment can still be read, added and edited from that appointment's row as today; both places show the same note, and a change made in one is shown in the other. The section's count and the side menu's count are the number of all notes. "New note" in this section and the header's quick action create a note without an appointment, as today.
- **FR-023**: Note forms opened from an appointment row and from the notes section MUST be the same form in the new look.

**Patient page — documents**

- **FR-024**: The documents section MUST keep today's content and actions: the drop area with its button, accepted types and size limit; uploading and failure messages; the file list (type icon, name, size) with View for images and PDFs, Download, and the new Delete (FR-044); loading, error and empty messages. The section is no longer collapsible: the side menu replaces collapsing on the long page.
- **FR-025**: The document viewer MUST be in the new look (015 / 016 dialog frame) and keep today's privacy behaviour exactly: the file is fetched into memory and shown from there, its address never enters the browser history or a link, and the bytes are released when the viewer closes. It closes with its Close button, Escape and a click outside, and returns the focus to the action that opened it.

**Patient page — "coming soon" sections**

- **FR-026**: The page MUST show five "coming soon" sections, placed as in the mockup: "Points in the last treatment" and "Diagnosis" (tongue and pulse) side by side under the details on wide screens, "Treatment series" below them, "Herbal prescriptions" after the clinical notes, and "Receipts" last.
- **FR-027**: Each MUST use 015's "coming soon" placeholder: the section title, the "coming soon" badge, an icon and one line saying what will appear there, in the wording the owner approved in the mockup (adapted where it refers to the patient's gender). No fields, figures, dates, buttons that act or sample content.
- **FR-028**: These sections MUST NOT read or show any patient data.

**Phone**

- **FR-029**: Up to the phone breakpoint, the list MUST show rows with initials, name and phone and an arrow (no email), and the new-patient form MUST show one field per row with Cancel and Save kept in view at the bottom while the on-screen keyboard is open.
- **FR-030**: On phones, the patient page header MUST show initials, name, age and "patient since", the two quick actions and a "more" button; the side menu MUST become a row of tabs below the header that scrolls sideways, jumps to each section and marks the current one.
- **FR-031**: On phones, Edit and Delete MUST be in the header's "more" button.
- **FR-032**: On phones, the documents section MUST show an "upload file" button instead of the drop area, and each file MUST have a "more" button holding its actions (View where possible, Download, Delete).
- **FR-033**: Every phone touch target MUST be at least 44px where the mockup does not draw it smaller; the new-appointment dialog opens full-screen as in the calendar (016).
- **FR-034**: The header on phones stays as 015 delivered it.

**Language, direction, sizes, accessibility**

- **FR-035**: Hebrew is the default and is designed first. Every page, menu and dialog MUST read right to left in Hebrew and be the mirror in English, including the side of the side menu, arrows, and button order. Phone numbers, emails, file names and sizes inside Hebrew text MUST display in the correct order.
- **FR-036**: The pages MUST have no sideways page scrolling from 360px to wide screens, and every action MUST be reachable at every width.
- **FR-037**: Text and controls MUST meet WCAG 2.1 AA contrast (4.5:1 text, 3:1 large text and focus indicators), including text on treatment tints, status badges and avatar grounds. Resting edges of fields follow the mockup as decided in 015 (D5). Status is never shown by colour alone.
- **FR-038**: Every interactive element MUST be reachable by keyboard with a visible focus ring. The "more" menus, the confirmation and the viewer MUST take focus when opened, return it when closed, and close with Escape. The side menu and the tabs MUST be operable by keyboard. Each page keeps one main heading and a logical heading order; accessible names are kept or improved, never removed.
- **FR-039**: Motion MUST be limited to short functional transitions (menus, dialogs, jumping to a section) and disabled for visitors who ask their device to reduce motion.
- **FR-040**: The browser tab titles of the three pages MUST be in the page's language. The patient page's tab title MUST NOT contain the patient's name.

**Deleting a document (owner, 2026-12-09)**

- **FR-044**: Each document MUST offer Delete next to View and Download, as the mockup draws it (an icon button on tablets and computers, an item of the file's "more" menu on phones). Delete MUST first ask for confirmation in a dialog that names the file and says it cannot be undone from the app; confirming removes the document from the list and from the counts; cancelling changes nothing. If deleting fails, the document stays and an error message says so.
- **FR-045**: The server MUST allow deleting a document only for a signed-in user of the clinic the document belongs to, through its patient; a document of another clinic, of another patient, or one already deleted MUST be refused as not found, without revealing that it exists. Each deletion MUST be recorded in the existing audit trail (who, when, which document and patient), like viewing and downloading are today, and the audit record MUST outlive the document.
- **FR-046**: A deleted document MUST no longer appear in the app, be viewable or be downloadable, including from an address obtained before the deletion once that address expires (today's view and download addresses are short-lived). The stored file and its record MUST be kept on the server, out of sight, so they can be recovered on request, the same way a deleted patient is kept today (owner, 2026-12-09); medical records are subject to retention duties. This adds one marker of deletion to the stored document record and one new kind of audit entry; nothing else about stored data changes. Recovery itself is not a feature of the app.

**Stability and clean-up**

- **FR-041**: Every existing test hook (`data-cy` and `data-testid`) on these pages MUST be kept on the element that plays the same role, including when that element moves into a "more" menu (for example `edit-patient` and `delete-patient` on the menu items, `confirm-delete-patient` on the dialog's confirm button, `attachment-view` and `attachment-download` on the file actions, `unlinked-notes-section` on the clinical notes section, `patient-row` on the table row and the phone row). The one exception is `documents-accordion-toggle`, whose role disappears with collapsing (FR-024); no existing check uses it. New elements get new hooks; no other hook is renamed or removed.
- **FR-042**: Existing automated checks that assert the old look itself or the old layout (for example the delete banner, the back link, the collapsible documents card) will no longer hold. They MUST be listed during planning. What test work is done, and when, is agreed with the owner before any test is written or run.
- **FR-043**: Each Heartwood style rule, component and helper used only by the patients pages and the clinical notes MUST be deleted in this feature (including the `_shared` pieces once replaced, and components found unused); the list is established in planning. Heartwood items still used by the dashboard or the treatment-types page MUST stay.

### Key Entities

- **Patient** (existing, unchanged): full name, phone, email, date of birth, main complaint, notes, created date.
- **Appointment** (existing, unchanged): patient, treatment type, start, end, status, notes.
- **Clinical (SOAP) note** (existing, unchanged): patient, optional appointment, Subjective, Objective, Assessment, Plan, created and updated dates.
- **Document / attachment** (existing): patient, file name, type, size; gains a deletion marker (when it was deleted), so a deleted document is hidden but kept (FR-046).
- **Audit entry** (existing): gains one kind, "document deleted", beside "document viewed" and "document downloaded".
- **Age** and **next appointment**: derived for display from the stored date of birth and appointments; never stored.
- **Patient page section**: Summary, Appointments, Clinical notes, Herbal prescriptions, Documents, Receipts (plus the three "coming soon" clinical sections inside Summary). A display structure, not stored.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: On the three pages, the viewer, the confirmation and the menus, in both languages, a visual review finds zero elements in the Heartwood look (its colours, typefaces, shapes), and the owner confirms each matches the approved mockup's "בקרוב" side.
- **SC-002**: 100% of the flows listed in "What exists today" complete with the same result, with zero backend, database or stored-data changes apart from document deletion. On a computer they take no more steps than before, except Delete, which is one step further away inside "more" as the mockup draws it.
- **SC-003**: From the patient page, the practitioner reaches any section in one action (side menu or tab), starts a new note in one action, and opens a new appointment with the patient already chosen in one action.
- **SC-004**: For a test set of patients (with and without a date of birth, with future, past-only, cancelled-only and no appointments), the age and the next appointment are correct in 100% of cases, and no value is shown where no stored data backs it.
- **SC-005**: The five "coming soon" sections contain zero fields, figures, dates, acting buttons or sample content, and read no patient data.
- **SC-006**: At 360, 768, 1024, 1440 and 1920px wide, in both languages, there is no sideways page scrolling and every action is reachable.
- **SC-007**: A contrast audit of the three pages and their dialogs and menus in both languages reports zero WCAG 2.1 AA failures, and a keyboard-only walk-through reaches and operates 100% of the controls with a visible focus ring.
- **SC-008**: 100% of the test hooks that existed on these pages before this feature exist after it on elements playing the same role (before / after inventory), apart from `documents-accordion-toggle` (FR-041).
- **SC-009**: The pages are not slower than before: on the same device and connection, the list and a patient page with its sections appear in no more time than before the redesign, within a 10% tolerance on development timings.
- **SC-010**: 100% of document deletions are recorded in the audit trail with who, when and which document; 100% of attempts to delete a document of another clinic or another patient are refused; a deleted document cannot be viewed or downloaded from the app in 100% of attempts.

## Assumptions

- 015 and 016 are merged to `dev`, so their tokens, tint rule, toasts, dialog frame, full-screen phone sheet and new-appointment dialog are available.
- The phone breakpoint is the one the app uses today for the calendar (640px); tablets use the computer layout with the side menu.
- "Summary" in the side menu covers the details and the three "coming soon" clinical sections that sit under them in the mockup; the side menu does not list those three separately, as drawn.
- The patients count on the list is the number of patients matching the current search (all patients when there is no search), from the list the server already returns.
- Opening the new-appointment dialog with a patient already chosen is a change in the web app only.
- The patient page's sections keep today's order of loading: each section shows its own loading state; the page does not wait for all of them.
- Delete moves into "more" on computers too, as the mockup draws it, although the owner's phone decision mentioned it only for phones.
- The appointment history keeps its date filters although the mockup draws only the status filter, because all of today's content stays.
- The status badges use the 015 appointment-status colours and names already used by the calendar.
- Document deletion follows the server's existing rules for the patients area: only signed-in users, only their own clinic's data, the same audit trail as viewing and downloading. The constitution requires server tests for the new deletion (signed-in only, clinic isolation, invalid input, the normal case); they are written only after the owner agrees, like all tests.
- The owner is asked before any test is written or run. The `dev` branch's browser checks already have failures unrelated to this work; they are not a measure of this feature.
- How the screens are built follows the constitution (Tailwind utilities mapped to Plum & Crimson tokens, one component per file, no inline styles except where a dynamic treatment colour requires it, no new CSS Modules, client-side data fetching, pure logic such as the age and the next-appointment choice in the shared utilities with unit tests) and is decided in planning.

## Out of Scope

- Any backend, database or stored-data change other than deleting a document (FR-044 to FR-046).
- Deleting several documents at once, restoring a deleted document from the app, and renaming or replacing a document.
- Working herbal prescriptions, points, tongue and pulse findings, treatment series or receipts; the mockup's "full proposal" side.
- Deleting a clinical note (not possible today and not drawn in the mockup).
- Patient gender, photos, tags, or any new patient field.
- Sorting or filtering the patients list beyond today's search; exporting or printing patient records.
- The dashboard, the treatment-types page and the AI assistant.
- Changes to the header (015) or to the calendar and its dialogs (016), apart from opening the new-appointment dialog with a patient chosen.
- Dark mode.
