# Feature Specification: Calendar Redesign — Plum & Crimson Calendar, Appointment Dialogs and Month View

**Feature Branch**: `016-calendar-redesign`

**Created**: 2026-12-08

**Status**: Approved (owner, 2026-12-08). Ready for planning.

**Input**: User description: "Calendar redesign: move the calendar page and the appointment dialogs from the deprecated Heartwood look to Plum & Crimson, following the approved app mockup and the owner decisions recorded in specs/015-app-redesign/spec.md. Visual restyle per the mockup; a new Month view next to Day and Week is the one new behaviour. Appointment block shows patient and treatment, plus time range and status dot when the appointment lasts at least 30 minutes. The week stays 7 days; the phone keeps its 3-day columns and agenda list (one phone view switch: Day, 3 days, List, Month). Restyle the calendar library, never replace it. No homepage-decoration cards. All of today's behaviour stays (drag/drop, resize, recurrence, status changes, double-booking checks, inline new patient). Anything the mockup shows that does not exist yet gets a 'coming soon' placeholder, never invented data. Hebrew/RTL and English, phone to wide desktop. Depends on 015."

## Depends on

- **015-app-redesign (app redesign foundation)**: merged (`master`, pull request 93). It provides the Plum & Crimson app tokens (meaning colours, the five appointment-status colours, the eight treatment tints, sizes, radii, shadows), the treatment-tint rule (any saved treatment colour shown as a soft tint with dark text), the 78px header, toasts, and the shared building blocks in the app's UI library (button, text field, card, inline message, error tooltip, spinner, icon, "coming soon" placeholder). This feature uses them and does not redefine them. 015's spec records the owner decisions for this feature ("Decisions recorded for the follow-up features → Calendar feature"); they are carried in below and are not re-asked.

## How this feature fits the redesign

The owner split the app redesign into a foundation (015) followed by one feature per area (015 spec, "How the redesign is delivered"). This is the first area feature: the calendar. The patients pages and the dashboard with treatment types follow in their own features and keep the Heartwood look until then.

## Reference Material

- **Approved app mockup (owner, 2026-12-06)**: `apps/web/.impeccable/mocks/round5/app-mockups.html`, screens "לוח שנה" (calendar: Week, Day and Month at desktop width), "דיאלוג תור" (new appointment and appointment details dialogs) and "טלפון" (phone: the calendar in Day, 3 days, List and Month, the full-screen new appointment and the details bottom sheet). The dark bar, dashed note strips and captions are mockup tooling, not design. Mockup content (names, times, counts) is fictional demo data and is never shipped.
- **Owner decisions for the calendar** (015 spec, Clarifications 2026-12-06 and "Decisions recorded for the follow-up features"):
  - The calendar follows the approved mockup, which follows the homepage's hero calendar image.
  - A Month view is added next to Day and Week: the one exception to "visual only" in this feature.
  - Appointment block: patient name and treatment; the time range and status dot are also shown when the appointment lasts at least 30 minutes; for shorter appointments they are hidden.
  - The week stays seven days. The phone's three-day columns and agenda list stay.
  - The calendar library is restyled. If the look cannot be reached, work stops and the gap is shown to the owner; replacement only with the owner's approval.
  - The hero image's floating "coming up next" and "WhatsApp reminder" cards are homepage decoration and are not added.
  - Phone (approved as drawn): one view switch (Day, 3 days, List, Month); new appointment opens full-screen with Save at the top; appointment details open as a bottom sheet; a floating new-appointment button.
  - Standing rule: whatever the design shows that does not exist yet gets a "coming soon" placeholder, with no fields and no invented data.
- **Design language and building blocks**: `specs/015-app-redesign/plan.md` and `specs/015-app-redesign/data-model.md` (tokens §1, treatment-tint rule §2, building blocks §3).
- **Wherever this specification and the mockup disagree, this specification wins.**

## What exists today (and stays)

The calendar page and its dialogs today, all in the Heartwood look:

- **Views (computer and tablet)**: Week (seven columns, Sunday first) and Day, switched with a two-part control. The Day view on a computer also shows a "Day at a glance" side panel: the day's visit count and a list of its appointments, each of which opens the appointment.
- **Views (phone, up to 640px wide)**: Day (the default on phones) and Week; in Week a second switch chooses between a List (the week's days, each with its appointments or "no appointments") and Columns (a three-day grid).
- **Toolbar**: the range title (with the weekday in Day view) and a small subtitle ("Today", "This week" or the month and year), Previous and Next, a "Today" button that is highlighted while the range contains today, the view switch, and a round "+" button that opens a new appointment at the current time.
- **Grid**: hourly rows with 15-minute snapping, opens scrolled to the current time; a current-time line with a time label; overlapping appointments side by side; when too many overlap, a "+N more" link opens a small list (on phones at most two side by side).
- **Appointment block**: tinted with the treatment type's colour; patient name, treatment name, time range and a status dot, with smaller blocks dropping lines; cancelled appointments are muted and struck through.
- **Creating**: select a time range on the grid (the selection gives the start and duration) or press "+". The dialog has: patient (search picker, with "create new patient" which swaps the dialog to a short new-patient form and returns with the new patient selected), treatment type (choosing it fills the default duration), start date and time, duration in minutes, notes, and "Repeat weekly" (twelve weekly occurrences; new appointments only).
- **Opening**: clicking a block (or a List or side-panel item) opens the details dialog: patient (with a link to the patient's page), treatment type with its colour, date, time range, duration, status and notes; an Edit button.
- **Editing**: the edit dialog has the same fields (without "Repeat weekly"), the status control (Scheduled, Confirmed, Completed, Cancelled, No-show, current one marked) and Delete (no confirmation step today).
- **Moving and resizing**: drag a block to another time or day; drag its edge to change the duration. If the server refuses, the block snaps back.
- **Double-booking check**: the server refuses a new, moved, resized or edited appointment that overlaps another, and refuses a weekly series if any occurrence overlaps. Today the refusal reaches the user only as a block snapping back; a refused save in a dialog leaves the dialog open with no message.
- **Where the dialogs are also used**: the new-appointment dialog is also opened from the dashboard's quick action.
- **Automated checks**: the calendar's existing browser specs (toolbar, grid, appointment block, List/Columns, Day at a glance, rendering, the appointment lifecycle, booking for a new and an existing patient) and their test hooks.

## Clarifications

### Session 2026-12-08 (decisions carried in from 015, not re-asked)

- Month view added; appointment-block rule (30 minutes); week stays seven days; phone keeps three-day columns and List; library restyled, not replaced; no homepage-decoration cards; phone switch, full-screen new appointment, bottom-sheet details, floating button — all as recorded in 015 (see Reference Material).
- Q: May appointments be dragged to another day in Month view? → A: Yes, on tablets and computers: the time of day is kept, with the same overlap check and snap-back as Week and Day. Not on phones, where Month shows dots only (FR-018).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - The week and day calendar in the new look (Priority: P1)

A practitioner opens the calendar and sees the same week and day they use all day, now in the Plum & Crimson look of the rest of the app: a white calendar surface on the soft grey page, the toolbar with title, Previous, Next, Today, the Day / Week / Month switch and a "New appointment" button, appointment blocks as soft treatment tints, today's column marked, and the current-time line.

**Why this priority**: The calendar is the screen the practitioner uses most. It is the last main screen still in the old look under the new header, and the homepage advertises exactly this calendar.

**Independent Test**: Open the calendar in Week and Day view in Hebrew and English with a week that contains appointments of several treatment types, lengths and statuses; compare with the approved mockup; check that no Heartwood colour, typeface or shape remains.

**Acceptance Scenarios**:

1. **Given** a signed-in practitioner, **When** they open the calendar on a computer, **Then** the Week view shows seven day columns (Sunday first in Hebrew), the toolbar and the grid in the look of the approved mockup, scrolled to the current time.
2. **Given** an appointment of 45 minutes or more, **When** it is shown in Week or Day view, **Then** its block shows the patient name, the treatment name, the time range and the status dot, on the soft tint of its treatment colour.
3. **Given** an appointment of 30 to 44 minutes, **When** it is shown, **Then** its block shows the patient name, the time range and the status dot, the treatment being shown by the block's tint (and by name where there is room).
4. **Given** an appointment shorter than 30 minutes, **When** it is shown, **Then** its block shows the patient name and the treatment name, without time range or status dot.
5. **Given** a cancelled appointment, **When** it is shown, **Then** it remains visibly different from active appointments (muted, name struck through), as today.
6. **Given** the Day view on a computer, **When** it is shown, **Then** the "Day at a glance" side panel is still there, in the new look, with the same content and behaviour.
7. **Given** any block, **When** it is read by a screen reader or hovered, **Then** the patient, treatment, time range and status are available even when the block is too small to show them all.

---

### User Story 2 - All of today's appointment work keeps working, in the new dialogs (Priority: P1)

The practitioner books, opens, edits, moves, resizes, recurs, changes the status of and deletes appointments exactly as before. The new-appointment and details dialogs look like the approved mockup.

**Why this priority**: A restyle that breaks booking would stop the clinic. Every flow must stay.

**Independent Test**: Walk every flow listed in "What exists today": create by selecting a range and by the button, create with a new patient, create a weekly series, open, edit, change status, delete, drag, resize, and try to double-book in each of these ways.

**Acceptance Scenarios**:

1. **Given** the calendar, **When** the practitioner selects a time range on the grid, **Then** the new-appointment dialog opens with that start and duration, as today.
2. **Given** the new-appointment dialog, **When** the practitioner picks a patient (or creates a new one from inside the dialog) and a treatment type, **Then** the default duration is filled, and saving creates the appointment, as today.
3. **Given** "Repeat weekly" is ticked, **When** the appointment is saved, **Then** twelve weekly occurrences are created, as today.
4. **Given** an appointment, **When** the practitioner opens it, **Then** the details dialog shows the patient (with the way to the patient's page), treatment, date, time range, duration, notes and status, plus Edit, in the mockup's layout.
5. **Given** the details dialog, **When** the practitioner chooses another status, **Then** the status changes as it does today from the edit dialog, and the calendar shows the new status.
6. **Given** the edit dialog, **When** the practitioner changes fields and saves, or deletes, **Then** the result is the same as today.
7. **Given** a block, **When** it is dragged to another time or day or its edge is dragged, **Then** the appointment moves or changes length as today; **When** the server refuses because of an overlap, **Then** the block returns to its place and an error message says the time overlaps another appointment.
8. **Given** a save in a dialog that the server refuses because of an overlap (single appointment or weekly series), **When** it happens, **Then** the dialog stays open with everything entered kept, and shows the refusal inside the dialog in the mockup's warning style; for a series, the message names the date of the clash when the server gives it.
9. **Given** the new-appointment dialog opened from the dashboard's quick action, **When** it is used, **Then** it works as before and appears in the new look over the dashboard (the dashboard keeps its old look until its own feature).

---

### User Story 3 - Month view (Priority: P2)

The practitioner switches to Month and sees the whole month: a seven-column grid, each day with its number, today marked, up to three appointments as small tinted chips (patient name and start time), and "+N more" when the day has more. Days from the neighbouring months are shown muted. On a phone, Month shows coloured dots per day and, below the grid, the list of the selected day's appointments (today by default).

**Why this priority**: It is the one new behaviour the owner asked for, and useful for planning ahead, but the clinic runs without it; Week and Day come first.

**Independent Test**: Switch to Month in both languages on a computer and a phone, in a month with busy, quiet and empty days; open appointments from the chips, "+N more" (which opens that day in Day view) and the phone's day list; move between months.

**Acceptance Scenarios**:

1. **Given** the calendar on a computer, **When** the practitioner chooses Month, **Then** the current month is shown with Sunday first in Hebrew, the month and year as the title, and Previous, Next and Today moving by month.
2. **Given** a day with more than three appointments, **When** it is shown in Month, **Then** three chips appear in start-time order followed by "+N more"; **When** "+N more" is chosen, **Then** that day opens in Day view, with all its appointments (owner decision O1, 2026-12-09).
3. **Given** a chip or a list item in Month, **When** it is chosen, **Then** the appointment's details open, as in the other views.
4. **Given** a day in Month, **When** the practitioner chooses its date number or its empty area, **Then** the calendar opens that day in Day view, where a time can be selected to book.
5. **Given** a phone, **When** Month is chosen, **Then** each day shows up to three coloured dots for its appointments' treatment types, today's date is marked, and the selected day's appointments are listed below the grid (time range, patient, treatment and duration, status dot); choosing another day changes the list; a day without appointments says so.
6. **Given** Month view on a tablet or computer, **When** the practitioner drags an appointment chip to another day, **Then** the appointment moves to that day at the same time of day, with the same overlap check, snap-back and message as in Week and Day; **Given** a phone, **Then** Month offers no dragging (it shows dots only).
7. **Given** Month view, **When** the data loads or the month changes, **Then** only stored appointments are shown; no counts, figures or sample content are invented.

---

### User Story 4 - The calendar on a phone (Priority: P2)

On a phone the practitioner uses one view switch (Day, 3 days, List, Month), a floating round button for a new appointment, a full-screen new-appointment screen with Save at the top, and the appointment details as a bottom sheet over the calendar.

**Why this priority**: Practitioners check and book between treatments on their phones; the owner approved the phone design as drawn.

**Independent Test**: At 360 and 390px wide, in both languages, use each phone view, book an appointment through the floating button with the on-screen keyboard open, open an appointment and change its status from the bottom sheet.

**Acceptance Scenarios**:

1. **Given** a phone, **When** the calendar opens, **Then** it shows the Day view (today's default), and one switch offers Day, 3 days, List and Month.
2. **Given** "3 days", **When** chosen, **Then** the three-day columns of today's "Columns" mode are shown; narrow blocks show the patient name first and drop the treatment name (shown by the tint) before the time range.
3. **Given** "List", **When** chosen, **Then** the List of today's phone Week mode is shown (the week's days, each with its appointments or "no appointments"), restyled as in the mockup.
4. **Given** the floating new-appointment button, **When** pressed, **Then** the new appointment opens full-screen with Close and the title at the top and Save at the top, so the on-screen keyboard never hides Save; all fields and flows of the dialog remain.
5. **Given** an appointment on a phone, **When** opened, **Then** its details appear as a bottom sheet over the calendar, with the status choices as large touch targets and the ways to the patient's page and to Edit.
6. **Given** a tablet or a computer, **When** the calendar is used, **Then** Day, Week and Month are offered and the dialogs are centred dialogs, as in the mockup.

---

### User Story 5 - Hebrew and English, every width, keyboard and contrast (Priority: P1)

Everything above works right to left in Hebrew and mirrored in English, from 360px to wide desktops, by keyboard, with readable contrast.

**Why this priority**: Right-to-left is first-class for the product, and a pastel palette fails contrast easily.

**Independent Test**: Walk the calendar's views and dialogs in both languages at 360, 768, 1024, 1440 and 1920px, once with the keyboard only, and run a contrast audit.

**Acceptance Scenarios**:

1. **Given** Hebrew, **When** any view or dialog is shown, **Then** day order, Previous / Next arrows, text and the dialogs' button order run right to left; **Given** English, **Then** it is the mirror.
2. **Given** any width from 360px up, **When** the calendar is used, **Then** there is no sideways page scrolling, the calendar fills the space under the 78px header, and every action is reachable.
3. **Given** the keyboard only, **When** the calendar is used, **Then** the toolbar, view switch, every appointment block, chip and list item, "+N more", and every control of the dialogs and the bottom sheet are reachable in a logical order with a visible focus ring; dialogs take and return focus and close with Escape.
4. **Given** any text, block text or control, **When** its contrast is measured, **Then** it meets WCAG 2.1 AA, including text on every treatment tint.

---

### Edge Cases

- A treatment type with a colour saved before 015 (any colour code): shown with the 015 tint rule, readable; an appointment whose treatment type has no colour or an invalid one: the neutral tint.
- A very long patient name or treatment name: cut with an ellipsis inside the block or chip, the full text still available on hover and to screen readers; never overflowing the block.
- Many overlapping appointments in one slot, on a computer and on a phone: "+N more" stays usable.
- An appointment that crosses midnight, or very short (5–15 minutes): readable, and the 30-minute rule still applies.
- A month with six week rows, and a month whose first or last week contains days of the neighbouring months.
- A day in Month with more appointments than fit, on a narrow desktop window.
- An empty week, day or month: the grid is shown without placeholder content; the List and the phone's Month day list say "no appointments".
- The appointments fail to load or load slowly: the page keeps its layout; the loading state is in the new look.
- English labels are longer than Hebrew (toolbar, view switch, dialog buttons): nothing overlaps or is cut at 768–1280px.
- The on-screen keyboard is open in the full-screen new appointment on a phone; the short new-patient form inside it.
- A save refused for an overlap in a weekly series where the clash is weeks ahead.
- Switching between Day, Week and Month keeps the date the practitioner was looking at in view.
- Reduced-motion preference: sheets, dialogs and view changes do not animate beyond an instant change.
- The Rubik typeface fails to load: the calendar stays readable in the fallback typeface.
- A toast or the header's menus open over the calendar: readable and above it.

## Requirements _(mandatory)_

### Functional Requirements

**Scope and limits**

- **FR-001**: The calendar page (toolbar, view switch, Day, Week, Month, 3 days, List, the "Day at a glance" panel, the "+N more" list, the current-time line, loading state) and the appointment dialogs (new, details, edit, the short new-patient form shown inside the new-appointment dialog, the phone's full-screen new appointment and details bottom sheet) MUST be in the Plum & Crimson look in both languages, matching the approved mockup.
- **FR-002**: This feature MUST be a visual and interface redesign plus the Month view. Every action, flow, rule and message available on the calendar today MUST remain available and behave the same: selecting a range to book, the new-appointment button, patient search and new patient from the dialog, the default duration from the treatment type, weekly recurrence, opening, editing, deleting, changing status, dragging, resizing, snap-back when refused, the double-booking checks, the link to the patient's page, the Day at a glance panel, the phone's three-day columns and List. No backend, database or stored-data change is made.
- **FR-003**: The only additions are: the Month view, including dragging an appointment to another day on tablets and computers (FR-015 to FR-019); the phone's single view switch, floating new-appointment button, full-screen new appointment and details bottom sheet (FR-020 to FR-023); changing the status from the details dialog (FR-011); and showing the server's overlap refusal to the user (FR-013).
- **FR-004**: The calendar library MUST be restyled, not replaced. If part of the approved look cannot be reached with it, work on that part stops and the gap is shown to the owner; replacement happens only with the owner's approval.
- **FR-005**: The floating "coming up next" and "WhatsApp reminder" cards of the homepage image MUST NOT be added.
- **FR-006**: Anything the design shows that the product cannot back with stored data MUST appear as the shared "coming soon" placeholder (015) with no fields and no invented data, or not at all. Demo content of the mockup (names, counts, times) MUST never be shipped.
- **FR-007**: No screen or component may mix the two design systems. When the calendar moves, all of it moves, including its menus, messages, empty, loading and error states. The new-appointment dialog, when opened from the dashboard (still in the old look until its own feature), MUST appear in the new look, as 015's toasts and menus do over pages not yet moved. The patients pages, the dashboard and the treatment-types page MUST keep their look.

**Calendar look**

- **FR-008**: The calendar MUST follow the approved mockup: soft grey page ground with the calendar on a white rounded surface with hairline borders; the toolbar with the title, Previous / Next, Today, the view switch and the primary "New appointment" button in the app's action colour; day headers with weekday and date; today's header and column marked with the selected-item ground; hourly lines; the current-time line in crimson; the Rubik typeface.
- **FR-009**: Appointment blocks, Month chips, phone Month dots, List rows and the treatment marks in the dialogs MUST use the 015 treatment-tint rule (soft tint ground with dark text of the same hue; neutral tint for a missing or invalid colour). Status dots MUST use the 015 appointment-status colours and never be the only signal: the status is also named in the block's accessible name, the details and the List.
- **FR-010**: The appointment block MUST follow the owner's rule. The patient name is always shown. Appointments shorter than 30 minutes show the patient name and treatment name only. Appointments of 30 minutes or more also show the time range and status dot. When a block has too little room for everything (for example the one-line 30–44-minute block at the default hour height, or narrow phone columns), content gives way in this order, as the approved mockup draws it: first the treatment name (the tint still shows the treatment), then the time range; the patient name never gives way. Every block's accessible name and hover text carry patient, treatment, time range and status.

**Dialogs**

- **FR-011**: The details dialog MUST show, as the mockup draws it, the patient's initials and name with the treatment and duration below, then date, time range and notes ("no notes" when empty), the status as a choice of the five statuses with the current one marked, a way to the patient's page and Edit. Choosing a status in it MUST change the status exactly as the edit dialog's status control does today (same transitions, same result, same test hooks on the controls playing that role).
- **FR-012**: The new-appointment and edit dialogs MUST keep every field, default, validation and action they have today (FR-002), laid out as in the mockup (patient, treatment type with its colour mark, date, time, duration in minutes, notes marked optional, "Repeat weekly" on new appointments only; Delete on edit). Validation errors are shown with the 015 building blocks. Delete keeps today's behaviour.
- **FR-013**: When the server refuses a save because of an overlap, the dialog MUST stay open with all entries kept and show the refusal inside it as a warning message in the mockup's style; for a weekly series, the message names the date of the clash when the server provides it. When a drag or resize is refused, the block MUST return to its place and an error toast (015) MUST say that the time overlaps another appointment. Other save failures MUST also be shown, not silently ignored.
- **FR-014**: Dialogs MUST trap focus while open, return focus to the element that opened them, close with Escape and with their Close button, and keep the page behind them from scrolling.

**Month view**

- **FR-015**: The view switch on tablets and computers MUST offer Day, Week and Month. Month shows the whole month as a seven-column grid starting on the same weekday as Week, with weekday names, each day's number, days of the neighbouring months muted, and today marked as in the mockup.
- **FR-016**: Each Month day MUST show up to three of its appointments as tinted chips in start-time order (patient name and start time), and "+N more" when it has more; "+N more" opens that day in Day view, where all its appointments are shown and reachable by keyboard (owner decision O1, 2026-12-09). Cancelled appointments are shown muted, as in the other views.
- **FR-017**: Choosing a chip or a list item MUST open the appointment's details. Choosing a day's number or empty area MUST open that date in Day view.
- **FR-018**: On tablets and computers, an appointment chip in Month view MUST be movable by dragging it to another day: the appointment keeps its time of day and duration, and the move goes through the same overlap check, snap-back and error message as dragging in Week and Day (FR-013). Month chips are not resized. On phones, Month view offers no dragging (owner, 2026-12-08).
- **FR-019**: Previous, Next and Today MUST move by one month in Month view; the title shows the month and year. Month shows only stored appointments of the visible days, fetched the same way as the other views.

**Phone**

- **FR-020**: Up to the phone breakpoint used today, the calendar MUST offer one view switch with Day, 3 days, List and Month, replacing today's two-step Day / Week plus List / Columns switches. Day stays the default on phones. "3 days" is today's three-day columns and "List" is today's week list, restyled.
- **FR-021**: On phones, Month MUST show coloured dots per day (up to three, by treatment tint), today marked, and below the grid the selected day's appointments as tinted rows (start and end time, patient, treatment and duration, status dot); today is selected first.
- **FR-022**: On phones, a floating round button MUST open the new appointment, full-screen, with Close, the title and Save at the top. The appointment details MUST open as a bottom sheet over the calendar, with status choices of at least 36px height and the ways to the patient's page and Edit. Every phone touch target is at least 44px where the mockup does not draw it smaller.
- **FR-023**: The header on phones stays as 015 delivered it; no patient search or notification bell is added to it.

**Language, direction, sizes, accessibility**

- **FR-024**: Hebrew is the default and is designed first. Every view and dialog MUST read right to left in Hebrew and be the mirror in English, including the order of days, arrows, the side the "Day at a glance" panel sits on and the order of dialog buttons.
- **FR-025**: The calendar MUST fill the height under the 78px header with no page scrolling on tablets and computers (the grid scrolls inside), and MUST have no sideways page scrolling from 360px to wide screens.
- **FR-026**: Existing wording MUST NOT change (for example the calendar's "new appointment" label keeps its present Hebrew word, even where the mockup uses another). New texts (the Month and "3 days" labels, the overlap messages, new accessible labels) MUST exist in both languages; the owner approves the Hebrew and English on the finished page. Nothing ships with wording the owner has not approved.
- **FR-027**: Text and controls MUST meet WCAG 2.1 AA contrast (4.5:1 text, 3:1 large text and focus indicators), including all text on treatment tints and on today's column. Every interactive element MUST be reachable by keyboard with a visible focus ring. Each page keeps one main heading.
- **FR-028**: Motion MUST be limited to short functional transitions (dialogs, sheets, the "+N more" list) and disabled for visitors who ask their device to reduce motion.

**Stability and clean-up**

- **FR-029**: Every existing test hook (`data-cy` and `data-testid`) on the calendar and the appointment dialogs MUST be kept on the element that plays the same role. Hooks of controls that are merged (today's separate List / Columns switch into the phone view switch) MUST be kept on the option that plays that role. New elements get new hooks; no hook is renamed or removed.
- **FR-030**: Existing automated checks that assert the old look itself (Heartwood class names, the old block structure, the two-step phone switch) will no longer hold. They MUST be listed during planning. What test work is done, and when, is agreed with the owner before any test is written or run.
- **FR-031**: Each old style file, style rule, colour alias and component used only by the calendar and the appointment dialogs MUST be deleted in this feature (for example the Heartwood calendar library stylesheet rules and the legacy header-height alias 015 kept for the calendar); the list is established in planning. Heartwood items still used by the patients pages, the dashboard or the treatment-types page MUST stay.

### Key Entities

- **Appointment** (existing, unchanged): patient, treatment type, start, end, status (Scheduled, Confirmed, Completed, Cancelled, No-show), notes, optional weekly series.
- **Treatment type** (existing, unchanged): name, default duration, saved colour; displayed through the 015 tint rule.
- **Calendar view**: Day, Week, Month (tablet and computer); Day, 3 days, List, Month (phone). A display state, not stored.
- **Appointment block / Month chip / phone Month dot / List row**: the four ways an appointment is drawn, all following FR-009 and FR-010.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: On every calendar view and dialog, in both languages, a visual review finds zero elements in the Heartwood look (its colours, typefaces, shapes), and the owner confirms each matches the approved mockup.
- **SC-002**: 100% of the calendar flows listed in "What exists today" complete with the same result in no more steps than before, with zero backend, database or stored-data changes.
- **SC-003**: In a test week containing appointments of 20, 30, 45 and 60 minutes, 100% of blocks follow FR-010: patient name in every block; time range and status dot in every block of 30 minutes or more that has room for them (no side-by-side overlap, 1280px wide or more), and in none shorter; narrower blocks give way in FR-010's order.
- **SC-004**: A practitioner can switch to Month, see which days are busy, and open any appointment of the shown month in at most three actions from the Month view.
- **SC-005**: 100% of overlap refusals (dialog save, weekly series, drag, resize) show a message to the user; zero refusals are silent.
- **SC-006**: At 360, 768, 1024, 1440 and 1920px wide, in both languages, there is no sideways page scrolling, the calendar fills the space under the header, and every action is reachable.
- **SC-007**: A contrast audit of every view and dialog in both languages reports zero WCAG 2.1 AA failures, and a keyboard-only walk-through reaches and operates 100% of the controls with a visible focus ring.
- **SC-008**: 100% of the test hooks that existed on the calendar and its dialogs before this feature exist after it on elements playing the same role (before / after inventory).
- **SC-009**: The calendar is not slower than before: on the same device and connection, the week with its appointments appears in no more time than before the redesign, within a 10% tolerance on development timings; Month appears within the same tolerance of Week.

## Assumptions

- 015 is merged before planning starts (it is merged to `master`; `dev` is to be updated from it), so its tokens, tint rule and building blocks are available.
- "Restyle the calendar library" includes using the same library's own month-grid module for Month view; that is not a replacement.
- The phone breakpoint stays where it is today (640px); tablets use the computer views and centred dialogs.
- The approved mockup draws no calendar element that lacks stored data, so no "coming soon" placeholder is expected on the calendar; if planning finds one, FR-006 applies.
- The "Day at a glance" panel is kept although the mockup does not draw it, because all of today's behaviour stays; it is restyled to match the mockup's cards and list rows.
- The toolbar's small subtitle ("Today", "This week", month and year) and the current-time label are kept as information and restyled; planning places them so the toolbar still matches the mockup.
- The 30–44-minute one-line block and the narrow phone columns follow the mockup's drawing of the owner's rule (FR-010); the treatment remains identifiable by the tint and is never lost to screen readers.
- Changing the status from the details dialog (mockup) replaces doing it from the edit dialog; the edit dialog keeps its fields and Delete. This removes a step, which FR-002 allows.
- Showing the overlap refusal (FR-013) is treated as fixing a silent failure the mockup already draws, not as a new feature.
- The short new-patient form inside the new-appointment dialog moves to the new look with the dialog; the new-patient page itself keeps its look until the Patients feature. How the shared form shows both looks is decided in planning.
- Dark mode, reminders, room or practitioner columns, online booking and any new appointment field are out of scope.
- The owner is asked before any test is written or run. The `dev` branch's browser checks already have failures unrelated to this work; they are not a measure of this feature.
- How the screens are built follows the constitution (Tailwind utilities mapped to Plum & Crimson tokens, one component per file, no inline styles except where a dynamic treatment colour requires it as today, no new CSS Modules, client-side data fetching) and is decided in planning.

## Out of Scope

- The patients pages, the dashboard and the treatment-types page (their own features), apart from the new-appointment dialog appearing in the new look over the dashboard.
- Any backend, database or stored-data change, including any change to the double-booking rule or the weekly recurrence (twelve weekly occurrences).
- A work-week (five or six days) view; the week stays seven days.
- Replacing the calendar library.
- The homepage image's floating cards.
- Remembering the chosen view between visits, filters by treatment type or status, printing, and calendar export.
- A confirmation step before Delete (not there today).
- Changes to existing wording, apart from new texts (FR-026).
