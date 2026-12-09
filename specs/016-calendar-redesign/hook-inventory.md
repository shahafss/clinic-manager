# 016 — Hook inventory (FR-029, SC-008)

## Before

Recorded 2026-12-08 by T001 on `016-calendar-redesign` at 71e4dae, before any 016 code change.

Scope: `apps/web/src/features/calendar/`, `apps/web/src/features/appointments/`, `apps/web/src/app/[locale]/(app)/calendar/` (no hooks there), and `PatientForm.tsx`.

| Hook | File (under `apps/web/src/`) | Element role |
|---|---|---|
| `calendar-container` | `features/calendar/components/CalendarView/CalendarView.tsx` | calendar box |
| `calendar-toolbar-title` | `features/calendar/components/CalendarViewToolbar/CalendarViewToolbar.tsx` | title block |
| `calendar-nav-prev` | same | Previous round button |
| `calendar-nav-next` | same | Next round button |
| `calendar-today` | same | Today pill |
| `calendar-view-day` | same | Day segment |
| `calendar-view-week` | same | Week segment |
| `open-create-appointment` | same | round "+" button |
| `calendar-weekmode-agenda` | `features/calendar/components/CalendarWeekModeToggle/CalendarWeekModeToggle.tsx` | phone List / Columns switch: List |
| `calendar-weekmode-columns` | same | phone List / Columns switch: Columns |
| `calendar-event-block` | `features/calendar/components/CalendarEventBlock/CalendarEventBlock.tsx` | block root |
| `calendar-event-status-dot` | same | status dot in the block |
| `calendar-agenda` | `features/calendar/components/CalendarAgendaView/CalendarAgendaView.tsx` | List container |
| `calendar-agenda-day` | same | List day group |
| `calendar-agenda-event` | same | List item button |
| `calendar-day-glance` | `features/calendar/components/CalendarDayGlance/CalendarDayGlance.tsx` | panel |
| `calendar-day-glance-event` | same | panel item button |
| `appointment-modal` | `features/appointments/components/AppointmentModal/AppointmentModal.tsx` | overlay of the new / edit dialog |
| `appointment-modal-close` | same | × button |
| `appointment-modal-submit` | same | footer Save |
| `appointment-modal-cancel` | same | footer Cancel |
| `appointment-modal-delete` | same | Delete |
| `patient-creation-view` | same | new-patient content |
| `treatment-type-select` | same | treatment select |
| `appointment-starts-at` | same | `datetime-local` input |
| `appointment-duration` | same | duration input |
| `appointment-notes` | same | notes textarea |
| `appointment-recurring` | same | repeat-weekly checkbox |
| `appointment-status-control` | `features/appointments/components/AppointmentStatusControl/AppointmentStatusControl.tsx` | status group (in the edit dialog) |
| `status-btn-<STATUS>` | same | status button per status |
| `patient-picker-input` | `features/appointments/components/PatientPicker/PatientPicker.tsx` | picker input |
| `patient-picker-option` | same | picker result |
| `create-new-patient-btn` | same | "create new patient" row |
| `appointment-details-modal` | `features/appointments/components/AppointmentDetailsModal/AppointmentDetailsModal.tsx` | overlay of the details dialog |
| `appointment-details-edit` | same | pencil icon button |
| `appointment-details-close` | same | × button |
| `appointment-patient-link` (`data-testid`) | same | icon link to the patient |
| `patient-form-submit` | `features/patients/components/PatientForm/PatientForm.tsx` | `PatientForm` Save (used by the `compact` branch inside the appointment dialog and by the new-patient page) |

**Comparison with contracts §5.1 "Before" column**: identical — every hook listed there exists with the stated role, and no hook in scope is missing from §5.1. Nothing to settle before Phase 2.

## After

Recorded 2026-12-09 by T087 on `016-calendar-redesign` (uncommitted 016 work on top of 71e4dae), after batches A–H. Same scope as T001 plus the new components (`CalendarMonthChip`, `CalendarMonthDots`, `CalendarMonthDayList`, `AppointmentListRow`, `AppointmentNewPatientForm`, `components/ui/Fab`, `components/ui/Dialog`). Method: a scan of every `data-cy` literal and `'data-cy':` option value in those folders (tests and Cypress excluded), compared with the "Before" table.

**Result: all 37 "Before" hooks exist, each on an element playing the same role (contracts §5.1). All §5.2 hooks exist. SC-008 met.**

### "Before" hooks — where they live now

| Hook | File (under `apps/web/src/`) | Element role now |
|---|---|---|
| `calendar-container` | `features/calendar/components/CalendarView/CalendarView.tsx` | calendar box |
| `calendar-toolbar-title` | `features/calendar/components/CalendarViewToolbar/CalendarViewToolbar.tsx` | title block |
| `calendar-nav-prev` / `calendar-nav-next` | same | Previous / Next round buttons |
| `calendar-today` | same | Today pill |
| `calendar-view-day` / `calendar-view-week` | same | view switch options (Week on tablet and computer only) |
| `calendar-weekmode-columns` / `calendar-weekmode-agenda` | same | phone switch options "3 days" / "List" (the old week-mode toggle is deleted, T068) |
| `open-create-appointment` | same (tablet/computer button) and `CalendarView.tsx` (phone FAB) — exactly one rendered at any width; `features/appointments/lib/focusAppointmentBlock.ts` targets it | New appointment |
| `calendar-event-block`, `calendar-event-status-dot` | `features/calendar/components/CalendarEventBlock/CalendarEventBlock.tsx` | time-grid event block, its status dot |
| `calendar-day-glance`, `calendar-day-glance-event` | `features/calendar/components/CalendarDayGlance/CalendarDayGlance.tsx` | Day at a glance panel, its rows (`AppointmentListRow`) |
| `calendar-agenda`, `calendar-agenda-day`, `calendar-agenda-event` | `features/calendar/components/CalendarAgendaView/CalendarAgendaView.tsx` | List view, day group, row |
| `appointment-modal`, `appointment-modal-close`, `appointment-modal-cancel`, `appointment-modal-delete`, `appointment-modal-submit` | `features/appointments/components/AppointmentModal/AppointmentModal.tsx` | new/edit dialog and its controls (on phones `-submit` is the top-bar Save, no Cancel rendered) |
| `appointment-starts-at`, `appointment-duration`, `appointment-notes`, `appointment-recurring`, `treatment-type-select`, `patient-creation-view` | same | date field, duration, notes, repeat weekly, treatment select, new-patient view |
| `patient-picker-input`, `patient-picker-option`, `create-new-patient-btn` | `features/appointments/components/PatientPicker/PatientPicker.tsx` | patient combobox, option, "create new patient" |
| `patient-form-submit` | `features/appointments/components/AppointmentNewPatientForm/AppointmentNewPatientForm.tsx` (dialog; on phones the top-bar Save) and `features/patients/components/PatientForm/PatientForm.tsx` (patients page) | new-patient Save |
| `appointment-details-modal`, `appointment-details-close`, `appointment-details-edit` | `features/appointments/components/AppointmentDetailsModal/AppointmentDetailsModal.tsx` | details dialog / phone sheet and its controls |
| `appointment-status-control`, `status-btn-${status}` | `features/appointments/components/AppointmentStatusControl/AppointmentStatusControl.tsx` | status segmented control (chips on phones) and its options |

### New hooks (contracts §5.2)

| Hook | File | Element role |
|---|---|---|
| `calendar-view-month` | `CalendarViewToolbar.tsx` | Month option (all widths) |
| `calendar-month-chip` (+ `data-status`, `data-appointment-id`) | `features/calendar/components/CalendarMonthChip/CalendarMonthChip.tsx` | Month chip |
| `calendar-month-dots` | `features/calendar/components/CalendarMonthDots/CalendarMonthDots.tsx` | phone Month grid |
| `calendar-month-day` (+ `data-date`, `aria-pressed`) | same | phone Month day button |
| `calendar-month-day-list`, `calendar-month-day-event` | `features/calendar/components/CalendarMonthDayList/CalendarMonthDayList.tsx` | phone Month selected-day list, its rows |
| `appointment-start-time` | `AppointmentModal.tsx` | time field (date and time split) |
| `appointment-save-error` | `AppointmentModal.tsx`, `AppointmentDetailsModal.tsx` | inline save refusal message |
| `calendar-day-glance-count` | `features/calendar/components/CalendarDayGlance/CalendarDayGlance.tsx` | visit count line (number + singular/plural word) |

Cypress note for T080–T085: `calendar-agenda.cy.ts` still names its tests after the deleted week-mode toggle but targets `calendar-weekmode-columns`, which now lives on the phone switch's "3 days" option — the hook still resolves; only the test names/flow need the T081 update.
