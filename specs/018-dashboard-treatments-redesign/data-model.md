# Data Model — 018 Dashboard and Treatment Types Redesign

**No stored data changes** (FR-002, FR-002a): no Prisma model, migration, endpoint, request or response shape changes. The API is not touched. This document lists what the screens read, the pure view functions that turn it into rows (all in `packages/utils`, with Jest tests, constitution II), the client-side state the two pages hold, and every message key added, changed or deleted.

## 1. What the screens read (unchanged)

| Data | Endpoint (existing) | Hook (existing) | Query key |
|---|---|---|---|
| Today's appointments | `GET /dashboard/agenda?date=` | `useDashboardAgenda(date)` | `['dashboard','agenda',date]` |
| Numbers + treatment mix | `GET /dashboard/metrics` | `useDashboardMetrics()` | `['dashboard','metrics']` |
| Needs attention | `GET /dashboard/action-items` | `useActionItems()` | `['dashboard','action-items']` |
| Follow-ups | `GET /dashboard/follow-ups?weeks=4` | `useFollowUps(4)` | `['dashboard','follow-ups',4]` |
| Birthdays | `GET /dashboard/birthdays?days=7` | `useBirthdays(7)` | `['dashboard','birthdays',7]` |
| Recent activity | `GET /dashboard/activity?limit=10` | `useDashboardActivity(10)` | `['dashboard','activity',10]` |
| One appointment (attention "פתח") | `GET /appointments/:id` | `queryClient.fetchQuery` with the `useAppointment` key and request | `['appointments','detail',id]` |
| Treatment types | `GET /treatment-types?includeInactive=true` | `useTreatmentTypeList(true)` | `['treatment-types','list',true]` |

The six dashboard keys are rebuilt from one constant `DASHBOARD_QUERY_KEY = ['dashboard']` in `apps/web/src/lib/dashboardQueryKey.ts` (research R3); the strings stay the same, so existing Cypress intercepts and caches are unaffected.

Shapes (from `packages/shared/src/schemas/dashboard.ts`, `appointment.ts`, `treatment-type.ts`): see those files; fields used are named below.

## 2. Pure view functions (new, `packages/utils`)

All are pure (no `Date.now()` inside: the current time is passed in), exported by subpath, and tested with Jest (`[ASK]` tasks).

### 2.1 `packages/utils/src/dashboard/`

| Function | Input → output | Rules (FR) |
|---|---|---|
| `todayAgendaRows(items)` | `schemas.AgendaItem[]` → same, filtered and sorted | Drops `CANCELLED` and `NO_SHOW`; sorts by `startsAt` ascending, stable (FR-010). Its length is the heading's count (FR-008). |
| `nextAgendaItemId(rows, now)` | rows, `Date` → `string \| null` | First row with `startsAt` strictly after `now`; `null` if none. Started appointments are never next (FR-011). |
| `attentionItems(items)` | `schemas.ActionItem[]` → `AttentionItem[]`, where `AttentionItem = Extract<schemas.ActionItem, { type: 'unconfirmed_appointment' \| 'missing_soap_note' }>` (exported) | Keeps the two kinds shown, in the server's order (unconfirmed first, then by time); drops `reminder_failed` (FR-014). Its length is the title badge. |
| `relativeDayKind(iso, now)` | ISO, `Date` → `'today' \| 'tomorrow' \| 'other'` | Local calendar days; used for "התור היום ב־14:00" (FR-014). |
| `activityWhen(iso, now)` | ISO, `Date` → `'time' \| 'date'` | `'time'` when the event is on `now`'s local day (`isSameLocalDay`), otherwise `'date'` (FR-017). |
| `birthdayRelative(nextBirthday, todayIso)` | `YYYY-MM-DD`, `YYYY-MM-DD` → `{ kind: 'today' \| 'tomorrow' \| 'inDays' \| 'date'; days: number }` | 0 → today, 1 → tomorrow, 2–6 → in N days, otherwise the date; today's thresholds, moved out of `BirthdaysTile` (FR-016). |
| `attentionOpenErrorKind(status)` | `number \| null` → `'gone' \| 'failed'` | 404 → `'gone'`; anything else (including `null`) → `'failed'` (research R4). |
| `mixSegments(mix)` | `{ name, color, count }[]` → `{ name, color, count, grow }[]` | Drops zero counts; `grow` = count (used as flex-grow); keeps the server's order (largest first) (FR-013). |

Deleted when unused (repo-wide search first): `countUpAt` (`countUpValue.ts`), `chartGeometry.ts` (ring, sparkline and revenue-ring geometry, incl. `progressFraction`), `appointmentStatusToChip.ts` (old chip tones), `minutesBetween.ts` (its user was the old agenda; `formatDuration` is English-only; `date/range.ts` has the copy in use), with their tests.

### 2.2 `packages/utils/src/treatment-type/`

| Function / data | Input → output | Rules (FR) |
|---|---|---|
| `TREATMENT_SWATCHES` (in `treatmentTint.ts`) | — → `readonly ['#0c5a4b', '#1b4b86', '#4a2f9e', '#7f4708', '#8e1f4f', '#0a5560', '#8a3319', '#3a4350']` | The eight saved colours in tint order 1–8; `SWATCH_TINTS` is built from it (FR-027). |
| `swatchIndexOf(colorHex)` | string → `0…7 \| -1` | Case-insensitive; `#rgb` expanded; anything else → `-1` (FR-028). |
| `normalizeHex` (in `treatmentTint.ts`, today private, now exported) | string → lower-case `#rrggbb` or `null` | unchanged rule; feeds the device colour chooser (research R17). |
| `swatchKeyIndex(current, key, dir, count)` (`swatchKeys.ts`) | `number` (−1 when none chosen), `string`, `'ltr' \| 'rtl'`, `number` → `number \| null` | ArrowRight = next in LTR / previous in RTL, ArrowLeft the opposite, ArrowDown/ArrowUp next/previous, Home 0, End count−1, wrapping at both ends; from −1 any arrow goes to 0; other keys → `null` (research R17, plan-review C1). |
| `treatmentTypeSaveErrorKind(status)` | `number \| null` → `'nameTaken' \| 'saveFailed'` | 409 → `'nameTaken'`, else `'saveFailed'` (research R16; owner 2026-12-13, FR-006). |
| `parseHexInput(raw)` | string → `{ text: string; color: string \| null }` | Strips `#` and non-hex characters, keeps ≤ 6; `color = '#' + text` only at exactly 6 (case kept) (FR-027). |
| `visibleTreatmentTypes(types, filter)` | `TreatmentTypeResponse[]`, `'all' \| 'active' \| 'inactive'` → filtered list | All: active first, then inactive, each in server order; Active / Inactive: that state only (FR-022, today's behaviour). |
| `treatmentTypeCounts(types)` | → `{ all, active, inactive }` | (FR-022) |
| `sanitizeDurationInput(raw)` | → digits only | today's `onChange` clean-up |
| `sanitizePriceInput(raw)` | → digits and `.` only | today's `onChange` clean-up |
| `priceInputFromCents(cents)` | `number \| null` → string | (owner 2026-12-13, FR-024a) `null` → `''`; otherwise the shekel amount without rounding (`28000` → `'280'`, `28050` → `'280.5'`). Today's `Math.round(cents / 100)` would silently change a price with agorot on an untouched save (FR-002a). |
| `validateTreatmentTypeForm({ name, duration, price })` | → `{ name?: 'required'; duration?: 'invalid'; price?: 'invalid' }` | name trimmed non-empty; duration an integer > 0; price empty or a number ≥ 0 (today's rules, FR-026). |
| `treatmentTypePayload({ name, duration, price }, colorHex)` | → `{ name, defaultDurationMin, colorHex, defaultPriceCents }` | name trimmed, `Number(duration)`, `parsePriceToCents(price)` (null when empty), colour as given (FR-028: an old colour passes through unchanged). Same object for create and update. |
| `treatmentPreviewItem({ name, duration, colorHex, patientLabel, treatmentPlaceholder, day })` | raw field strings → `CalendarItem` | `id: 'preview'`; start 12:15 local on `day`; duration = the field as a whole number ≥ 0, else 0; `end` = start + duration; `treatmentName` = trimmed name or `treatmentPlaceholder`; `status: 'CONFIRMED'`, `isCancelled: false` (FR-029). |

`format.ts`: `formatPriceCents` and `parsePriceToCents` stay (now tested, FR-044); `formatDurationMin` and `addMinToTime` are deleted once no file uses them.

### 2.3 `packages/utils/src/patient/`

| Function | Input → output | Rule |
|---|---|---|
| `sectionFromHash<T extends string>(hash, entries)` | `'#patient-section-appointments'`, `readonly { id: T; domId: string }[]` → the matching `T` or `null` (generic, so the caller needs no cast) | Used once on the patient page to jump to the section named in the address (FR-014, research R5). |

## 3. Client state (no storage)

### 3.1 Dashboard

- **Appointment dialogs** (`DashboardAppointmentDialogs`): `{ kind: 'closed' } | { kind: 'loading'; appointmentId; patientName } | { kind: 'view'; appointment } | { kind: 'edit'; appointment }`, where `appointment` is `AppointmentResponse & { patientName: string }`. Transitions: closed → loading ("פתח"); loading → view (loaded) / closed (404, `CANCELLED` or error, toast); view → edit ("עריכה"); view/edit → closed (close, saved, deleted).
- **New appointment dialog** (heading): `open: boolean`, opened by "תור חדש".
- Everything else is server state (React Query).

### 3.2 Treatment types

- `filter: 'all' | 'active' | 'inactive'` (default `'all'`), not kept between visits (as today).
- `dialog: { kind: 'closed' } | { kind: 'add' } | { kind: 'edit'; type }`.
- Inside the dialog: `name`, `duration`, `price` (strings; price starts at `priceInputFromCents(type.defaultPriceCents)`), `colorHex` (string; starts at `type.colorHex` or swatch 1), `codeText` (the field's text; starts at the colour without `#`), `tried` (shows errors after the first save attempt), `serverError: 'nameTaken' | 'saveFailed' | null`.
- Switch failures: no state; a toast.

## 4. State rules worth stating

- **Dashboard tiles** each have: loading (skeleton) → loaded (rows or empty line) | failed (error line + retry). One tile's state never affects another (FR-019).
- **Treatment-type switch**: shows `type.isActive` from the server only. Changing → `PATCH`; success → the list refetches and shows the new state; failure → toast, state unchanged (FR-023).
- **Colour**: `colorHex` changes only from a swatch, the device's colour chooser, or a code field reaching six valid characters. Saving sends `colorHex` exactly; an untouched old colour is sent back unchanged (FR-028).

## 5. Entities from the spec (where they live)

| Spec entity | Source |
|---|---|
| Today's appointment | `schemas.AgendaItem` (+ `nextAgendaItemId`) |
| Needs-attention item | `ActionItem` (two kinds) |
| Follow-up patient | `FollowUpItem` |
| Birthday | `BirthdayItem` |
| Activity event | `schemas.ActivityItem` |
| Treatment type | `TreatmentTypeResponse` (`name`, `defaultDurationMin`, `defaultPriceCents`, `colorHex`, `isActive`) |
| Treatment colour | `TREATMENT_SWATCHES` + `treatmentTint()` (016) |

## 6. Messages (`apps/web/messages/{he,en}.json`)

**Approved by the owner 2026-12-16**, all ✚ and ✎ texts below.

✚ new, ✎ changed, ✖ deleted. Hebrew is the source; **every ✚ and ✎ Hebrew text needs the owner's approval** (spec Assumptions, FR-006). Keys not listed are unchanged. Namespaces shared with other screens are not touched: `dashboard.nav.*`, `dashboard.bell` (site header), `treatmentTypes.presets.*` (016's appointment dialog), `comingSoon.*`, `patients.record.status.*`.

### 6.1 `dashboard.*`

| Key | Hebrew | English | |
|---|---|---|---|
| `hero.greetingNoName.generic` / `.morning` / `.afternoon` / `.evening` / `.night` | שלום / בוקר טוב / צהריים טובים / ערב טוב / לילה טוב | Hello / Good morning / Good afternoon / Good evening / Good night | ✚ (no dangling comma when the name is missing) |
| `heading.todayCount` | `{count, plural, =0 {אין תורים היום} one {תור אחד היום} other {יש לך # תורים היום}}` | `{count, plural, =0 {No appointments today} one {1 appointment today} other {# appointments today}}` | ✚ (replaces `hero.todaySummary`; mockup "יש לך 7 תורים היום") |
| `hero.todaySummary` | | | ✖ |
| `quickActions.newAppointment` | תור חדש | New appointment | ✎ (was "פגישה חדשה") |
| `quickActions.addPatient` | מטופל חדש | New patient | ✎ (was "הוסף מטופל") |
| `agenda.title` | התורים של היום | Today's appointments | ✎ (was "תמונת מצב היום") |
| `agenda.empty` | אין תורים היום. | No appointments today. | ✎ |
| `agenda.errorRetry` | לא הצלחנו לטעון את התורים של היום. | Couldn't load today's appointments. | ✎ |
| `agenda.next` | התור הבא | Next | ✚ (FR-011) |
| `agenda.subtitle`, `agenda.status.*` | | | ✖ (status names come from `patients.record.status.*`) |
| `agenda.viewCalendar` | פתח לוח שנה | Open calendar | ✎ English only |
| `treatments.title` | טיפולים השבוע | Treatments this week | ✎ English case |
| `treatments.monthLine` | `{count, number} החודש` | `{count, number} this month` | ✚ (replaces `treatments.secondary`) |
| `treatments.secondary` | | | ✖ |
| `activePatients.title` | מטופלים | Patients | ✎ (owner 2026-12-13: today's number, true title) |
| `treatmentMix.title` | תמהיל טיפולים | Treatment mix | ✎ (was "מיקס טיפולים") |
| `treatmentMix.empty` | אין טיפולים החודש. | No treatments this month. | ✎ (full stop) |
| `treatmentMix.centerLabel`, `treatmentMix.samples.*` | | | ✖ |
| `attention.title` | דורש תשומת לב | Needs attention | ✚ |
| `attention.unconfirmed` | `התור {when} לא אושר` | `Appointment {when} not confirmed` | ✚ |
| `attention.whenToday` / `attention.whenTomorrow` / `attention.whenDate` | `היום ב־{time}` / `מחר ב־{time}` / `ב־{date} ב־{time}` | `today at {time}` / `tomorrow at {time}` / `on {date} at {time}` | ✚ |
| `attention.missingSummary` | `אין סיכום לטיפול מ־{date}` | `No summary for the visit on {date}` | ✚ |
| `attention.open` | פתח | Open | ✚ |
| `attention.addSummary` | הוסף סיכום | Add summary | ✚ |
| `attention.openAriaLabel` / `attention.addSummaryAriaLabel` | `פתח – {name}` / `הוסף סיכום – {name}` | `Open – {name}` / `Add summary – {name}` | ✚ (T071, read out only) |
| `attention.empty` | אין כרגע דברים שדורשים תשומת לב. | Nothing needs your attention right now. | ✚ |
| `attention.errorRetry` | לא הצלחנו לטעון את הרשימה. | Couldn't load this list. | ✚ |
| `attention.gone` | התור הזה כבר לא קיים. הרשימה עודכנה. | This appointment no longer exists. The list was updated. | ✚ (toast) |
| `attention.openFailed` | לא הצלחנו לפתוח את התור. נסו שוב. | Couldn't open the appointment. Try again. | ✚ (toast) |
| `actionItems.*` | | | ✖ (all ten keys) |
| `followups.sub` | ללא ביקור 4 שבועות ומעלה | No visit for 4 weeks or more | ✎ (owner 2026-12-13) |
| `followups.weeksAgo` | `{count, plural, one {לפני שבוע} two {לפני שבועיים} other {לפני # שבועות}}` | `{count, plural, one {1 week ago} other {# weeks ago}}` | ✎ |
| `followups.oneWeekAgo` | | | ✖ |
| `followups.empty` | אין מטופלים למעקב. | No patients to follow up. | ✎ |
| `followups.errorRetry` | לא הצלחנו לטעון את המעקבים. | Couldn't load follow-ups. | ✎ |
| `birthdays.empty` | אין ימי הולדת השבוע. | No birthdays this week. | ✎ (mockup) |
| `birthdays.turning` | `גיל {age}` | `Turning {age}` | ✎ (gender-free; "מלאו" was past tense) |
| `birthdays.inDays` | `{count, plural, one {בעוד יום} two {בעוד יומיים} other {בעוד # ימים}}` | `{count, plural, one {In 1 day} other {In # days}}` | ✎ |
| `birthdays.errorRetry` | לא הצלחנו לטעון את ימי ההולדת. | Couldn't load birthdays. | ✎ |
| `activity.patientAdded` | נוסף מטופל חדש | New patient added | ✎ (reads after "name ·") |
| `activity.soapNote` | נוסף סיכום טיפול | Treatment summary added | ✎ (mockup wording) |
| `activity.subtitle` | | | ✖ |
| `activity.errorRetry` | לא הצלחנו לטעון את הפעילות. | Couldn't load recent activity. | ✎ |
| `revenue.monthly` | הכנסה חודשית | Monthly revenue | ✎ English case |
| `revenue.soon` | כאן יופיע סיכום ההכנסות, אחרי שהקבלות ייכנסו למערכת. | Your revenue summary will appear here once receipts are in the system. | ✚ |
| `revenue.title`, `revenue.toGoal`, `revenue.ofExpected` | | | ✖ |
| `retry` | נסו שוב | Try again | ✎ (was "נסה שנית"; gender-free, as the toasts) |
| `loadingLabel` | טוען את לוח הבקרה | Loading the dashboard | ✚ (loading screen's accessible name) |
| `tileLoading` | `טוען: {title}` | `Loading {title}` | ✚ (each tile skeleton's accessible name; replaces today's English literals "Loading agenda", "Loading KPI data", "Loading treatment mix", "Loading activity", FR-038) |
| `errorRetry` | לא הצלחנו לטעון את הנתונים. | Couldn't load this data. | ✎ (the error line of the two number tiles and the treatment mix, as today; plan-review W3) |
| `loading`, `search`, `comingSoon`, `role.*` | | | ✖ after a repo-wide search shows no user (today only dashboard files or nothing use them; `role.*` and `search` have no user) |

### 6.2 `treatmentTypes.*`

| Key | Hebrew | English | |
|---|---|---|---|
| `page.title` | סוגי טיפול | Treatment types | ✎ English case |
| `page.description` | השם, המשך, המחיר והצבע של כל טיפול. הצבע הוא מה שרואים בלוח השנה. | The name, length, price and colour of each treatment. The colour is what you see on the calendar. | ✎ (mockup) |
| `page.descriptionShort` | הצבע הוא מה שרואים בלוח השנה. | The colour is what you see on the calendar. | ✚ (phone, mockup) |
| `page.addButton` | הוספת סוג טיפול | Add treatment type | ✎ (mockup) |
| `page.loadError` | לא הצלחנו לטעון את סוגי הטיפול. נסו לרענן את הדף. | Couldn't load treatment types. Try refreshing the page. | ✎ |
| `page.kicker`, `page.showing` | | | ✖ |
| `filter.all` / `filter.active` / `filter.inactive` | הכל / פעילים / לא פעילים | All / Active / Inactive | ✎ (mockup plural) |
| `filter.label` | סינון לפי סטטוס | Filter by status | ✚ (the filter group's accessible name) |
| `table.treatment` / `table.duration` / `table.price` / `table.status` / `table.actions` | טיפול / משך / מחיר / סטטוס / פעולות | Treatment / Duration / Price / Status / Actions | ✚ (`table.actions` is the visually hidden header of the Edit column) |
| `listHeader.*` | | | ✖ (replaced by `table.*`) |
| `row.durationMinutes` | `{count, plural, one {דקה} other {# דקות}}` | `{count, plural, one {1 min} other {# min}}` | ✚ (FR-035) |
| `row.edit` | עריכה | Edit | ✚ |
| `row.editAriaLabel` | `עריכה – {name}` | `Edit – {name}` | ✚ (both Edit controls; starts with the visible word, WCAG 2.5.3) |
| `row.active` / `row.inactive` | פעיל / לא פעיל | Active / Inactive | unchanged |
| `row.toggleFailed` | השינוי לא נשמר. נסו שוב. | The change wasn't saved. Try again. | ✚ (toast, FR-023) |
| `row.deactivateAriaLabel` / `row.activateAriaLabel` | השבת {name} / הפעל {name} | Deactivate {name} / Activate {name} | unchanged (the switch's accessible name, FR-023) |
| `row.calendarColor`, `row.editButton` | | | ✖ |
| `emptyState.title` | אין כאן סוגי טיפול | No treatment types here | ✎ |
| `emptyState.description` | הוסיפו סוג טיפול כדי לקבוע אותו בלוח השנה. | Add a treatment type to book it on the calendar. | ✎ (gender-free) |
| `emptyState.addButton` | הוספת סוג טיפול | Add treatment type | ✎ |
| `dialog.addTitle` / `dialog.editTitle` | הוספת סוג טיפול / עריכת סוג טיפול | Add treatment type / Edit treatment type | ✚ |
| `dialog.close` | סגירה | Close | ✚ |
| `dialog.name` | שם הטיפול | Treatment name | ✚ |
| `dialog.duration` | משך (דקות) | Length (minutes) | ✚ |
| `dialog.price` / `dialog.priceShort` | מחיר ברירת מחדל / מחיר | Default price / Price | ✚ (short label on phones, mockup) |
| `dialog.priceHint` | (לא חובה) | (optional) | ✚ |
| `dialog.color` | צבע בלוח השנה | Calendar colour | ✚ |
| `dialog.customColor` | או צבע משלכם: | Or your own colour: | ✚ |
| `dialog.colorCode` | קוד צבע | Colour code | ✚ (visually hidden label) |
| `dialog.colorChooser` | בחירת צבע | Pick a colour | ✚ (the square's name) |
| `dialog.preview` | כך זה ייראה בלוח השנה | How it will look on the calendar | ✚ |
| `dialog.previewPatient` / `dialog.previewTreatment` | שם המטופל / שם הטיפול | Patient name / Treatment name | ✚ (placeholders in the preview) |
| `dialog.cancel` | ביטול | Cancel | ✚ |
| `dialog.create` / `dialog.save` / `dialog.saveShort` / `dialog.saving` | הוספה / שמירת שינויים / שמירה / שומר… | Add / Save changes / Save / Saving… | ✚ |
| `dialog.errorName` / `dialog.errorDuration` / `dialog.errorPrice` | today's three texts | today's | ✚ (moved from `modal.*`, unchanged) |
| `dialog.nameTaken` | כבר יש סוג טיפול בשם הזה. | A treatment type with this name already exists. | ✚ (409) |
| `dialog.saveFailed` | השמירה נכשלה. נסו שוב. | Couldn't save. Try again. | ✚ |
| `colors.c1` … `colors.c8` | ירוק / כחול / סגול / חום / ורוד / טורקיז / אדום / אפור | Green / Blue / Purple / Brown / Pink / Teal / Red / Grey | ✚ (swatch names) |
| `modal.*` | | | ✖ (all; replaced by `dialog.*`) |
| `form.*`, `list.*` | | | ✖ after the repo-wide search (only `list.*` is used, by the deleted `TreatmentTypeListHeader`) |

