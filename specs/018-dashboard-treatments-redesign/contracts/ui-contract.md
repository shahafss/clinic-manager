# UI Contract: Dashboard and Treatment Types Redesign (018)

What the two redesigned screens show, how they behave and which hooks they keep. Visual reference: `apps/web/.impeccable/mocks/round5/app-mockups.html` (dashboard layout "א", "סוגי טיפול", the edit dialog, and the phone screens). Sizes are the mockup's (`src/app.css`), written as bracket values or `pc` tokens (Tailwind's own scale is not used for sizes, as in 015–017).

## 1. Dashboard (`/dashboard`)

### 1.1 Frame

`main.pc-ui` on `pc-ground`, `min-h-[var(--page-height)]`, `data-testid="dashboard-page"`; inner max 1280px; padding 16px (≤ 640), 24px (641–1023), 40px (≥ 1024); top 18/28px. Tab title "לוח בקרה · {wordmark}" / "Dashboard · …" (FR-040).

### 1.2 Heading (`data-testid="dashboard-hero"`)

| Part | ≥ 641px | ≤ 640px |
|---|---|---|
| Greeting `h1` 26px/700 `pc-plum` | "צהריים טובים, נועה"; before mount "שלום, נועה"; without a first name "צהריים טובים" | 22px, same text |
| Line 14.5px `pc-quiet` | "יום ג׳, 1 בדצמבר · יש לך 7 תורים היום" (date after mount; height reserved) | same, wraps |
| Actions | at the end: "מטופל חדש" (secondary, `user`, `qa-add-patient`, link `/patients/new`) then "תור חדש" (primary, `plus`, `qa-new-appointment`) | under the line, one row, equal widths, "תור חדש" first |

"תור חדש" opens 016's new-appointment dialog (`appointment-modal`) at the current time; saving refreshes today's list and the count (FR-009).

### 1.3 Grid (`data-testid="dashboard-grid"`)

≥ 1024px: two columns (2 : 1, gap 18px, `items-start`) and two rows (research R1):

```
row 1:  wide stack                         | side stack
        today's appointments               | needs attention
        [ treatments this week | patients ]| follow-ups
        treatment mix                      | birthdays
row 2:  recent activity                    | monthly revenue
```

The shorter stack of row 1 ends with space below it; no tile stretches. < 1024px: one column in the order today's appointments → needs attention → the two numbers side by side → treatment mix → follow-ups → birthdays → recent activity → monthly revenue (FR-031); both stacks are `display: contents` and the tiles are ordered with `order`.

### 1.4 Tiles

Every tile: white `Panel` (015's block, as 017 uses it), `section` with `aria-label` = its title, title row (`h2` 16px/600 `pc-plum`, padding 14/18/0; as the mockup's `.ch` draws it, the subtitle, count and "בקרוב" badge follow the title with a 10px gap, and only an action ("פתח לוח שנה") sits at the far end — clarified 2026-12-15 in Phase C, batch B review), body (padding 14/18/18). States: skeleton (hook below, `aria-busy`), empty line (14px `pc-quiet`), error line + "נסו שוב" (`role="alert"`, secondary `sm` button). Each tile loads and fails alone.

| Tile | Title row | Row content | Empty | Hooks |
|---|---|---|---|---|
| Today's appointments | "התורים של היום"; "פתח לוח שנה" quiet `sm` link at the end (→ `/calendar`) | time 48px (68px in English) `tabular-nums` `pc-quiet`, semibold `pc-plum` on the next row (mockup) · avatar `sm` (hidden ≤ 640) · name (500, truncates, `title`) · treatment name in a `Badge tone="tint"` coloured from the item's `treatmentType.color` (`tintStyle(treatmentTint(color))`, as 017's `TreatmentBadge` does) · "התור הבא" `Badge info` on the first future row · status (`AppointmentStatusBadge`, dot + word) at the end. ≤ 640: time 44px; badges wrap under the name; status as dot with `aria-label` | "אין תורים היום." | `agenda-tile`, `agenda-skeleton`, `agenda-empty`, `agenda-error`, `agenda-retry` |
| טיפולים השבוע | title | figure 34px/600 under the title (start); line "91 החודש" 13.5px `pc-quiet` | (0 shows "0") | `kpi-tile-treatments`, `kpi-skeleton`, `kpi-error-treatments`, `kpi-retry-treatments` |
| מטופלים | title | figure (all patients); no line | — | `kpi-tile-activePatients`, `kpi-error-activePatients`, `kpi-retry-activePatients` |
| תמהיל טיפולים | title; "החודש" 13.5px `pc-quiet` after the title | bar 12px, radius 6, gaps 2px, segment min 3px, `aria-hidden`; legend grid (2 columns ≥ 641, 1 column ≤ 640): swatch 14px · name · count at the end | "אין טיפולים החודש." | `treatment-mix-skeleton` |
| דורש תשומת לב | title + `Badge warn` count (only when > 0) | avatar `sm` · name (500) over one quiet line ("התור היום ב־14:00 לא אושר" / "אין סיכום לטיפול מ־28.11") · at the end "פתח" (secondary `sm` button) or "הוסף סיכום" (secondary `sm` link to `/patients/<id>#patient-section-appointments`) | "אין כרגע דברים שדורשים תשומת לב." | `action-items-tile`, `action-items-skeleton`, `action-items-empty` |
| מעקבים | title; "ללא ביקור 4 שבועות ומעלה" 13.5px `pc-quiet` after the title | avatar `sm` · name over phone (`<bdi dir="ltr">`) · "לפני 5 שבועות" at the end | "אין מטופלים למעקב." | `followups-tile`, `followups-skeleton`, `followups-empty` |
| ימי הולדת | title; "השבוע" | avatar `sm` · name over "גיל 40" · "מחר" / "בעוד 3 ימים" / date at the end | `cake` icon tile + "אין ימי הולדת השבוע." | `birthdays-tile`, `birthdays-skeleton`, `birthdays-empty` |
| פעילות אחרונה | title | kind icon 18px `pc-quiet` (`user` / `note`) · "**שרה מזרחי** · נוסף סיכום טיפול" · "09:51" or the date at the end | "אין פעילות אחרונה." | `activity-tile`, `activity-skeleton`, `activity-empty`, `activity-error`, `activity-retry` |
| הכנסה חודשית | title + `Badge soon` "בקרוב" | `receipt` icon tile + "כאן יופיע סיכום ההכנסות, אחרי שהקבלות ייכנסו למערכת." | — | `revenue-tile` (new) |

Long tiles: today's appointments scroll inside at 420px, recent activity at 340px (as today); others grow.

### 1.5 Appointment details from "פתח"

While `GET /appointments/:id` loads, the row's button stays enabled with `aria-busy="true"` and ignores repeated clicks. Then 016's details dialog (`AppointmentDetailsModal`: centred dialog ≥ 641px, bottom sheet ≤ 640px): status change, patient link, "עריכה" → 016's edit dialog (full screen on phones, Save at the top) with save and delete. Any change refreshes the dashboard. A 404, or an appointment that loads as `CANCELLED`, → toast "התור הזה כבר לא קיים. הרשימה עודכנה." and the list refetches; another failure → toast "לא הצלחנו לפתוח את התור. נסו שוב.".

### 1.6 Loading screen (`loading.tsx`)

Layout A with skeleton blocks; `role="status"`, accessible name "טוען את לוח הבקרה" (translated), `data-testid="dashboard-loading"`.

## 2. Treatment types (`/treatment-types`)

### 2.1 Frame and heading

`main.pc-ui` on `pc-ground`, `min-h-[var(--page-height)]`; inner max 1120px; same paddings as the dashboard. Tab title "סוגי טיפול · …". Heading row: `h1` "סוגי טיפול" + line "השם, המשך, המחיר והצבע של כל טיפול. הצבע הוא מה שרואים בלוח השנה." (≤ 640: "הצבע הוא מה שרואים בלוח השנה."); "הוספת סוג טיפול" (primary, `plus`) at the end (≤ 640: full width under the heading). Hook: `treatment-types-add`.

### 2.2 Filter

`SegmentedControl` "הכל 5 / פעילים 4 / לא פעילים 1" (counts 12px `pc-quiet`, part of each button's name), `aria-label` "סינון לפי סטטוס"; full width ≤ 640px. Hook: `treatment-types-filter` on the group; each option `data-filter="all|active|inactive"`.

### 2.3 List

≥ 641px: `<table>` in a `Panel` (hook `treatment-types-table`), columns טיפול · משך · מחיר · סטטוס · (Edit, visually hidden header "פעולות"):

| Cell | Content |
|---|---|
| טיפול | 36px square (radius 9) in the type's tint ground, `aria-hidden` + name (500) |
| משך | "45 דקות" |
| מחיר | "₪280" start-aligned (under its header, as the mockup renders) `tabular-nums`; "—" when none |
| סטטוס | `Switch` (`aria-checked`; `aria-label` "השבת דיקור" when active, "הפעל דיקור" when inactive — today's texts, FR-023) + "פעיל" / "לא פעיל" |
| (Edit) | "עריכה" secondary `sm` with `pencil`, accessible name "עריכה – דיקור" (the visible word first, WCAG 2.5.3) |

Inactive rows: text `pc-quiet`, square at 60% opacity. ≤ 640px: one row per type (square, name over "45 דקות · ₪280 · לא פעיל", `Switch`, pencil icon button 40px, name "עריכה – דיקור"). Row hook `treatment-type-row` (+ `data-active="true|false"`), switch `treatment-type-switch`, edit `treatment-type-edit`. Order: active first under "הכל".

States: three skeleton rows (`treatment-types-skeleton`), load error (`InlineMessage`, `treatment-types-error`), empty (`leaf` tile, title, line, "הוספת סוג טיפול"; `treatment-types-empty`).

Switch: on change → saved; on failure → toast "השינוי לא נשמר. נסו שוב." and the switch shows the real state. All switches are unavailable while one change saves (`aria-disabled`, presses ignored, focus kept); if the changed row leaves the filtered list, focus goes to the selected filter button.

### 2.4 Add / edit dialog (`data-testid="treatment-type-dialog"`)

≥ 641px: centred dialog, width md; header `h2` ("הוספת סוג טיפול" / "עריכת סוג טיפול") + close; footer "ביטול" (secondary) and "הוספה" / "שמירת שינויים" (primary, `treatment-type-save`). ≤ 640px: full screen; header close · `h2` · "שמירה" (`treatment-type-save`); no footer.

| Field | Content |
|---|---|
| שם הטיפול | `TextField` `#tt-name` |
| משך (דקות) · מחיר ברירת מחדל | side by side; `#tt-duration` (numeric keyboard), `#tt-price` (decimal keyboard, "₪" at the end, "(לא חובה)") |
| צבע בלוח השנה | 8 swatches (44px, radius 8, "Aa" in tint ink; chosen: check icon + 2px inner ring), `role="radiogroup"`, each `role="radio"` named by colour; 8 columns ≥ 641, 4 × 2 ≤ 640. Hook `treatment-type-swatch` + `data-index` |
| או צבע משלכם: | colour-chooser square 34px (`aria-label` "בחירת צבע", hook `treatment-type-color-chooser`) + `#tt-color-code` field (`#` prefix, `dir="ltr"`, 150px) |
| כך זה ייראה בלוח השנה | preview frame 74px with 016's calendar block: "שם המטופל" / "{name} · 12:15–13:15" + status dot (`aria-hidden`; hook `treatment-type-preview`) |

Errors (after a save attempt): today's three texts in each field's error tooltip; server refusal in an `InlineMessage` above the footer ("כבר יש סוג טיפול בשם הזה." for a taken name). The dialog stays open on any failure. Escape, close and (centred only) a click outside close it.

## 3. Keyboard and focus

- Dashboard tab order: heading actions → "פתח לוח שנה" → (row buttons) → attention buttons/links → retry buttons when shown. Rows themselves are not focusable (they are not links today). Focusable controls follow the visible order in both layouts; below 1024px a screen reader reads the number tiles and the mix before needs attention, while they are shown after it (research R1).
- Details dialog: focus enters the dialog; on close it returns to the "פתח" button; if that row disappears when the list refetches, to the attention tile's title.
- Treatment types: add → filter options (arrow keys not required; each is a button) → per row: switch → Edit.
- Swatches: one tab stop; arrows move and choose (reversed in RTL), Home/End, Space/Enter.
- Treatment dialog: focus starts in the name field; Tab order name → duration → price → swatches → chooser → code → Cancel → Save (phones: close → Save first, in the header). Escape closes; focus returns to the opener (add button or that row's Edit).
- Visible focus ring everywhere (`.pc-ui` teal); inputs use their inset edge.

## 4. Test hooks

### 4.1 Before → after (every hook that exists today)

| Hook | Before (role) | After (same role) |
|---|---|---|
| `dashboard-page` | page wrapper | page wrapper |
| `dashboard-hero` | gradient greeting band | heading row (greeting, line, actions) |
| `dashboard-grid` | tile grid | tile grid |
| `qa-new-appointment` / `qa-add-patient` | quick-action buttons | heading buttons "תור חדש" / "מטופל חדש" |
| `agenda-tile`, `agenda-empty`, `agenda-error`, `agenda-retry`, `agenda-skeleton` | today's list and its states | same |
| `kpi-tile-treatments`, `kpi-tile-activePatients`, `kpi-error-*`, `kpi-retry-*`, `kpi-skeleton` | number tiles and states | same |
| `treatment-mix-skeleton` | mix skeleton | same |
| `action-items-tile`, `action-items-empty`, `action-items-skeleton` | action items | "needs attention" tile |
| `followups-tile`, `followups-empty`, `followups-skeleton` | follow-ups | same |
| `birthdays-tile`, `birthdays-empty`, `birthdays-skeleton` | birthdays | same |
| `activity-tile`, `activity-empty`, `activity-error`, `activity-retry`, `activity-skeleton` | recent activity | same |

The treatment-types area has no hooks today.

### 4.2 New

Dashboard: `dashboard-loading`, `agenda-row` (+ `data-next="true"` on the next one), `attention-row` (+ `data-kind`), `attention-open`, `attention-add-summary`, `treatment-mix-tile`, `revenue-tile`. Treatment types: `treatment-types-add`, `treatment-types-filter`, `treatment-types-table`, `treatment-type-row`, `treatment-type-switch`, `treatment-type-edit`, `treatment-types-skeleton`, `treatment-types-error`, `treatment-types-empty`, `treatment-type-dialog`, `treatment-type-save`, `treatment-type-swatch`, `treatment-type-color-chooser`, `treatment-type-preview`. Ids `#tt-name`, `#tt-duration`, `#tt-price`, `#tt-color-code`.

## 5. Language and direction

`dir` from the locale. Times, dates, weekday and month names through `next-intl`'s `format` in the page's language, written in Israel time (FR-010a); durations and counts through ICU plurals. Phone numbers and colour codes in `<bdi dir="ltr">` / `dir="ltr"`. Names in `<bdi>`. Logical properties only (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`). The switch knob moves with `ms-`; swatch arrow keys follow the direction.

## 6. Behaviour that must not change (FR-002)

Same requests and payloads as `HEAD`: the six dashboard requests (same query strings), `POST /appointments` from the dashboard (same body as the calendar), `GET /treatment-types?includeInactive=true`, `POST /treatment-types` and `PATCH /treatment-types/:id` with today's body (`name`, `defaultDurationMin`, `colorHex`, `defaultPriceCents`), and the switch's `PATCH /treatment-types/:id` with `{ isActive }`. One intended difference (owner 2026-12-13, FR-024a): an existing price is put in the field without rounding (research R16), so saving an untouched type sends back the same `defaultPriceCents`. New requests only where FR-014 needs them: `GET /appointments/:id` on "פתח", then 016's own status / update / delete requests from its dialogs. Invalidation additions: `['dashboard']` after every appointment mutation and after a summary is written (research R3). A second intended difference (FR-010a): the agenda's `date` is the Israel day, not the UTC day, so it differs from `HEAD` between midnight and 02:00/03:00 Israel time.

## 7. Handlers to diff against `HEAD` (reviewer checklist)

`DashboardHero` create handler (`createAppointment.mutateAsync` + close), `TreatmentTypesPageClient` filter/open/close/toggle, `TreatmentTypeModal.handleSave` (create/update branches, payload), `TreatmentTypeColorPicker` hex handling, `useAppointments.ts` mutations (only the added invalidation), `useSoapNotes.ts` create/update (only the added invalidation), `PatientDetailPageClient` (only the hash effect).
