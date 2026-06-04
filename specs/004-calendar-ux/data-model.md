# Data Model — Calendar UX (Feature 004)

**N/A — no entities, tables, migrations, or schema changes.** This is a presentational/UX
refactor. The calendar consumes the existing, unchanged appointment shape via React Query
(`useAppointmentList`). Documented here only for reference.

## Consumed shape (unchanged): FullCalendar `EventInput`

Built by `appointmentsToEvents()` in `CalendarPageClient.tsx` — **not modified** by this feature.

| Field                             | Source                            | Used by                                                    |
| --------------------------------- | --------------------------------- | ---------------------------------------------------------- |
| `id`                              | `appointment.id`                  | FC event identity, drag/resize mutations                   |
| `title`                           | treatment-type name               | `CalendarEventBlock` subtitle                              |
| `start` / `end`                   | `appointment.startsAt` / `endsAt` | grid placement (now snapped at :15)                        |
| `backgroundColor` / `borderColor` | treatment `colorHex`              | block background (data-driven inline style — pre-existing) |
| `extendedProps.appointment`       | full `AppointmentResponse`        | edit modal, drag/resize handlers                           |
| `extendedProps.colorHex`          | treatment color                   | block background                                           |
| `extendedProps.status`            | `AppointmentStatus`               | status pill / **new** dot                                  |
| `extendedProps.patientName`       | server-joined                     | block title (now 2-line clamp)                             |

## State transitions

None introduced. Drag (`eventDrop`) and resize (`eventResize`) continue to call
`useUpdateAppointment`; the only change is the **snap granularity** (:15) governing the values
FC reports — no new states, no new validation.
