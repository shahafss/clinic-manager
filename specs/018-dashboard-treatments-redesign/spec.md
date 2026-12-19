# Feature Specification: Dashboard and Treatment Types Redesign — Plum & Crimson

**Feature Branch**: `018-dashboard-treatments-redesign`

**Created**: 2026-12-13

**Status**: Approved by the owner on 2026-12-13. The owner's five open questions are answered (2026-12-13) and written in.

**Input**: User description: "Dashboard and treatment types redesign (018): move the dashboard page (/dashboard) with every tile on it (greeting and quick actions, today's appointments, treatments this week, active patients, treatment mix, needs attention, follow-ups, birthdays, recent activity, monthly revenue) and the treatment-types area (/treatment-types: the list with its All / Active / Inactive filter, the active switch, and the add / edit dialog with the colour picker and calendar preview) from the deprecated Heartwood look to Plum & Crimson, following the approved app mockup and the owner decisions recorded in specs/015-app-redesign/spec.md. Dashboard uses layout A (today's appointments on top). The monthly revenue tile is a 'coming soon' tile with no figures. Treatment-type colours: a new set of eight swatches plus a custom colour code; colours already saved are kept and shown as a soft tint. On phones, adding or editing a treatment type opens full-screen with Save at the top. Anything the mockup shows that the app does not have is not built without the owner's decision; what does not exist yet gets a 'coming soon' placeholder. All of today's content, actions, loading, empty and error states stay. Visual and interface redesign only: no backend, database or stored-data change unless the owner decides otherwise. Hebrew RTL first with an English mirror, phone to wide desktop, keyboard use, WCAG AA contrast. Existing test hooks kept. These are the last screens on dev in the Heartwood look, so the Heartwood styles are removed when they move. Depends on 015, 016 and 017. Out of scope: the AI assistant (after feature 013), dark mode, anything already moved by 015, 016 and 017."

## Depends on

- **015-app-redesign (foundation)**, merged to `dev`: the Plum & Crimson app tokens (meaning colours, the five appointment-status colours, the eight treatment tints and the rule that turns any saved colour into a soft tint with dark text), the 78px header, toasts, and the shared building blocks (button, button link, text link, text field, card, inline message, error tooltip, spinner, skeleton, icon, status dot, tint swatch, "coming soon" placeholder). 015's spec records the owner decisions for this feature ("Decisions recorded for the follow-up features → Dashboard and treatment types feature"); they are carried in below and are not asked again.
- **016-calendar-redesign**, merged to `dev`: the dialog frame (focus trap, focus return, Escape, scroll lock), the full-screen phone sheet with Save at the top, the segmented control, the appointment block as the calendar draws it, and the new-appointment dialog in the new look, which the dashboard opens.
- **017-patients-redesign**, merged to `dev`: the table, the patient avatar with initials and its colour rule, the badge (count, status, treatment tint, "coming soon"), loading skeleton rows, and the new-patient page the dashboard links to.

## How this feature fits the redesign

The owner split the app redesign into a foundation (015) followed by one feature per area (015 spec, "How the redesign is delivered"). The calendar (016) and the patients pages (017) are done. This is the third and last area on `dev`: the dashboard and the treatment-types page. The AI assistant follows once feature 013 is merged. After this feature no screen on `dev` has the Heartwood look.

## Reference Material

- **Approved app mockup (owner, 2026-12-06)**: `apps/web/.impeccable/mocks/round5/app-mockups.html`, screens "לוח בקרה" (dashboard) and "סוגי טיפול" (treatment-types list and the edit dialog), and the group "לוח בקרה וסוגי טיפול" under "טלפון" (dashboard, list and full-screen edit on a phone). On the dashboard the switch at the top defaults to layout "א · התורים של היום למעלה": that layout is what gets built; layout ב is not built. The dark bar, dashed note strips and captions are mockup tooling. Mockup content (names, numbers, dates, counts, prices, the kinds of rows shown) is fictional and is never shipped.
- **Owner decisions for this feature** (015 spec, Clarifications 2026-12-06 and "Decisions recorded for the follow-up features"):
  - The dashboard uses layout A: today's appointments on top.
  - The "Monthly revenue" tile keeps its place and its "coming soon" badge and shows no figures: a designed empty state, using 015's "coming soon" placeholder.
  - Treatment-type colours: a new set of swatches in the Plum & Crimson palette, and any colour code is still accepted. Colours already saved are kept and displayed as a soft tint with dark text. No stored data changes.
  - Phones (approved as drawn): the dashboard is one column with today's appointments and what needs attention first; the treatment-types list is a row per treatment with the active switch and Edit; editing a treatment type opens full-screen with Save at the top and the eight swatches in two rows.
  - Standing rules: teal action colour, soft grey page ground with white surfaces; what does not exist yet gets the "coming soon" placeholder; no feature the mockup shows is added without the owner's decision; no backend, database or stored-data change unless the owner decides otherwise.
- **Wherever this specification and the mockup disagree, this specification wins.**

## What exists today (and stays)

All in the Heartwood look.

**Dashboard (`/dashboard`)**

- **Greeting band**: the weekday and date, a greeting by time of day with the practitioner's first name, the line "you have N appointments today", and two quick actions: "new appointment" (opens the calendar's new-appointment dialog with the current time) and "add patient" (opens the new-patient page). Inside the same band sits a "Monthly revenue" panel with a "coming soon" badge over invented figures (an amount, a goal ring, a trend line).
- **Today's appointments**: today's appointments that are not cancelled and not marked "did not arrive", in time order: time, the treatment's colour stripe, the patient's initials and name, the treatment, the status. A "view calendar" action. Loading placeholder, "no appointments today" message, and an error message with "retry".
- **Treatments this week**: the number of appointments this week, and below it the number this month. Loading placeholder, error with "retry".
- **Active patients**: one number: all patients in the clinic that are not deleted. Loading placeholder, error with "retry".
- **Treatment mix**: this month's appointments by treatment type, as a ring with the total in the middle and a list of names and counts. Loading placeholder, "no treatments this month", error with "retry".
- **Needs attention**: two groups with a count each: appointments in the next 24 hours that are still "scheduled" (not confirmed), and treatments completed in the last 7 days that have no clinical note. Each row shows initials, the patient's name, a date, and a button ("book" / "add note"). **The buttons do nothing when pressed.** Loading placeholder, "all caught up" message, error with "retry".
- **Follow-ups**: patients whose last completed treatment was more than 4 weeks ago and who have no future appointment: initials, name, phone number and "N weeks ago". The tile's subtitle says "no visit in 3+ months", which is not what the list shows. Loading placeholder, empty message, error with "retry".
- **Birthdays**: patients whose birthday falls in the next 7 days: initials, name, the age they reach, and "today" / "tomorrow" / "in N days". Loading placeholder, empty message, error with "retry".
- **Recent activity**: the last 10 events of two kinds: a patient was added; a clinical note was written. Each row: initials, the patient's name, the kind, the date and time. Loading placeholder, empty message, error with "retry".
- **The page's own loading screen**: placeholders in the shape of the page.
- Each tile loads and fails on its own; the tiles appear with a rising entrance and the two numbers count up.

**Treatment types (`/treatment-types`)**

- **Page**: a small label above the heading ("clinic settings"), the heading, a description, an "add treatment type" button (an icon-only button on phones), a filter All / Active / Inactive with a count on each, and "showing X of Y".
- **List**: a header row (Treatment, Duration, Price, Status, Actions) and a row per treatment type: a colour square, the name, the colour's name ("Terracotta · calendar colour"), the duration, the price ("—" when none), a switch that makes the type active or inactive with the word next to it, and Edit. Active types come before inactive ones. On phones each row is a small card with the same content. Messages: "loading", "could not load, please refresh", and an empty state with an "add" button (also shown when the chosen filter has no match).
- **Making a type inactive** is the only way to retire it: it is no longer offered when booking, and appointments that already use it keep it. There is no delete.
- **Add / edit dialog**: a small label, a title (when editing, the type's name), a description; fields: name (required), duration in minutes (required, a whole number above zero), default price in ₪ (optional, zero or more); a colour picker with nine Heartwood swatches, a square that opens the device's colour chooser, and a six-digit colour code field; a live preview of an appointment in that colour with a sample person's name and room; a note at the bottom; Cancel and Save ("create" when adding; "saving…" while saving). Field errors appear under the fields after the first save attempt; an error from the server (for example a name already in use) is shown in the dialog. Escape and a click outside close it. When a switch change fails, nothing tells the practitioner.
- **Not present today**: deleting a treatment type; reordering; any test hook on this page.

## Screens and Components Moved to Plum & Crimson by 018

Required by the constitution (v1.4.0, Principle VII). After 018 every item below is fully Plum & Crimson; none mixes the two systems.

**A. Dashboard page (`/dashboard`)**: the page ground and layout A; the page heading (greeting, date and today's count) with the two quick actions; the page's own loading screen.

**B. Dashboard tiles**, each with its loading, empty, error-and-retry and filled states: today's appointments; treatments this week; patients (today's "active patients"); treatment mix; needs attention with its two row actions; follow-ups; birthdays; recent activity; monthly revenue (as "coming soon").

**C. Treatment types page (`/treatment-types`)**: page heading with its description and the "add" button; the filter; the table (tablet and computer) and the rows (phone); the active switch; Edit; the loading, load-error and empty states; the route's loading spinner (already Plum & Crimson from 015).

**D. Treatment-type dialog**: adding and editing, as a dialog on tablets and computers and as a full-screen sheet with Save at the top on phones: fields, field errors, the server error, the colour picker (eight swatches and a custom colour), the calendar preview, the saving state.

**E. Shared pieces of the two areas**: everything in `apps/web/src/features/dashboard/atoms/`, `components/`, `components/charts/` and `skeletons/`, and in `apps/web/src/features/treatment-types/components/` and `primitives/`. Each is replaced by a building block of the app's UI library or restyled, and deleted when nothing uses it.

**F. Building blocks first needed here** (015 decided each block is built with the first screen that uses it, following the mockup): the on / off switch; the number tile; the share bar with its legend; the colour-swatch picker. Planning decides which already exist in a usable form and which are new.

**Not moved by 018**: the AI assistant (after 013). **Already Plum & Crimson, unchanged**: everything delivered by 014, 015, 016 and 017, including the new-appointment dialog and the new-patient page the dashboard opens.

## Relation to feature 010's missing tests

Feature 010 built today's treatment-types page and never wrote its test group (010 tasks T-022 to T-025): unit tests for the price and duration helpers, tests for the colour picker and the dialog's validation, a browser test of the page's flows (list, filter, add, edit, switch, empty state), and the final gates.

- The price helpers stay in use after 018, so their unit tests are still owed; the English-only duration helpers are replaced and deleted (owner, 2026-12-13).
- The colour picker and the dialog are replaced by 018, so tests of today's versions would be thrown away with them.
- The page's flows stay the same, on new screens.

The owner decided (2026-12-13) that 018 takes these tests over, written for the redesigned screens; 010's test tasks are then marked as replaced by 018 (FR-044).

## Clarifications

### Session 2026-12-13 (decisions carried in from 015, not re-asked)

- Layout A; the revenue tile as "coming soon" with no figures; eight new swatches plus a custom colour code; saved colours kept and shown as a soft tint; full-screen editing with Save at the top on phones; teal action colour, soft grey ground with white surfaces — all as recorded in 015 (see Reference Material).

### Session 2026-12-13 (settled from the earlier specifications, the mockup and the product as it is)

- **Wording**: as on the patients pages (017, owner 2026-12-09), the two areas take the approved mockup's words where they differ from today's, the English is updated to match, and the owner approves every text on the finished pages (FR-006). A mockup sentence that would not be true of the product is not taken.
- **Rows the mockup draws that the product cannot produce**: "did not arrive and has no follow-up appointment" under "needs attention", and "appointment completed" / "appointment booked" under recent activity. They are mockup demo content. The tiles show the kinds the product has today; no new kinds are added (Out of Scope).
- **Treatment mix**: the ring becomes the bar the mockup draws. The total that sat in the ring's middle is the same number as "this month" in the treatments tile, so nothing is lost.
- **Entrance and count-up animations** on the dashboard are removed (015 FR-013 and FR-040: no decorative motion in the app).
- **Removed because the mockup does not draw them and nothing depends on them**: the "clinic settings" label and "showing X of Y" on the treatment-types page (the filter's counts say the same); the colour's name under each treatment (the names belong to the old swatches); in the dialog, the small label, the description, the bottom note, and the sample person and room in the preview (invented content).
- **Kept although the mockup does not draw it**: the square that opens the device's colour chooser next to the colour code field, because choosing a custom colour without knowing its code is something the practitioner can do today.
- **Patient initials** on the dashboard use the patients pages' avatar and its colour rule (017 FR-007), so a patient has the same colour everywhere. On phones the dashboard rows show no initials, as drawn.

### Session 2026-12-13 (clarify)

- Q: The follow-ups tile says "no visit for 3+ months" (today and in the mockup), but the list shows patients who have not come for 4 weeks. Which should it be? → A: 4 weeks. The list stays as today; the subtitle becomes "no visit for 4 weeks or more"; each row keeps "N weeks ago" (FR-015).
- Q: The "active patients" tile shows the number of all patients in the clinic; the mockup adds "treated in the last three months", which is not what the number means. What should the tile show? → A: Today's number, under the honest title "מטופלים" (Patients), without the mockup's line. No server change (FR-012).
- Q: The buttons on the "needs attention" rows do nothing today. What should they do? → A: Make them work. For an unconfirmed appointment, "פתח" opens that appointment's details as in the calendar, where it can be confirmed. For a missing treatment summary, "הוסף סיכום" opens the patient's page at their treatments, where it is written. No server change (FR-014).
- Q: The mockup marks the next appointment of the day with a "התור הבא" label; the product does not. Add it? → A: Yes. The first appointment today that has not started yet gets the label, worked out from the list already shown (FR-011).
- Q: Feature 010 never wrote its tests for the treatment-types page. What happens to them? → A: 018 takes them over, written for the redesigned screens; 010's test tasks are marked as replaced by 018. Each test is still agreed with the owner before it is written (FR-044).

### Session 2026-12-13 (Phase B gate, owner approved the recommended answers)

- Q: The AI assistant (013, not merged) is styled only with Heartwood. Delete Heartwood fully now, or keep what 013 uses? → A: Delete it fully in 018; the assistant is restyled in Plum & Crimson when 013 is merged (FR-043).
- Q: A price with agorot (₪280.50) opens as "281" and an untouched save stores ₪281. Change it? → A: Yes. The dialog opens it as "280.5" so an untouched save keeps the price, and the list shows "₪280.50"; whole-shekel prices look as today (FR-002a, FR-024a).
- Q: A refused save shows the server's English text. Change it? → A: Yes. A name already in use shows "כבר יש סוג טיפול בשם הזה."; any other failure shows "השמירה נכשלה. נסו שוב.", both in the page's language (FR-002a, FR-006).
- Q: The calendar draws appointments under 30 minutes without the time and status dot, and FR-029 asked for both. Which wins? → A: The calendar: the preview is exactly the calendar's block, so under 30 minutes (and for a new type before a duration is typed) it shows no time and no dot (FR-029).
- Q: 010's English-only duration helpers ("45 min") still owe tests. Test them or delete them? → A: Delete them; the new duration and price logic's tests count in their place (FR-044).

### Session 2026-12-16 (during implementation, owner)

- Q: On the live site the dashboard writes times in UTC, the web server's zone (checked: the live pages carry `timeZone: UTC`), so 14:00 shows as 12:00 in winter. This is older than 018; the calendar is right. Fix it here? → A: Yes. The dashboard's times and dates are always written in Israel time, the zone every clinic gets at sign-up, whatever zone the web server runs in (FR-010a).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - The day at a glance, in the new look (Priority: P1)

A practitioner signs in and lands on the dashboard. In the look of the rest of the product they see a greeting, how many appointments they have today, today's appointments in order with each treatment's colour and status, what needs their attention, and the clinic's numbers. Two buttons at the top start the two most common jobs: a new appointment and a new patient.

**Why this priority**: The dashboard is the first screen after sign-in (a signed-in user who opens the site lands here). It is the last large screen still in the old look, directly under the new header.

**Independent Test**: With a clinic that has appointments today, patients, notes and birthdays, open the dashboard in Hebrew and English; compare with the approved mockup's layout A; use both quick actions and "open calendar"; check that no Heartwood colour, typeface or shape remains.

**Acceptance Scenarios**:

1. **Given** a signed-in practitioner, **When** the dashboard opens, **Then** the heading greets them by time of day and first name, the line below shows today's weekday and date and the number of today's appointments, and the "new patient" and "new appointment" buttons sit at the heading's end, in the look of the approved mockup.
2. **Given** layout A on a computer, **When** the page is shown, **Then** today's appointments are on top of the wide column with the two number tiles and the treatment mix below them; "needs attention", follow-ups and birthdays are stacked in the side column; recent activity and the monthly-revenue tile share the bottom row.
3. **Given** appointments today, **When** the tile is shown, **Then** each row shows the time, the patient's initials and name, the treatment as a soft tint badge in the treatment's colour, and the status as a dot with its name; the first appointment that has not started yet carries the "next appointment" label; cancelled and "did not arrive" appointments are not listed, as today.
4. **Given** the "new appointment" button, **When** it is used, **Then** the calendar's new-appointment dialog opens exactly as today, and after saving, today's appointments and the count in the heading are up to date.
5. **Given** the "new patient" button or "open calendar", **When** it is used, **Then** the new-patient page or the calendar opens, as today.
6. **Given** this month's appointments, **When** the treatment mix is shown, **Then** one bar is divided by treatment type in each type's colour, and a legend below lists each type's colour, name and count.
7. **Given** the two number tiles, **When** they are shown, **Then** "treatments this week" shows this week's number with this month's below it, and "patients" shows the number of patients in the clinic (the number today's "active patients" tile shows), with the same values as today.

---

### User Story 2 - Every tile honest in every state (Priority: P1)

Whatever the clinic's data and whatever fails, each tile says so plainly: a placeholder while loading, a clear line when there is nothing to show, and an error with "retry" when its data could not be loaded. The monthly-revenue tile says "coming soon" and shows no numbers.

**Why this priority**: A dashboard that shows invented or stale figures misleads the practitioner. Today's revenue panel shows made-up amounts behind a badge; the owner decided it shows none.

**Independent Test**: Open the dashboard in a new clinic with no data; in a clinic with data; with each tile's data made to fail in turn; and on a slow connection.

**Acceptance Scenarios**:

1. **Given** the monthly-revenue tile, **When** it is shown, **Then** it has its title, the "coming soon" badge and one line saying what will appear there, and it contains no amount, percentage, goal, chart or trend.
2. **Given** a tile whose data is still loading, **When** the page is shown, **Then** that tile shows a placeholder in the new look that keeps the layout steady, while tiles that have their data show it.
3. **Given** a tile whose data failed to load, **When** it is shown, **Then** it shows its error line and a "retry" button in the new look; retrying loads that tile; the other tiles are unaffected.
4. **Given** a clinic with nothing for a tile (no appointments today, nothing needing attention, no follow-ups, no birthdays this week, no activity, no treatments this month), **When** the tile is shown, **Then** it shows its own "nothing here" line in the new look, with the birthdays tile as the mockup draws it.
5. **Given** "needs attention" with items, **When** it is shown, **Then** the title carries the number of items, and each row names the patient and says in one line what needs attention (an appointment in the next 24 hours that is not confirmed, with its day and time; or a completed treatment of the last 7 days without a treatment summary, with its date).
6. **Given** a row for an unconfirmed appointment, **When** its "open" button is used, **Then** that appointment's details open as in the calendar (a dialog on computers, a bottom sheet on phones) with everything they offer there; after the appointment is confirmed or changed, "needs attention" and today's appointments are up to date.
7. **Given** a row for a treatment without a summary, **When** its "add summary" button is used, **Then** the patient's page opens at their treatments, where that treatment's summary can be written as today.
8. **Given** follow-ups, **When** they are shown, **Then** the subtitle says "no visit for 4 weeks or more" and the list holds the same patients as today, longest wait first, each with name, phone number and "N weeks ago".
9. **Given** birthdays and recent activity with items, **When** they are shown, **Then** each lists the same patients and events as today, restyled.

---

### User Story 3 - Treatment types in the new look (Priority: P1)

The practitioner opens "treatment types" and sees every treatment the clinic offers in a clean table: its colour, name, duration, price and whether it is active. They filter by active and inactive, switch a type on or off, and open a type to edit it.

**Why this priority**: Treatment types define what can be booked and the colours of the whole calendar. With the dashboard, this is the last page in the old look.

**Independent Test**: With a clinic that has active and inactive types (with and without a price, with new-swatch, old-swatch and custom colours), open the page in both languages; compare with the mockup; use the three filters, the switch and Edit; then repeat in a clinic with no types.

**Acceptance Scenarios**:

1. **Given** the page, **When** it loads, **Then** it shows the heading with its one-line description, the "add treatment type" button, the filter All / Active / Inactive with a count on each, and a table with the columns treatment (colour square and name), duration, price, status (switch and word) and Edit, in the look of the approved mockup.
2. **Given** the filter, **When** Active or Inactive is chosen, **Then** only those types are listed; under All, active types come before inactive ones and inactive rows are quieter, as today.
3. **Given** a type's switch, **When** it is used, **Then** the type becomes inactive or active exactly as today, the word next to the switch and the filter's counts follow, and the switch cannot be used again until the change is saved.
4. **Given** a switch change that fails, **When** the failure returns, **Then** the switch shows the type's real state and an error message says the change was not saved.
5. **Given** a type saved with any colour (a new swatch, an old Heartwood swatch or a custom code), **When** it is listed, **Then** its square shows that colour as a soft tint; no stored colour is changed.
6. **Given** a clinic with no treatment types, or a filter with no match, **When** the list is shown, **Then** the empty state with its "add" button appears, as today, in the new look.
7. **Given** the list is loading or failed to load, **When** it is shown, **Then** placeholder rows keep the layout steady, or today's "could not load" message appears in the new look.

---

### User Story 4 - Adding and editing a treatment type with the new colour picker (Priority: P1)

The practitioner adds a treatment or edits one: its name, duration, default price and colour. They pick one of eight colours made for the calendar or enter their own, and see at once how an appointment of this treatment will look in the calendar.

**Why this priority**: This dialog is the only place treatment types are created and changed, and the colour chosen here is seen all day in the calendar.

**Independent Test**: Add a type with each swatch and with a custom colour; edit a type saved with an old colour; submit with a missing name, a zero duration, a negative price and a name already in use; cancel; close with Escape and by clicking outside.

**Acceptance Scenarios**:

1. **Given** "add treatment type" or a row's Edit, **When** it is used, **Then** the dialog opens in the new look with the name, duration (minutes), default price (₪), the colour picker and the preview; when editing, the fields hold the type's values.
2. **Given** the colour picker, **When** it is shown, **Then** it offers eight swatches, each drawn as the soft tint it will have in the calendar, with the chosen one clearly marked by more than colour; below them a field accepts a six-digit colour code, with the square that opens the device's colour chooser.
3. **Given** a type saved with a colour that is not one of the eight, **When** it is edited, **Then** no swatch is marked and the custom field holds its code; saving without touching the colour keeps it.
4. **Given** the preview, **When** the name, the duration or the colour changes, **Then** the preview shows at once an appointment block as the calendar draws it: a placeholder for the patient's name, the treatment's name, a time range of the given duration and a status dot, on the chosen colour's tint.
5. **Given** invalid input, **When** Save is used, **Then** each field's error is shown at its field in the new look and nothing is saved; **Given** the server refuses the save (for example a name already in use), **Then** the dialog stays open and shows the error.
6. **Given** valid input, **When** Save is used, **Then** the type is created or updated exactly as today, the dialog closes, and the list shows the result; while saving, Save shows that it is working and cannot be pressed twice.
7. **Given** Cancel, the close button, Escape or a click outside, **When** it is used, **Then** the dialog closes and nothing is saved, and the focus returns to the button that opened it.

---

### User Story 5 - Dashboard and treatment types on a phone (Priority: P2)

On a phone the dashboard is one column that starts with today's appointments and what needs attention. The treatment types are simple rows with the switch and Edit, and adding or editing fills the screen with Save at the top.

**Why this priority**: Practitioners check the day on their phones between treatments; the owner approved the phone design as drawn.

**Independent Test**: At 360 and 390px wide, in both languages, read the dashboard top to bottom and use both quick actions; filter the treatment types, switch one, add one and edit one with the on-screen keyboard open.

**Acceptance Scenarios**:

1. **Given** a phone, **When** the dashboard opens, **Then** it is one column in this order: greeting and date line; the two quick actions side by side, "new appointment" first; today's appointments; needs attention; the two number tiles side by side; treatment mix; follow-ups; birthdays; recent activity; monthly revenue.
2. **Given** today's appointments on a phone, **When** they are shown, **Then** each row shows the time, the name with the treatment badge under it, and the status as a dot whose name is available to screen readers.
3. **Given** a phone, **When** the treatment-types page opens, **Then** the "add" button is full width under the heading, the filter is full width, and each type is a row with its colour square, name, "duration · price" (and "inactive" when it is), the switch and an Edit icon button.
4. **Given** Add or Edit on a phone, **When** it is used, **Then** the form opens full-screen with a close button, the title and Save at the top; the eight swatches are in two rows of four; the preview is below; Save stays reachable while the on-screen keyboard is open.
5. **Given** a phone, **When** any action of User Stories 1 to 4 is used, **Then** it works as on a computer, with touch targets of at least 44px.

---

### User Story 6 - Hebrew and English, every width, keyboard and contrast (Priority: P1)

Everything above works right to left in Hebrew and mirrored in English, from 360px to wide desktops, by keyboard, with readable contrast.

**Why this priority**: Right-to-left is first-class for the product, and soft tints fail contrast easily.

**Independent Test**: Walk both pages and the dialog in both languages at 360, 768, 1024, 1440 and 1920px, once with the keyboard only, and run a contrast audit.

**Acceptance Scenarios**:

1. **Given** Hebrew, **When** either page is shown, **Then** layout, the side column's side, text and button order run right to left; **Given** English, **Then** it is the mirror. Dates, times, durations, prices and counts are written in the page's language.
2. **Given** any width from 360px up, **When** the pages are used, **Then** there is no sideways page scrolling and every action is reachable.
3. **Given** the keyboard only, **When** the pages are used, **Then** every control (quick actions, "open calendar", retry buttons, the filter, each switch, Edit, the dialog's fields, swatches, colour field, Cancel and Save) is reachable in a logical order with a visible focus ring; the dialog takes and returns focus and closes with Escape; the swatches can be chosen with the keyboard.
4. **Given** any text or control, **When** its contrast is measured, **Then** it meets WCAG 2.1 AA, including text on treatment tints (new swatches, old colours and custom colours), status names, badges and the "coming soon" tile.

---

### Edge Cases

- A new clinic: no appointments, patients, notes or treatment types. Every tile shows its empty line, the numbers show 0, and the treatment-types page shows its empty state.
- A very busy day (30 appointments), 50 follow-ups or 50 items needing attention: every row stays reachable and the page stays usable; a long tile does not push the rest of the page out of reach.
- A clinic with many treatment types in this month's mix (10 or more), or one type with a very small share: the bar stays readable, every type is in the legend, and no share is shown by colour alone.
- Two treatment types with the same or nearly the same colour: they are told apart by name in the legend and in the list.
- A treatment type with no colour or an invalid one: the neutral tint (015 rule).
- Every appointment of today has already started, or there are none: no row carries the "next appointment" label. An appointment in progress is not the next one.
- An appointment opened from "needs attention" was cancelled or deleted in another tab: the practitioner is told it is no longer there and the list refreshes; nothing breaks.
- The patient of a "needs attention" row was deleted in another tab: the patient page shows its "not found" state (017).
- A very long patient name, treatment name or first name in the greeting: cut with an ellipsis where space is short, full text available on hover and to screen readers; never overflowing a row or a tile.
- The practitioner's name is missing: the greeting still reads well without it.
- The dashboard is open across midnight or a change of the time of day: the greeting, the date and today's list are right when the page is next loaded.
- An appointment is confirmed, completed or cancelled in another tab: the dashboard is right when it is next loaded or retried.
- A treatment type without a price: "—" in the list; the price field may be left empty.
- A custom colour code typed in part, pasted with "#", in capitals, or with letters that are not allowed: only a complete six-digit code changes the colour; nothing breaks.
- A very dark or very light custom colour: the tint rule still gives readable text.
- A duration of 5 minutes or of several hours in the preview: the preview block stays readable.
- The only active treatment type is made inactive: allowed, as today.
- English labels longer than Hebrew in the tile titles, the table header and the dialog: nothing overlaps or is cut between 768 and 1280px.
- Phone numbers, times, prices and colour codes inside Hebrew text read in the correct order.
- Reduced-motion preference: the dialog, the switch and the placeholders do not animate beyond an instant change.
- The Rubik typeface fails to load: the pages stay readable.
- A toast or the header's menus open over either page: readable and above it.

## Requirements _(mandatory)_

### Functional Requirements

**Scope and limits**

- **FR-001**: Every screen and piece listed in groups A to F MUST be in the Plum & Crimson look in both languages, matching the approved mockup (layout A for the dashboard).
- **FR-002**: This feature MUST be a visual and interface redesign plus the changes the owner decided. Every action, flow, rule and message available on the two pages today (see "What exists today") MUST remain available and behave the same, apart from what the requirements below change. No backend, database or stored-data change is made.
- **FR-002a**: The only additions and changes of behaviour are: the "next appointment" label (FR-011); the two working buttons on the "needs attention" rows (FR-014); the patients tile's honest title (FR-012) and the follow-ups tile's true subtitle (FR-015); the treatment mix as a bar (FR-013); the removal of the invented revenue figures (FR-005, FR-018) and of the decorative animations (FR-020); the eight new swatches (FR-027); the preview drawn as the calendar's block (FR-029); the error message after a failed switch change (FR-023); prices with agorot shown without rounding in the dialog and the list (FR-024a); the dialog's save errors in the page's language (FR-006); the dialog's focus handling (FR-030, FR-038); the mockup's wording (FR-006); the tab titles in the page's language (FR-040); the dashboard's times, dates and "today" in Israel time (FR-010a); and the removals listed in the Clarifications.
- **FR-003**: Anything the design shows that the product cannot back with stored data MUST appear as 015's "coming soon" placeholder with no fields and no invented data, or not at all. Mockup demo content MUST never be shipped. Layout B is not built.
- **FR-004**: No screen or component may mix the two design systems. When a page moves, all of it moves, including its dialogs, messages, empty, loading and error states.
- **FR-005**: The invented revenue figures and every other sample figure, name or list kept in the product for the dashboard MUST be removed from the product, not only hidden.

**Wording**

- **FR-006**: The two pages MUST use the approved mockup's words where they differ from today's, for example "התורים של היום" for today's appointments, "דורש תשומת לב" for the attention tile, "תמהיל טיפולים" for the treatment mix, "תור חדש" and "מטופל חדש" for the quick actions, "הוספת סוג טיפול" for the add button, "עריכת סוג טיפול" for the edit dialog, "שמירת שינויים" for its save button, "צבע בלוח השנה" and "כך זה ייראה בלוח השנה" in the dialog, and "פעילים" / "לא פעילים" in the filter. A refused save in the treatment dialog shows "כבר יש סוג טיפול בשם הזה." when the name is already in use and "השמירה נכשלה. נסו שוב." otherwise, instead of the server's English text. The English texts are updated to match in meaning. Where the mockup draws no text for a thing, today's words stay. A mockup sentence that would not be true of the product MUST NOT be taken. Texts shared with other screens are changed only where these pages use them. New texts MUST exist in both languages and MUST NOT depend on the patient's or the practitioner's gender where the product does not know it. The owner approves the Hebrew and English on the finished pages. Nothing ships with wording the owner has not approved.

**Dashboard — page and heading**

- **FR-007**: The dashboard MUST follow the mockup's layout A: soft grey page ground with white tiles; the heading row; on computers a wide column (today's appointments, then the two number tiles side by side, then the treatment mix) beside a side column (needs attention, follow-ups, birthdays), and a bottom row with recent activity under the wide column and monthly revenue under the side column. Between the phone layout and the computer layout the page MUST stay fully usable with no sideways scrolling; the width at which the side column moves below is set in planning.
- **FR-008**: The heading MUST show the greeting by time of day with the practitioner's first name as the page's one main heading, and below it the weekday and date and the number of today's appointments (counted as today: without cancelled and "did not arrive"). The greeting and date depend on the device's clock; until it is known the heading MUST show a neutral greeting and MUST NOT jump when the real one appears. The old gradient band and its decoration are removed.
- **FR-009**: The quick actions MUST be "new patient" (opens the new-patient page) and "new appointment" (opens the calendar's new-appointment dialog with the current time, as today). After an appointment is saved from the dashboard, today's appointments, the heading's count and the tiles that count appointments MUST be up to date.

**Dashboard — tiles**

- **FR-010**: Today's appointments MUST list the same appointments in the same order as today. Each row MUST show the time, the patient's initials (017's avatar and colour rule) and name, the treatment as a tint badge in its saved colour (015 tint rule), and the status as a dot with its name in the 015 status colour. The tile's "open calendar" action opens the calendar. The colour stripe of the old design is not kept.
- **FR-010a**: Times and dates on the dashboard MUST be written in Israel time (`Asia/Jerusalem`), whatever time zone the web server runs in, so that an appointment shows the same time as in the calendar. "Today" (the list, the count, birthdays) is the Israel day too, so the date in the heading and the list below it always belong to the same day.
- **FR-011**: In today's appointments, the first listed appointment whose start time has not passed MUST carry a "next appointment" label ("התור הבא") next to its treatment badge, as the mockup draws it (owner, 2026-12-13). When every listed appointment has started, or there are none, no row carries it. It is worked out on screen from the list already loaded and the device's clock, and is correct whenever the list is loaded; nothing is stored and the server is not changed.
- **FR-012**: "Treatments this week" MUST show this week's number as the tile's figure with this month's number below it. The second number tile MUST show the number it shows today (all patients of the clinic that are not deleted) under the title "מטופלים" / "Patients" instead of "active patients", and MUST NOT carry the mockup's line "treated in the last three months", which would not be true (owner, 2026-12-13). Its test hook keeps today's name. Neither tile carries an icon or a count-up animation.
- **FR-013**: The treatment mix MUST show this month's appointments by treatment type as one horizontal bar divided in proportion, each part in its type's colour, with a legend listing each type's colour square, name and count, largest first as today. A share MUST never be shown by colour alone. The ring and its total are not kept.
- **FR-014**: "Needs attention" MUST show the same items as today: appointments that start within the next 24 hours and are still "scheduled", and treatments completed in the last 7 days without a treatment summary. The title carries the total number of items in the warning colour. The items are one list, unconfirmed appointments first, soonest first. Each row shows the patient's initials and name, one line saying what needs attention with its day, date or time, and a button that works (owner, 2026-12-13; today the buttons do nothing):
  - On an unconfirmed appointment, "פתח" ("open") MUST open that appointment's details as the calendar shows them (016: a dialog on computers, a bottom sheet on phones), with every action they offer there. After the appointment is confirmed, changed or cancelled there, "needs attention", today's appointments and the heading's count MUST be up to date. Closing the details returns the focus to the button.
  - On a treatment without a summary, "הוסף סיכום" ("add summary") MUST open the patient's page (017) at its treatments section, where that treatment's row offers writing the summary as today.
  - Both are changes in the web app only. Today's mislabelled "book" button on unconfirmed appointments is not kept.
- **FR-015**: Follow-ups MUST list the same patients as today: those whose last completed treatment was more than 4 weeks ago and who have no future appointment, longest wait first. Each row shows the patient's initials, name and phone number and "N weeks ago", as today. The subtitle MUST say what the list shows, "no visit for 4 weeks or more", in place of today's and the mockup's "3 months" (owner, 2026-12-13). The mockup's "last visit: [month]" line is not taken.
- **FR-016**: Birthdays MUST list the same patients as today (birthday within the next 7 days) with initials, name, the age they reach and "today" / "tomorrow" / "in N days", under the subtitle "this week". Its empty state follows the mockup (an icon and "no birthdays this week").
- **FR-017**: Recent activity MUST list the same events as today (the last 10; a patient was added, a treatment summary was written), each with an icon for its kind, the patient's name, what happened and when (the time for today, the date otherwise).
- **FR-018**: The monthly-revenue tile MUST be 015's "coming soon" placeholder: the title, the "coming soon" badge, an icon and the mockup's one line. It MUST NOT show or read any amount, goal, percentage, chart or trend.
- **FR-019**: Every tile except monthly revenue MUST have, in the new look: a loading placeholder that keeps the tile's size steady; its "nothing here" line; and its error line with a "retry" button that reloads that tile only. Tiles load and fail independently, as today. The page's own loading screen MUST be placeholders in the shape of layout A.
- **FR-020**: The dashboard MUST NOT use entrance animations or counting numbers. A tile with many rows MUST keep every row reachable without making the rest of the page unreachable (it may scroll inside or grow; planning decides per tile following today's behaviour).

**Treatment types — page and list**

- **FR-021**: The page MUST follow the mockup: soft grey ground; the heading with a one-line description of what a treatment type holds and that the colour is what the calendar shows; the "add treatment type" button at the heading's end; below, the filter All / Active / Inactive with a count on each, using the segmented control. The "clinic settings" label and "showing X of Y" are not kept.
- **FR-022**: The list MUST be a white table card with the columns treatment (a square in the type's tint and the name), duration ("N minutes"), price (₪, "—" when none), status (the switch and the word "active" / "inactive") and Edit. Under All, active types come first; inactive rows are quieter. The colour's name line is not kept.
- **FR-023**: The switch MUST make a type active or inactive exactly as today, be usable by keyboard and touch, say "activate / deactivate" with the type's name to screen readers, show its state by position and by the word next to it (not by colour alone), and be unavailable while its change is being saved. If the change fails, the switch MUST show the real state and an error toast (015) MUST say the change was not saved (today the failure is silent).
- **FR-024**: Filtering MUST behave as today. The empty state (an icon, today's two lines and the "add" button) MUST appear when there are no types or none match the filter, as today. Loading MUST show placeholder rows; a load failure MUST show today's message in the new look.
- **FR-024a**: A price with agorot MUST be shown without rounding: the dialog opens ₪280.50 as "280.5", so saving an untouched type keeps the stored price, and the list writes "₪280.50". Whole-shekel prices look as today (owner, 2026-12-13).

**Treatment types — dialog and colour picker**

- **FR-025**: Add and Edit MUST open in the 015 / 016 dialog frame with the title "edit treatment type" or "add treatment type", a close button, the fields name, duration (minutes) and default price (₪) with duration and price side by side, the colour picker, the preview, and a footer with Cancel and Save. The dialog's small label, description and bottom note are not kept.
- **FR-026**: Fields, validation rules and their messages MUST stay as today (name required; duration a whole number above zero; price empty or zero and above). Field errors are shown at their field with 015's blocks after the first save attempt; a refusal from the server keeps the dialog open and shows the error in it. While saving, Save shows that it is working and neither button can be used.
- **FR-027**: The colour picker MUST offer the eight Plum & Crimson swatches of 015's design language, each drawn as its soft tint with sample letters, and mark the chosen one with a check mark and a ring. Below them a labelled field MUST accept a six-digit colour code, with the square that opens the device's colour chooser. Choosing a swatch stores that swatch's colour; a custom colour is stored as entered. A new type starts with the first swatch.
- **FR-028**: Colours already saved MUST be kept untouched. A type whose saved colour is not one of the eight MUST open with no swatch marked and its code in the custom field, and MUST keep that colour unless the practitioner changes it. Everywhere this feature shows a treatment's colour (the list's square, the treatment badge, the mix, the preview) it is shown as a soft tint with dark text by 015's rule.
- **FR-029**: The preview MUST show one appointment block exactly as the calendar draws it (016): a neutral placeholder for the patient's name, the treatment's name (or a placeholder while empty), and — as the calendar does for blocks of 30 minutes or more — a time range as long as the duration and a status dot, on the chosen colour's tint. Shorter durations (and a new type before a duration is typed) are drawn in the calendar's short form, without time and dot (owner, 2026-12-13). It updates as the name, duration or colour changes. It MUST NOT show an invented person, a room or a price.
- **FR-030**: The dialog MUST close with Cancel, the close button, Escape and a click outside, saving nothing, and return the focus to the control that opened it. After a successful save it closes and the list shows the result.

**Phone**

- **FR-031**: Up to the phone breakpoint the dashboard MUST be one column in this order: heading; the two quick actions side by side with "new appointment" first; today's appointments; needs attention; the two number tiles side by side; treatment mix; follow-ups; birthdays; recent activity; monthly revenue. Rows show no initials; in today's appointments the treatment badge sits under the name and the status is a dot with an accessible name.
- **FR-032**: Up to the phone breakpoint the treatment-types page MUST show the heading with a short description, a full-width "add" button, the full-width filter, and a row per type with the tint square, the name, "duration · price" (and "inactive" when it is), the switch and an Edit icon button with an accessible name.
- **FR-033**: Up to the phone breakpoint Add and Edit MUST open as the full-screen sheet (016) with a close button, the title and Save at the top; the swatches in two rows of four; no footer. Save MUST stay reachable while the on-screen keyboard is open.
- **FR-034**: Every phone touch target MUST be at least 44px where the mockup does not draw it smaller. The header on phones stays as 015 delivered it.

**Language, direction, sizes, accessibility**

- **FR-035**: Hebrew is the default and is designed first. Both pages and the dialog MUST read right to left in Hebrew and be the mirror in English, including the side of the side column and button order. Times, phone numbers, prices and colour codes inside Hebrew text MUST display in the correct order.
- **FR-036**: The pages MUST have no sideways page scrolling from 360px to wide screens, and every action MUST be reachable at every width.
- **FR-037**: Text and controls MUST meet WCAG 2.1 AA contrast (4.5:1 text, 3:1 large text and focus indicators), including text on treatment tints, badges, the warning count and the quieter inactive rows. Resting edges of fields follow the mockup as decided in 015 (D5). Status, the active state and a treatment's share are never shown by colour alone.
- **FR-038**: Every interactive element MUST be reachable by keyboard with a visible focus ring. The dialog and the sheet MUST take focus when opened, keep it inside, return it when closed, and close with Escape. The swatches MUST be one labelled choice operable by keyboard, each with an accessible name. Each page keeps one main heading and a logical heading order; each tile is a named region; accessible names are kept or improved, never removed.
- **FR-039**: Motion MUST be limited to short functional transitions (the dialog, the switch, loading placeholders) and disabled for people who ask their device to reduce motion.
- **FR-040**: The browser tab titles of the two pages MUST be in the page's language (today both are in English).

**Stability and clean-up**

- **FR-041**: Every existing test hook on the dashboard (`dashboard-page`, `dashboard-hero`, `dashboard-grid`, `qa-new-appointment`, `qa-add-patient`, `agenda-tile`, `agenda-empty`, `agenda-error`, `agenda-retry`, `agenda-skeleton`, `kpi-tile-…`, `kpi-error-…`, `kpi-retry-…`, `kpi-skeleton`, `treatment-mix-skeleton`, `action-items-tile`, `action-items-empty`, `action-items-skeleton`, `followups-tile`, `followups-empty`, `followups-skeleton`, `birthdays-tile`, `birthdays-empty`, `birthdays-skeleton`, `activity-tile`, `activity-empty`, `activity-error`, `activity-retry`, `activity-skeleton`) MUST be kept on the element that plays the same role. The treatment-types page and dialog have no hooks today; their elements get new hooks. No existing hook is renamed or removed.
- **FR-042**: Existing automated checks that assert the old look itself or the old layout (for example checks that the legacy colour names exist, the old tile order, the entrance animation) will no longer hold. They MUST be listed during planning. What test work is done, and when, is agreed with the owner before any test is written or run.
- **FR-043**: Each Heartwood style rule, component and helper used only by these two areas MUST be deleted in this feature, including the chart pieces, the sample-data module, the English-only duration helpers and the pieces found unused. Because these are the last Heartwood screens on `dev`, the Heartwood colours, the legacy style files and the typefaces only they use MUST be deleted as well (015 FR-043); the list is established in planning, which also checks what the not-yet-merged AI assistant (013) still needs and reports it to the owner before anything it depends on is removed. Owner (2026-12-13): delete fully; 013 is restyled when merged.
- **FR-044**: 018 MUST deliver the tests feature 010 left unwritten (010 tasks T-022 to T-025), for the redesigned screens (owner, 2026-12-13): unit tests of the price helpers and of the new duration logic (the English-only duration helpers are deleted instead of tested, owner 2026-12-13); tests of the colour picker's code handling and swatch choice and of the dialog's validation, written for the new picker and dialog; a browser test of the page's flows (the list from the server, the three filters, add, edit, the switch, the empty state); and the final gates. No snapshot tests. When they pass, 010's tasks T-022 to T-025 MUST be marked as replaced by 018. Each test is agreed with the owner before it is written or run.

### Key Entities

- **Treatment type** (existing, unchanged): name, default duration in minutes, default price (optional), colour (a colour code), active or inactive.
- **Appointment** (existing, unchanged): patient, treatment type, start, end, status.
- **Patient** (existing, unchanged): full name, phone, date of birth.
- **Clinical note / treatment summary** (existing, unchanged).
- **Dashboard figures** (derived for display, never stored): today's appointments and which of them is next, this week's and this month's counts, the number of patients, this month's mix by treatment type, items needing attention, follow-ups, birthdays, recent activity.
- **Swatch set**: the eight Plum & Crimson treatment colours defined by 015's design language; each has the colour that is stored and the tint that is shown.
- **Tint rule** (015): turns any stored colour into a soft ground with dark, readable text.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: On the two pages and the dialog, in both languages, a visual review finds zero elements in the Heartwood look (its colours, typefaces, shapes), and the owner confirms each matches the approved mockup (layout A).
- **SC-002**: 100% of the flows listed in "What exists today" complete with the same result in no more steps than before, apart from the changes listed in FR-002a; the change contains zero backend, database or stored-data changes.
- **SC-003**: The dashboard and the product contain zero invented figures: the monthly-revenue tile shows no amount, goal, percentage or chart, and no sample names, lists or numbers remain in the product for the dashboard.
- **SC-004**: For a test clinic, every number and list on the dashboard equals what the same clinic showed before the redesign, and each of the eight data tiles shows its loading, empty and error-with-retry state correctly when forced.
- **SC-004a**: From a "needs attention" row the practitioner reaches the appointment's details, or the patient's treatments, in one action in 100% of cases; and for a test set of days (appointments all in the future, some passed, all passed, none) the "next appointment" label is on the right row or absent in 100% of cases.
- **SC-005**: 100% of treatment types saved before this feature keep their stored colour, and each is shown as a readable soft tint in the list, the mix, the badges and the calendar.
- **SC-006**: A practitioner can add a treatment type with a colour of their choice in under one minute, and sees the calendar preview change within a moment of each change.
- **SC-007**: At 360, 768, 1024, 1440 and 1920px wide, in both languages, there is no sideways page scrolling and every action is reachable.
- **SC-008**: A contrast audit of the two pages and the dialog in both languages reports zero WCAG 2.1 AA failures, including the eight swatches, a sample of old and custom colours, and inactive rows; a keyboard-only walk-through reaches and operates 100% of the controls with a visible focus ring.
- **SC-009**: 100% of the test hooks that existed on the dashboard before this feature exist after it on elements playing the same role (before / after inventory).
- **SC-010**: The pages are not slower than before: on the same device and connection, the dashboard with its tiles and the treatment-types list appear in no more time than before the redesign, within a 10% tolerance on development timings.
- **SC-011**: After this feature a search of the `dev` product finds zero screens, components or style rules in the Heartwood look, apart from anything listed for the owner as still needed by the AI assistant.
- **SC-012**: Feature 010's four unwritten test tasks are covered by tests that pass on the redesigned screens and are marked as replaced by 018.

## Assumptions

- 015, 016 and 017 are merged to `dev`, so their tokens, tint rule, toasts, dialog frame, full-screen phone sheet, segmented control, table, avatar, badges, skeletons and the new-appointment dialog are available.
- The phone breakpoint is the one the app uses for the calendar and the patients pages (640px).
- The eight swatches and the colour each one stores are the ones 015 defined for the treatment tints; this feature adds no new colours to the design language.
- The dashboard keeps today's way of loading: each tile asks for its own data and shows its own state; the page does not wait for all of them.
- Apart from the two "needs attention" buttons (FR-014), rows on the dashboard stay as they are today in what they do when pressed: they are not turned into links.
- Opening an appointment's details from the dashboard and opening the patient's page at its treatments are changes in the web app only. If planning finds that either cannot be done without a server change, it stops and shows the owner the gap before choosing anything else.
- The treatment-types empty state stays the same for "no types yet" and "no match for this filter", as today.
- No success toast is added after saving a treatment type; the dialog closes and the list shows the result, as today.
- The error toast after a failed switch change (FR-023) is the one addition made without a mockup drawing, because a switch that silently does nothing looks broken; it is for the owner to confirm with the spec.
- Whether the project's constitution and guidance are reworded once no Heartwood screen remains is the owner's call after this feature.
- The owner is asked before any test is written or run. The `dev` branch's browser checks already have failures unrelated to this work; they are not a measure of this feature.
- How the screens are built follows the constitution (Tailwind utilities mapped to Plum & Crimson tokens, one component per file, no inline styles except where a dynamic treatment colour requires it, no new CSS Modules, client-side data fetching, pure logic in the shared utilities with unit tests) and is decided in planning.

## Out of Scope

- New kinds of "needs attention" items (for example "did not arrive and has no follow-up appointment") and new kinds of recent activity (for example "appointment completed", "appointment booked"): the mockup draws them as demo content; the product does not produce them.
- Working revenue, receipts or any money figure on the dashboard.
- Layout B of the dashboard; choosing, hiding or reordering tiles.
- Deleting a treatment type, reordering types, or any new treatment-type field.
- Changing any stored colour; converting old colours to the new swatches.
- Any backend, database or stored-data change.
- Counting "active" patients by recent treatment, and changing after how long a patient appears under follow-ups (both stay as today; owner, 2026-12-13).
- The AI assistant (after 013); dark mode.
- Changes to the header (015), the calendar and its dialogs (016) or the patients pages (017), apart from opening them from the dashboard as today.
