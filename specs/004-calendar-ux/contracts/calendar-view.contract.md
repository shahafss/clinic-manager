# UI Contract — Calendar View (Feature 004)

No HTTP/API contract changes. This documents the **component props** and the **observable
behavioural guarantees** that Cypress asserts. Existing `CalendarViewProps` are unchanged;
behaviour is added.

## `CalendarView` props (unchanged signature)

`events`, `locale`, `timeZone`, `onDateSelect`, `onEventClick`, `onEventDrop`, `onEventResize`,
`onDatesSet`. No props added or removed — responsiveness is internal (`useIsMobile`).

## `CalendarViewToolbar` (new) props

| Prop                            | Type              | Notes                              |
| ------------------------------- | ----------------- | ---------------------------------- |
| `currentView`                   | `'week' \| 'day'` | controls the active toggle + label |
| `viewLabel`                     | `string`          | localised                          |
| `onToday` / `onPrev` / `onNext` | `() => void`      | nav callbacks                      |
| `onWeekView` / `onDayView`      | `() => void`      | view-switch callbacks              |

Presentational only; no FC API access (keeps `CalendarView` as the single FC owner).

## `CalendarEventBlock` props (unchanged)

`eventContent: EventContentArg`. Adds the dot rendering; signature unchanged.

## Behavioural guarantees (Cypress)

| ID  | Guarantee                                                                                                         | Asserted at         |
| --- | ----------------------------------------------------------------------------------------------------------------- | ------------------- |
| G1  | Exactly **one labelled slot row per hour**; no unlabelled minor row exists                                        | desktop + mobile    |
| G2  | Drag/resize snaps to **15-minute** increments                                                                     | desktop             |
| G3  | Default view is **Week on desktop**, **Day on mobile**                                                            | both viewports      |
| G4  | On mobile (390px) an event block renders the **full patient name** (not empty-ellipsized)                         | mobile              |
| G5  | On narrow columns the status renders as a **dot** with an `aria-label`; on wide as a **text pill**                | both                |
| G6  | ≥3 overlapping appointments on mobile surface a **"+N more"** link opening a popover                              | mobile              |
| G7  | RTL (`he`): grid, dot, and popover **mirror** correctly (logical properties)                                      | both                |
| G8  | Grid structure (props/token) is **identical** across desktop and mobile (only height value + default view differ) | code-level + visual |

## Token contract

Modules reference only `tokens.css` custom properties (no raw px/hex) — stylelint-enforced.
New tokens listed in [plan.md → Design Tokens](../plan.md#design-tokens-heartwood--additions-to-tokenscss).
