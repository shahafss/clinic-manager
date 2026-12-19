# Walk notes (T042, T043)

Live app on the owner's dev server, local test clinic with sample data, built-in browser. Each note names the task that owns the element; T044 fixes them, then the coordinator re-checks.

## Notes to fix

| # | Where | Problem | Fix | Owner | State |
|---|---|---|---|---|---|
| 1 | `NumberTile.tsx` (figure), `TreatmentTypeTable.tsx` (price header), `TreatmentTypeTableRow.tsx` (price cell) | The figure and the prices sit at the far end of their tile / column. In the mockup they sit under the title / header: its `.num` is `direction:ltr`, so `text-align:end` is the right side in Hebrew (measured: title ends at 954px, figure at 954px; header 555px, price 555px). | Start-align all three (drop `text-end`), keep `tabular-nums`. | T021, T035 | fixed |
| 2 | `DashboardHeading.tsx` | English, 360px: the two action buttons together are 1.6px wider than the content, so "New patient" passes the page margin (right edge 345.6 of 344). | A little less side padding on the two buttons at ≤ 640px. | T023 | fixed |
| 3 | `TreatmentTypeColorPicker.tsx` (own-colour row) | English, 360px: the colour code field does not fit beside its square (340 of 328px) and drops to its own line. | Let the field shrink on phones instead of wrapping (still at most 150px, 16px text). | T039 | fixed |
| 4 | `TreatmentTypeDialog.tsx` (scrolling body) | Batch F review W1: on a short screen (390×420) a refused save focuses the field, but its error text stays hidden under the header. | Scroll padding at the top of the body (about 56px), re-measured. | T041 | fixed |
| 5 | `TreatmentTypesPageClient.tsx`, table, rows, empty state | Batch F review W2: focus falls to the page body when the opening button is gone (list refetch failed after a save; the row left the filter while its dialog was open). | Pass the clicked button through `onEdit` / `onAdd` (as `AttentionRow` does) instead of `onClickCapture`; if the opener is gone and `focusIsLost()`, focus the heading's add button, also when `isError` follows a save. | T038, T041 | fixed |
| 6 | `TreatmentTypeColorPicker.tsx` (swatches) | Batch F review W3: no hover or pressed look. | `hover:shadow-pc-chip` on unchosen swatches only, `active:brightness-95`, as the calendar block. | T039 | fixed |
| 7 | `KpiTileSkeleton.tsx` | Batch G review W1: the figure's bar still loads at the far end (`ms-auto`). | Remove `ms-auto`. | T021 | fixed |
| 8 | `useDialogFocusReturn.ts`, `TreatmentTypesPageClient.tsx` | Batch G review W2, W3: a slow failed refetch (retry after about 1s) ends after the 3-second watch, focus is lost; in Safari the watch can take focus after a filter change. | Watch for 10 seconds, and end it when the filter changes. | T044 | fixed |

## T042 — Phone walk

| Check | Result |
|---|---|
| Dashboard, 360 and 390px, Hebrew and English | order of FR-031; avatars hidden; badges under the name; status dots; no sideways scroll; every target ≥ 44px; attention and activity lines wrap whole |
| "פתח" at 360px | bottom sheet with 016's content (its status chips are 36px, as 016's mockup draws them) |
| Treatment types, 360 and 390px, both languages | full-width add and filter (36px buttons, as the mockup), rows per FR-032, pencil named; no sideways scroll |
| Dialog at 360 and 390px, both languages | full screen, close · title · Save at the top, swatches 4 × 2, preview, every target ≥ 44px; validation, taken name and Escape work |

Re-check of notes 1-4 and 6 in the app (2026-12-15): buttons 16-344px at 360px in English; price under its header; code field on the same line (196-344px); duration error visible at 390x420. Note 5: Chromium checked in the app; WebKit in the batch G review.

## T043 - Widths, direction, keyboard, contrast

| Check | Result |
|---|---|
| Dashboard and treatment types, 360 / 768 / 1024 / 1280 / 1440 / 1920px | no sideways scroll; side column from 1024px on the reading-end side, mirrored in English; content capped and centred at 1920px |
| Dates, times, numbers | in the page's language; phone numbers and colour codes keep their order inside Hebrew text |
| Keyboard | treatment types: add, filters, then switch and edit per row; dialog: close, name, duration, price, swatches (one stop, arrows follow the direction), chooser, code, cancel, save, round again; Escape returns to the edit button. Visible ring everywhere |
| Text contrast (computed) | lowest 4.86:1 on treatment types, 4.94:1 on the dashboard (4.5 needed) |
| Tints through `treatmentTint` | eight swatches, three old colours, white, black, yellow, green and 20,000 random colours: lowest 5.03:1 |
| Switch track, focus ring | off 3.28:1, on 4.94:1, ring on the ground 4.57:1 (3 needed) |

## T069 — Dashboard states, refresh and keyboard (2026-12-16, 1440×900, Hebrew, test clinic)

**(a) States forced on every tile** (the six dashboard requests answered by a stand-in in the browser):

| State | Today's appointments | Two number tiles | Mix | Needs attention | Follow-ups | Birthdays | Activity |
|---|---|---|---|---|---|---|---|
| Loading | skeleton, named "טוען: …" | same | same | same | same | same | same |
| Error (500) | own line + "נסו שוב" | same | same | same | same | same | same |
| Retry | all eight retry buttons reload; six requests in total | | | | | | |
| Empty | own line | "0" / "0 החודש", "0" | own line | own line | own line | own line | own line |

The revenue tile asks for nothing and stays the same. While the list loads or fails, the heading shows the date without a count.

**(b) Refresh after a change**: confirming יעל לוי through "פתח" took the row out of "needs attention" (2 → 1) and changed the row's status to "אושר". Saving a 19:00 appointment through "תור חדש" changed the heading (2 → 3 appointments), today's list, the week (5 → 6) and month (7 → 8) figures and the attention badge (1 → 2), and moved "התור הבא" to 19:00, without a reload.

**(c) Keyboard only**: order is header → מטופל חדש → תור חדש → פתח לוח שנה → "פתח – יעל לוי" → "הוסף סיכום – הילה סבג", each with a visible ring. In the details dialog Tab goes round inside the dialog; Escape returns focus to "פתח". After confirming, when that row is gone, focus goes to the tile's title. After saving a new appointment it returns to "תור חדש".
Seen in the shared details dialog (016, not changed here): after choosing a status the chosen button is disabled and focus leaves it until the next Tab; Escape still closes the dialog.

**Israel time (T067, T072)**: checked at 00:41: the heading says 16 December and the list asks for `date=2026-12-16`.
