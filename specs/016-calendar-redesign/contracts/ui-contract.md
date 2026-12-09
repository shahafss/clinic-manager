# UI Contract: Calendar Redesign (016)

**Feature**: `016-calendar-redesign` | **Date**: 2026-12-08

What the calendar and the appointment dialogs promise to the practitioner, to the reviewer and to the browser specs. No API contract changes (FR-002): the endpoints, payloads, query keys and status codes stay as they are.

---

## 1. Route

| Route | Change |
|---|---|
| `/calendar`, `/en/calendar` | Same thin server `page.tsx` and `CalendarPageClient`; `loading.tsx` restyled. No new route. |

## 2. Views

### 2.1 Which views are offered

| Width | Switch options (in this order, start to end) | Default |
|---|---|---|
| ≤ 640px (phone) | Day, 3 days, List, Month | Day |
| ≥ 641px (tablet, computer) | Day, Week, Month | Week |

- Before the practitioner chooses, the default of the current width applies, also when the width changes (as today). After a choice: Week ↔ List across the breakpoint, 3 days → Week, Day and Month stay.
- Switching keeps the date in view. Choosing a day in Month (number or empty area, tablet / computer) opens Day view on that date.
- Previous / Next move by the view's span (day, 3 days, week, month); Today returns to the span containing today.

### 2.2 Toolbar

| Element | Tablet / computer | Phone |
|---|---|---|
| Title (`h1`, the page's only one) | range: week "29 Nov – 5 Dec 2026" style (FullCalendar's title), Day "weekday, date" (as today), Month "month year" | same, 18px |
| Subtitle | "Today" (Day containing today), "This week" (Week containing today), "This month" (Month containing today, new), month and year otherwise; nothing in Month when it does not contain today | same |
| Previous, Next | icon buttons with `aria-label` (`calendar.previous`, `calendar.next`); glyph points to the reading direction | same |
| Today | secondary button; `data-in-range="true"` and the selected look while the range contains today | small secondary button in the title row |
| View switch | `SegmentedControl` labelled `calendar.viewSwitchLabel`; options are buttons with `aria-pressed` | full-width second row, 36px |
| New appointment | primary button with plus icon and `calendar.newAppointment` | floating round button (FAB), `aria-label` `calendar.newAppointment` |

The toolbar wraps into two rows below about 1100px; nothing overlaps or is cut in either language from 641px to 1280px.

### 2.3 Grid (Day, Week, 3 days)

- Hour rows 64px (phones 88px, T063), 15-minute snapping, opens scrolled to the current time (as today).
- Today's header and column marked; current-time line in crimson with its time label in the gutter (as today).
- Selecting a range opens the new-appointment dialog with that start and duration (as today).
- Overlapping appointments side by side; "+N more" when too many overlap (at most two side by side on phones, as today), opening FullCalendar's list popover.
- Dragging a block moves it; dragging its end edge resizes it; a refusal snaps it back and shows an error toast (§6).

### 2.4 Appointment block

| Duration | Shows |
|---|---|
| < 30 min | patient name, treatment name (one line) |
| 30–44 min | patient name, treatment name, time range, status dot (one line) |
| ≥ 45 min | patient name; then treatment · time range, status dot |

When narrow, the treatment name gives way first, then the time range; the patient name never does. Ground = treatment tint, text = its dark pair (015 rule); unknown colour = neutral tint. Cancelled: muted ground and text, name struck through, `data-status="CANCELLED"`. Every block's focusable FullCalendar element has an accessible name and hover text (`title`) with patient, treatment, time range and status, kept current on every render, and opens the details with Enter.

### 2.5 Month (tablet / computer)

- Seven columns, first day as in Week; the weekday row shows weekday names only; 4 to 6 rows; no Saturday shading; neighbouring-month days muted; today's number on a teal circle.
- Up to three chips per day in start-time order (patient name, start time), then "+N more", which opens that day in Day view (owner decision O1, 2026-12-09; FullCalendar's popover is not keyboard-complete, research R15).
- Chip → details. Day number or empty area → Day view on that date. No range selection in Month.
- Dragging a chip to another day moves the appointment to that day at the same time of day and duration; refusals as §6. Chips are not resized.
- Only stored appointments of the visible days are shown; no counts or sample content.

### 2.6 Month (phone)

- Seven columns of day buttons (≥ 44px tall), weekday initials row, neighbouring days muted, today's number on the teal circle, the selected day ringed; up to three dots per day (first three appointments by start time, treatment colour; cancelled dot faded). No dragging.
- Below: the selected day's heading and appointment count, then its rows (start / end time, patient, treatment · duration, status dot with its name), or "no appointments". A row opens the details sheet.
- Selected day: today when today is in the shown month, otherwise the month's first day; tapping a day selects it.

### 2.7 List (phone)

The week's days, each with a heading and its rows (as §2.6) or "no appointments" (as today, restyled). Today's heading marked.

### 2.8 Day at a glance (tablet / computer, Day view)

Panel on the end side: label, visit count, weekday and date, the day's rows (compact) or "no appointments". A row opens the details. Content and behaviour as today.

## 3. Landmarks, headings, order

- The page is the `<main>` of the app layout; the calendar section is labelled by the toolbar title.
- One `h1` (toolbar title). Dialog titles `h2`. The Day at a glance label `h2`.
- Tab order: Previous, Next, Today, view switch options, New appointment, the grid's focusable items (events, "+N more", Month day numbers), Day at a glance rows; on phones the FAB comes last.
- The patient picker in the new-appointment dialog is a combobox: Arrow keys move through the results, Enter chooses, Escape closes the list; "create new patient" works with Enter.
- Every interactive element shows the `.pc-ui` focus ring (2px teal, 2px offset; events and FullCalendar links get the same ring through the vendor stylesheet).

## 4. Dialogs

| Dialog | Tablet / computer | Phone |
|---|---|---|
| New appointment, Edit appointment | centred, 520px | full screen; top bar: Close, title, Save |
| Appointment details | centred, 440px | bottom sheet |
| New patient (inside the new-appointment dialog) | same frame, swapped content (as today) | same full-screen frame; top bar Save submits the patient form; Close returns to the appointment |

All of them:

- open with focus on the first field (forms) or the Close button (details), keep focus inside while open, and return focus to the element that opened them on close; when that element is gone (details → Edit: the Edit button no longer exists), focus returns to the appointment's block or row that opened the details;
- close with Escape and with Close (in the new-patient view, both return to the appointment); the details dialog and sheet also close on a click on the backdrop; the new / edit dialog does not (as today), and the full-screen dialog has no backdrop;
- stop the page behind from scrolling while open;
- are Plum & Crimson also when opened from the dashboard (FR-007);
- animate in for at most 200ms, not at all with reduced motion.

New / edit form: patient (search picker with "create new patient"), treatment type (native select with the selected type's colour mark; choosing it fills the default duration on new appointments, as today), date, time, duration in minutes, notes "(optional)", "Repeat weekly" (new only; twelve weekly occurrences, as today); edit adds Delete (no confirmation, as today). Save shows a spinner while saving.

Details: initials on the treatment tint, patient name, "treatment · N min"; date, time range, notes ("no notes" when empty); status choice (five options, current one marked and disabled); the way to the patient's page (keeps the language); Edit.

## 5. Test hooks

### 5.1 Existing hooks: kept on the element playing the same role (FR-029, SC-008)

| Hook | Before | After |
|---|---|---|
| `calendar-container` | calendar box | calendar box |
| `calendar-toolbar-title` | title block | title block (contains the `h1`) |
| `calendar-nav-prev`, `calendar-nav-next` | round buttons | Previous / Next icon buttons |
| `calendar-today` | Today pill | Today button (`data-in-range`) |
| `calendar-view-day` | Day segment | Day option (all widths) |
| `calendar-view-week` | Week segment (all widths) | Week option (tablet / computer; phones have no Week option, its role is played by List and 3 days below) |
| `calendar-weekmode-agenda` | phone List / Columns switch: List | phone switch: List option |
| `calendar-weekmode-columns` | phone List / Columns switch: Columns | phone switch: 3 days option |
| `open-create-appointment` | round "+" button | toolbar New appointment button (tablet / computer); FAB (phone) |
| `calendar-event-block` | block root | block root (adds `data-status`) |
| `calendar-event-status-dot` | status dot in the block | status dot in the block |
| `calendar-agenda` | List container | List container |
| `calendar-agenda-day` | List day group | List day group |
| `calendar-agenda-event` | List item button | List row button |
| `calendar-day-glance` | panel | panel |
| `calendar-day-glance-event` | panel item button | panel row button |
| `appointment-modal` | overlay of the new / edit dialog | the `<dialog>` element of the new / edit dialog |
| `appointment-modal-close` | × button | Close icon button |
| `appointment-modal-submit` | footer Save | footer Save (tablet / computer); top-bar Save (phone) |
| `appointment-modal-cancel` | footer Cancel | footer Cancel (tablet / computer; phones have Close only) |
| `appointment-modal-delete` | Delete | Delete |
| `patient-creation-view` | new-patient content | new-patient content |
| `patient-form-submit` | `PatientForm` Save | `AppointmentNewPatientForm` Save (footer, or top bar on phones); `PatientForm` keeps its own for the new-patient page |
| `patient-picker-input`, `patient-picker-option`, `create-new-patient-btn` | picker | picker |
| `treatment-type-select` | select | select |
| `appointment-starts-at` | `datetime-local` input | date input |
| `appointment-duration` | duration input | duration input |
| `appointment-notes` | textarea | textarea |
| `appointment-recurring` | checkbox | checkbox |
| `appointment-status-control` | status group in the edit dialog | status group in the details dialog |
| `status-btn-SCHEDULED` … `status-btn-NO_SHOW` | status buttons in the edit dialog | status options in the details dialog (current: `aria-pressed="true"`, disabled) |
| `appointment-details-modal` | overlay of the details dialog | the `<dialog>` element of the details dialog / sheet |
| `appointment-details-edit` | pencil icon button | Edit button |
| `appointment-details-close` | × button | Close icon button |
| `appointment-patient-link` (`data-testid`) | icon link | "open patient profile" link button |

FullCalendar's own class names (`fc`, `fc-direction-rtl/ltr`, `fc-col-header`, `fc-col-header-cell`, `fc-day-today`, `fc-timegrid`, `fc-timegrid-slot`, `fc-timegrid-now-indicator-line`, `fc-timegrid-now-indicator-arrow`) stay, because the library is restyled, not replaced.

### 5.2 New hooks

| Hook | Element |
|---|---|
| `calendar-view-month` | Month option (all widths) |
| `calendar-month-chip` | a month chip (tablet / computer) |
| `calendar-month-dots` | the phone month grid |
| `calendar-month-day` | a day button in the phone month grid (`data-date="YYYY-MM-DD"`, `aria-pressed` when selected) |
| `calendar-month-day-list` | the list under the phone month grid |
| `calendar-month-day-event` | a row in that list |
| `appointment-start-time` | time input |
| `appointment-save-error` | the message inside the new / edit dialog after a refused save, and inside the details dialog after a failed status change |
| `calendar-day-glance-count` | the visit count line in the Day at a glance panel (T096, 2026-12-09) |

## 6. Behavioural contract

| Situation | Result |
|---|---|
| Save refused for overlap (new, edit; calendar or dashboard) | dialog stays open, entries kept, warning `appointments.errors.doubleBooking` inside the dialog (`appointment-save-error`) |
| Weekly series refused for overlap | as above with `appointments.errors.doubleBookingSeries` naming the clash date and time from the server |
| Other save or delete failure | dialog stays open, error `appointments.errors.saveFailed` |
| Status change fails (details) | previous status shown again, error `appointments.errors.saveFailed` inside the dialog |
| Drag or resize refused for overlap (any view) | block snaps back, error toast `appointments.errors.doubleBooking` |
| Drag or resize fails otherwise | block snaps back, error toast `appointments.errors.saveFailed` |
| Successful save, delete, status change, move, resize | as today (dialog closes where it closed; the calendar refreshes through the existing query invalidation) |

Handlers, payloads, schemas, query keys and the recurrence rule string stay as today; only the save handlers change from `mutate` with `onSuccess` to `await mutateAsync` so the dialog can show the outcome.
