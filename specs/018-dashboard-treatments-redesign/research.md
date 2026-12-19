# Research — 018 Dashboard and Treatment Types Redesign

Planning notes for `specs/018-dashboard-treatments-redesign/spec.md` (approved 2026-12-13). Each item gives the decision, why, and what else was weighed. Everything here was settled by reading the code on `018-dashboard-treatments-redesign` (cut from `dev` at `b6b0dc6`), the approved mockup and the 015–017 plans. Nothing needs a backend, database or stored-data change (FR-002).

## R0 — What was read

- Spec, requirements checklist, the Phase A hand-over note, the constitution (v1.4.0), `CLAUDE.md`, 017's plan and tasks (the pattern for an area re-skin).
- Mockup `apps/web/.impeccable/mocks/round5/`: `src/screens_c.html` lines 1–93 (dashboard layout A, treatment types, edit dialog), `src/screens_d.html` lines 170–227 (phones), `src/app.css` (`.page`, `.inner.w`, `.ptop`, `.card`, `.ch`, `.cb`, `.dgrid`, `.kpi`, `.mixbar`, `.leg`, `.sdcol`, `.arow`, `.badge.*`, `.av`, `.st`, `.soonbox`, `.tbl`, `.who`, `.seg`, `.sw`, `.sw-row`, `.swatch`, `.rowf`, `.hint`, `.row2`, `.ev`, `.prow`, `.btn.sm`, `.btn.ghost`, `.ibtn`), icons in `build_round5.py`.
- Code: `apps/web/src/features/dashboard/**`, `apps/web/src/features/treatment-types/**`, `app/[locale]/(app)/{dashboard,treatment-types}/**`, `features/calendar/api/useTreatmentTypes.ts`, `features/appointments/**` (details dialog, appointment dialog, hooks), `app/[locale]/(app)/calendar/CalendarPageClient.tsx`, `components/ui/**`, `styles/**`, `tailwind.config.ts`, `app/fonts.ts`, `app/[locale]/layout.tsx`, `packages/utils/src/{dashboard,treatment-type,calendar,patient,date}`, `packages/shared/src/schemas/dashboard.ts`, `apps/api/src/{dashboard,appointments,treatment-types}` (read only), the Cypress specs listed in FR-042, and the unmerged branch `013-ai-assistant` (read only, `git diff dev...013-ai-assistant`, `git show`).

## R1 — Layout A, widths and the phone order (FR-007, FR-031)

**Decision**:
- Page: `pc-ui`, `pc-ground`, `min-h-[var(--page-height)]` (as the patients pages, so no other ground shows under a short page), padding as the patients pages (16px phone, 24px from 641px, 40px from 1024px; top 18/28px), inner max **1280px** (mockup `.inner.w`).
- **From 1024px**: a grid of two columns, `grid-cols-[minmax(0,2fr)_minmax(0,1fr)]` (the mockup's 8/12 and 4/12), gap 18px, `items-start`, with two rows:
  - row 1: the **wide stack** (today's appointments; the number row — the two number tiles side by side; the treatment mix) and the **side stack** (needs attention; follow-ups; birthdays), each a vertical stack with gap 18px;
  - row 2: recent activity (under the wide column) and monthly revenue (under the side column).
  Row 1 is as tall as the taller stack; because the stacks are `items-start`, the shorter one simply ends with space below it — no tile is stretched and no tile gets a gap inside it (plan-review round 1, W7). Recent activity and monthly revenue always share the bottom row, as US1 scenario 2 and the mockup say (round 2, W7).
- **Below 1024px** (tablet and phone): one column in FR-031's order. The outer grid becomes one column; both stacks become `display: contents`, so their tiles join it, and `order` utilities give the phone order: today's appointments 1, needs attention 2, the number row 3, mix 4, follow-ups 5, birthdays 6, activity 7, revenue 8. The number row stays a two-column grid. Avatars hide at ≤ 640px only (FR-031; tablets keep them).
- **DOM order**: today's appointments, number row, mix, needs attention, follow-ups, birthdays, recent activity, monthly revenue. The focusable controls ("פתח לוח שנה", the attention buttons, recent activity's scroll box, retry buttons in error states) come in the same order as they are shown in both layouts. The one difference below 1024px: the number tiles and the mix (no focusable control unless in error) are read by a screen reader before needs attention while shown after it — recorded in contracts §3.
- The breakpoint is 1024px (FR-007 leaves it to planning): at 1024px the side column is about 300px, the narrowest width at which the attention rows (name + line + button) work in English; the line under the name wraps there instead of being cut (measured in the batch D review).

**Alternatives**: one 12-column grid where the side column spans rows — a long side column stretches the wide tiles (round 1, W7). Two fully independent columns — the bottom row would no longer be shared (round 2, W7). DOM in phone order — breaks the desktop columns. Rendering the attention tile twice — duplicates hooks (FR-041). Breakpoint 1280px — wastes the 1024–1279 range.

## R2 — Heading and quick actions (FR-008, FR-009)

**Decision**: the old gradient band (`DashboardHero`) becomes a plain heading row (mockup `.ptop`), keeping `data-testid="dashboard-hero"` on it (same role: the page's greeting area).
- `h1` 26px/700 `pc-plum`: the greeting. Until mounted, the neutral `hero.greetingGeneric` (as today, hydration-safe through `useMounted`); the period greeting after mount. With no first name, new keys without the name (`hero.greetingNoName*`) so no dangling comma (spec edge case); the choice of key is a lookup in a fixed map, not inline branching.
- Line below, 14.5px `pc-quiet`: weekday and date (`format.dateTime`, page language) · `heading.todayCount` (ICU plural). The line keeps its height while the date is unknown (`min-h` of one line, date rendered as an empty `<span>` before mount), so nothing jumps (FR-008).
- The count uses the same pure function as the list (`todayAgendaRows`, R6), so heading and list never disagree.
- Quick actions at the heading's end, in mockup order: "מטופל חדש" (`ButtonLink` secondary, `user` icon, `/patients/new`, `qa-add-patient`) then "תור חדש" (`Button` primary, `plus`, `qa-new-appointment`). At ≤ 640px the heading stacks and the two buttons share a row at equal width with "תור חדש" first (`order`), as drawn.
- The new-appointment dialog: 016's `AppointmentModal` `mode="create"` with `initialStartsAt={nowDatetimeLocalValue()}`, loaded with `next/dynamic` (client only) so it leaves the first load (017's T091a lesson, SC-010).

## R3 — Keeping the dashboard current after a change (FR-009, FR-014)

**Finding**: the dashboard's six queries use keys under `['dashboard', …]`; every appointment mutation (`useCreateAppointment`, `useUpdateAppointment`, `useApplyAppointmentStatus`, `useDeleteAppointment`) invalidates only `['appointments']`. Today, saving a new appointment from the dashboard leaves today's list and the heading's count stale for up to the 30s `staleTime`. FR-009 and FR-014 require them current.

**Decision**: a data-only constant `DASHBOARD_QUERY_KEY = ['dashboard'] as const` in `apps/web/src/lib/dashboardQueryKey.ts` (in `lib/`, so the appointment and soap-note hooks do not import from a page feature, plan-review suggestion); the six dashboard hooks build their keys from it, and the four appointment mutations in `features/appointments/api/useAppointments.ts` invalidate it next to `['appointments']`. The soap-note create and update mutations (`features/soap-notes/api/useSoapNotes.ts`) also invalidate it, so a summary written after "הוסף סיכום" (R5) leaves "needs attention" and recent activity right when the practitioner returns. Invalidation marks inactive queries stale only; on the calendar and patient pages nothing refetches until the dashboard mounts. No other behaviour changes.

**Alternatives**: invalidate from the dashboard's own callbacks — misses the status change made inside 016's details dialog, which calls `useApplyAppointmentStatus` itself. Polling — needless requests.

## R4 — "פתח" on an unconfirmed appointment opens its details (FR-014)

**Findings**: the calendar page has no search-param deep link (`CalendarPageClient` keeps the dialog in local state, opened from the visible week's list). `ActionGroup` rows never receive `onCta`. The action item carries `appointmentId`, `startsAt` and the patient (`id`, `fullName`). `GET /appointments/:id` exists (`useAppointment(id)`, key `['appointments','detail',id]`) and returns the appointment without `patientName`.

**Decision**: open 016's dialogs on the dashboard itself; the calendar is not changed.
- A dashboard component `DashboardAppointmentDialogs` owns the state `{ closed } | { loading, appointmentId, patientName } | { view, appointment } | { edit, appointment }`.
- "פתח" sets `loading`, remembers the clicked button (`event.currentTarget`) and loads the appointment imperatively with `queryClient.fetchQuery({ queryKey: ['appointments', 'detail', id], queryFn, staleTime: 0, retry: false })` (the same key and request as `useAppointment`; imperative, so a reopen never shows stale cached data and a 404 is not retried; plan-review round 2). The button stays enabled (a disabled focused button loses focus in Chromium, so the dialog would remember the page body, plan-review W1): it gets `aria-busy="true"` and repeated clicks are ignored while loading. On success the state becomes `view` with `{ ...appointment, patientName: item.patient.fullName }` (object spread, no cast; the list endpoint joins the name the same way).
- `view` renders a small child, `DashboardAppointmentView`, which alone calls `useTreatmentTypeList(true)` (archived types included, same key as the treatment-types page) and renders `AppointmentDetailsModal` (016: dialog on computers, bottom sheet on phones) with `treatmentTypeName` / `treatmentTypeColor` and `locale`. Because the child exists only in the `view` state, the dashboard's first load makes no treatment-types request (plan-review W2). Its status control works as in the calendar (it calls `useApplyAppointmentStatus`, which now also refreshes the dashboard, R3). "עריכה" switches to `edit`: `AppointmentModal mode="edit"` with update and delete exactly as `CalendarPageClient.handleModalSubmit` / `handleDelete` do (the same hooks and payloads, `recurrence` dropped on update).
- Both dialogs are loaded with `next/dynamic` (SC-010).
- **Gone in another tab** (spec edge case, "cancelled or deleted"): an appointment that loads with status `CANCELLED` is handled exactly like the `'gone'` case below instead of opening (batch D review W3); for a failed load, the failure's status (`readApiError`) goes through a pure `attentionOpenErrorKind(status)` (`packages/utils/src/dashboard/`, `404 → 'gone'`, anything else → `'failed'`, plan-review W11); `'gone'` closes the loading state, shows the error toast `dashboard.attention.gone` (015 toast) and invalidates `DASHBOARD_QUERY_KEY`; `'failed'` shows `dashboard.attention.openFailed`. Nothing breaks.
- **Focus**: 016's `Dialog` returns focus to the element focused when it opened (the row's button, still enabled). On close: if the remembered button is still connected, focus it; if it is gone (a confirm in the dialog refreshes the dashboard while the dialog is still open, so the row is usually already gone), focus the attention tile's `h2` (`tabIndex={-1}`) at once; if it is still there but the list has not refetched yet, focus it now and, the next time the action-items query's `dataUpdatedAt` changes within 3 seconds (the calendar's own limit, so an unrelated later refetch never moves focus), move focus to the title when `focusIsLost()` (`features/appointments/lib/focusAppointmentBlock.ts`). `useActionItems` returns `dataUpdatedAt` for this (one added field).

**Alternatives**: navigate to `/calendar?appointment=…` — needs a deep link in 016's page (out of scope, spec Out of Scope "changes to the calendar") and loses the dashboard. A new endpoint returning the name — a backend change (FR-002a forbids).

## R5 — "הוסף סיכום" opens the patient's treatments (FR-014)

**Findings**: 017's patient page names its appointments section "טיפולים" (`patients.record.nav.appointments`, DOM id `patient-section-appointments`); each row there offers "add SOAP note" (`add-soap-note`). The page has a `jumpTo(id)` (from `useSectionSpy`) but reads no URL hash; the sections render only after the patient loads, so the browser's own hash scroll fails.

**Decision**: "הוסף סיכום" is a link (`ButtonLink` secondary `sm`) to `/patients/<patientId>#patient-section-appointments`. On the patient page, one effect runs once the patient **and** the appointments list have loaded (sections above and in the treatments list change height while they load, so jumping earlier lands in the wrong place): it maps `window.location.hash` to a section with a pure `sectionFromHash(hash, entries)` (`packages/utils/src/patient/sectionFromHash.ts`; `entries` = each section id with its DOM id, built from `PATIENT_SECTIONS` and `patientSectionDomId` in `features/patients/lib/patientSections.ts`) and calls `jumpTo(id)`, which already scrolls with the header offset and focuses the section title. Unknown or empty hash: nothing happens. This is the only change to a 017 file besides imports, and it is what "opening the patients pages from the dashboard" needs (spec Out of Scope allows it). A deleted patient shows 017's not-found state (spec edge case) with no extra code.

**Alternatives**: a `?section=` search param — the menu links already use `#patient-section-<id>`, so the hash is the page's own address for a section. Expanding the appointment row automatically — not asked (spec: the row "offers writing the summary as today").

## R6 — Today's list and the "התור הבא" label (FR-010, FR-011)

**Decision**: pure functions in `packages/utils/src/dashboard/`:
- `todayAgendaRows(items)`: drops `CANCELLED` and `NO_SHOW`, sorts by `startsAt` ascending (stable) — exactly today's inline filter and sort in `AgendaTile`, and today's count in `DashboardHero` (which did not sort, but counted the same filter).
- `nextAgendaItemId(rows, now)`: the id of the first row whose `startsAt` is **after** `now`; `null` when none. An appointment that started (start ≤ now) is not next (spec edge case).
- `now` comes from next-intl's `useNow({ updateInterval: 60_000 })`: without an interval `useNow()` returns the time the component first rendered, forever (use-intl keeps it in state), so a page left open would mark an appointment that has already started (plan-review C2). With the interval the label moves within a minute of an appointment's start, also when nothing is refetched. It is read only after mount (the label is absent on the server render), so there is no hydration mismatch. The same rule serves every time-dependent text on the dashboard: the greeting and date (R2), "היום ב־… / מחר ב־…" (R7) and recent activity's time-or-date (R10).
- The label: `Badge` tone `info` (new tone, mockup `.badge.info`) `dashboard.agenda.next`, after the treatment badge; on phones it wraps under the name with the treatment badge.

## R7 — Needs attention (FR-014)

**Findings**: the server (`DashboardService.actionItems` → `buildActionItems(unconfirmed, missingSoap, [])`) already returns one list ordered unconfirmed first, then by time; the schema allows a third kind `reminder_failed` that the server never sends today. Today the tile's count would include it while no row shows it.

**Decision**: `attentionItems(items)` (utils) keeps only `unconfirmed_appointment` and `missing_soap_note`, in the server's order; the title's warning badge shows its length (FR-014 "total number of items"). Each row (mockup `.arow`): avatar `sm` (hidden ≤ 640px), name (500, truncated, `title`), one line:
- unconfirmed: `dashboard.attention.unconfirmed` — "התור {when} לא אושר", where `{when}` is "היום ב־14:00" / "מחר ב־09:30" (`relativeDayKind(iso, now)` → `'today' | 'tomorrow' | 'other'`; `'other'` writes the date). Button "פתח" (`Button` secondary `sm`).
- missing summary: `dashboard.attention.missingSummary` — "אין סיכום לטיפול מ־{date}". Link "הוסף סיכום".
Dates and times through `format.dateTime` in the page's language, inside `<bdi>`. Today's two group labels and the mislabelled "קבע" are dropped (FR-014).

## R8 — Treatment mix as a bar (FR-013)

**Decision**: `TreatmentMixBar` (dashboard component): a 12px bar, radius 6px, 2px gaps, one segment per type with `flex-grow` = its count and a minimum width of 3px so a tiny share stays visible (spec edge case); colour = the type's tint foreground at 78% opacity (mockup `.mixbar i`), via `treatmentTint(color)`. The bar is `aria-hidden`; the legend below (`<ul>`, mockup `.leg`) lists each type's `TintSwatch` (14px), name (truncated, `title`) and count (`tabular-nums`, at the end), largest first as the server sends. The share is therefore always readable as text (FR-013). Subtitle "החודש".
- **Inline style** (Complexity Tracking): each segment needs `--tint-fg` (user colour) and its `flex-grow` (data); both are set through `style` because neither is a fixed value.
- The ring, its centre total and `Legend`/`Donut` are deleted; the total equals "החודש" in the treatments tile (spec Clarifications).

## R9 — Number tiles (FR-012)

**Decision**: one `NumberTile` component in `features/dashboard/components/` (two users, one area; not a `components/ui` block — constitution III): `Panel`, padding 16/18/18px, `h2` 16px, the figure 34px/600 `pc-plum` `tabular-nums` under the title at the inline start (mockup `.kpi b`, whose `direction:ltr` makes its `end` the right side in Hebrew), and an optional line 13.5px `pc-quiet`. "טיפולים השבוע": this week's number, line "{month} החודש". "מטופלים": all patients (`activePatients` field, unchanged meaning), no line (owner, 2026-12-13). No icon, no count-up. Hooks `kpi-tile-treatments`, `kpi-tile-activePatients`, `kpi-error-*`, `kpi-retry-*`, `kpi-skeleton` kept.

## R10 — Follow-ups, birthdays, recent activity (FR-015–FR-017)

**Decision**:
- **Follow-ups**: subtitle `dashboard.followups.sub` → "ללא ביקור 4 שבועות ומעלה"; rows: avatar, name, phone (`<bdi dir="ltr">`) under the name, "N weeks ago" at the end. Today's `=== 1` branch becomes one ICU plural key (`{count, plural, one {לפני שבוע} two {לפני שבועיים} other {לפני # שבועות}}`), so no logic in the component. `useFollowUps(4)` unchanged.
- **Birthdays**: today's inline `relativeLabel` moves to `birthdayRelative(nextBirthday, todayIso)` in utils (returns `{ kind: 'today' | 'tomorrow' | 'inDays' | 'date', days }`, same thresholds as today: 0, 1, ≤ 6, otherwise the date). Rows: avatar, name, a line `dashboard.birthdays.turning` (today "מלאו {age}", past tense for a birthday still ahead) becomes the gender-free "גיל {age}" (FR-006), and the relative day at the end. Empty state as the mockup (`.soonbox`): 015's `ComingSoon layout="section"` already draws exactly that row (36px icon tile + quiet line, no badge), used with `icon="cake"` and "אין ימי הולדת השבוע."; no new component.
- **Recent activity**: rows (mockup `.arow`): an icon per kind (`user` for patient added, `note` for summary written; 18px `pc-quiet`), "**name** · what happened", and at the end the time when the event was today, otherwise the date (`activityWhen(iso, now)` → `'time' | 'date'`, using `isSameLocalDay` from `@clinic/utils/date`). Kinds stay the two the server sends (spec Out of Scope).

## R11 — Tile frame and states (FR-019, FR-020)

**Decision**: `DashboardCard` (dashboard component): `Panel as="section"`, `aria-label` = the title (kept: `dashboard.cy.ts` asserts `aria-label` on `agenda-tile`), title row (mockup `.ch`: `h2` 16px/600, optional subtitle/badge/action at the end, padding 14/18/0), body (padding 14/18/18). `TileError`: an error line in `pc-quiet` with an `alert` icon and a "נסה שוב" `Button` secondary `sm`, `role="alert"`, hooks passed through (`agenda-error`/`agenda-retry`, `activity-error`/`activity-retry`, `kpi-error-*`/`kpi-retry-*`; the tiles that have no hook today get none). Empty lines: 14px `pc-quiet`. Skeletons: 015/017's `Skeleton` block in each tile's shape, `aria-busy`, hooks kept.
- **Long tiles** (FR-020, "following today's behaviour"): today's list and recent activity keep their inner scroll (`max-h-[420px]`, `max-h-[340px]`); needs attention, follow-ups and birthdays grow as today. Every row stays reachable.
- Each tile still loads and fails alone (its own query), as today.

## R12 — Monthly revenue and the removal of invented content (FR-005, FR-018, SC-003)

**Decision**: a `DashboardCard` titled "הכנסה חודשית" with `Badge tone="soon"` and 015's `ComingSoon layout="section"` (`receipt` icon, the mockup's line). It reads no data. `RevenueTile.tsx` is rewritten as this tile (same file, same place). Deleted: `placeholderData.ts` (revenue figures, sample names, sample mix), `ComingSoonOverlay`, `charts/ProgressRing`, `charts/Sparkline`, `atoms/Delta`, and `widgetConfig.ts` (every tile is always on; its "gap tile" mechanism existed only for placeholder tiles) with the `revenue.*` and `treatmentMix.samples.*` messages.

## R13 — No decorative motion (FR-020, FR-039)

**Decision**: no `cm-rise`, no count-up: `useCountUp` and its util `countUpAt` (`packages/utils/src/dashboard/countUpValue.ts` + test) are deleted. Remaining motion: 150ms colour transitions, the switch knob (150ms, `motion-reduce:transition-none`), 016's dialog entrance and the skeleton shimmer (both already reduced-motion aware).

## R14 — Treatment-types page and list (FR-021, FR-022, FR-024, FR-032)

**Decision**:
- Page: `pc-ui`, `pc-ground`, inner max 1120px (mockup `.inner`); heading row: `h1` "סוגי טיפול", line (14.5px `pc-quiet`) the mockup's description; "הוספת סוג טיפול" (`Button` primary, `plus`) at the end. At ≤ 640px: the short description (mockup phone), the button full width under the heading.
- Filter: 016's `SegmentedControl`, extended with an optional `count` per option (rendered as a 12px `pc-quiet` number in `tabular-nums`, included in the button's accessible name). Full width at ≤ 640px.
- List ≥ 641px: a real `<table>` in a `Panel` (mockup `.tbl`): header cells 13px/500 `pc-quiet`; rows 12/18px padding, hair separators, hover `bg-pc-fill` (the mockup's `#fafafc` is not a token; `pc-fill` is the nearest one). Cells: treatment (a 36px rounded square in the type's tint, `aria-hidden`, + name 500), duration "{n} דקות" (ICU, page language), price (`formatPriceCents`, start-aligned under its header: the mockup's `.num` is `direction:ltr`, so its `text-align:end` is the right side in Hebrew, measured 2026-12-15, "—" when none), status (`Switch` + word "פעיל"/"לא פעיל"), Edit (`Button` secondary `sm` with `pencil`). Inactive rows: name and cells `pc-quiet`, the square at 60% opacity (contrast checked in T043).
- List ≤ 640px: rows (mockup `.prow`): square, name, "{duration} · {price}" (+ " · לא פעיל"), `Switch`, Edit icon button (`aria-label` "עריכת {name}"). `useIsMobile` chooses table or rows, so each hook is rendered once (017 rule).
- Order: active first under All, as today — the filter and sort move to `visibleTreatmentTypes(types, filter)` and `treatmentTypeCounts(types)` in utils (today inline in `TreatmentTypesPageClient`).
- States: loading = three skeleton rows in the table (or rows) frame with a hidden "טוען…"; load error = `InlineMessage` error with today's text; empty (no types, or no match) = today's empty state restyled (`leaf` icon tile, today's two lines, "הוספת סוג טיפול").
- Tab title (FR-040): `generateMetadata` → `dashboard.nav.treatmentTypes`, as 015's reminders page does.

## R15 — The switch and its failure (FR-023)

**Decision**: a `Switch` block in `apps/web/src/components/ui/Switch/Switch.tsx` (generic control; the spec's group F names it; the reminders settings toggle of 009-C will need it too): `button role="switch"`, `aria-checked`, required `aria-label`, 38×22px track (`pc-line`-like grey off / `pc-teal` on), 18px white knob that moves with `ms-` (RTL-safe), 44px touch area on phones through padding, focus ring, `disabled` look; knob transition 150ms, `motion-reduce:transition-none`. The word next to it carries the state (not colour alone).
- The accessible name stays today's "השבת {name}" / "הפעל {name}" (`row.deactivateAriaLabel` / `row.activateAriaLabel`), as FR-023 asks.
- Toggle (the error toast is decided by FR-023): the page calls `toggleStatus.mutate({ id, isActive }, { onError })`; `onError` shows the error toast `treatmentTypes.row.toggleFailed` ("השינוי לא נשמר. נסו שוב."). The mutation is not optimistic, so the switch keeps showing the type's real (unchanged) state. While any change is saving, the switches are unavailable (today's behaviour: `isTogglingStatus={toggleStatus.isPending}`): the `Switch` block shows the disabled look, sets `aria-disabled` and ignores presses, but is not natively `disabled`, because a disabled focused button drops the focus (batch E review W4). When the changed row leaves the filtered list, focus goes to the selected filter button. The hook file is not changed.

## R16 — Add / edit dialog (FR-025, FR-026, FR-030, FR-033)

**Decision**:
- 016's `Dialog`: `variant="center" width="md"` on tablets and computers, `variant="fullscreen"` at ≤ 640px (`useIsMobile`), exactly like `AppointmentModal`: phone header 60px with close, `h2` and Save (`type="submit" form="treatment-type-form"`); no footer on phones. Desktop header `h2` + close; footer (hair top edge) Cancel (secondary) and Save (primary). Escape and close always; click outside closes on the centred dialog (`closeOnBackdrop`), as today. Focus enters the name field (`initialFocusRef`) and returns to the opener on close (Dialog does it).
- Title: "הוספת סוג טיפול" / "עריכת סוג טיפול" (FR-006). Save: "הוספה" / "שמירת שינויים"; phone header Save "שמירה" (mockup phone); "שומר…" while saving (`loading`), both buttons disabled while saving.
- Fields (`TextField`): name (`tt-name`), duration minutes (`tt-duration`, `inputMode="numeric"`, digits at the field's start as the price and 016's duration field) and default price (`tt-price`, `inputMode="decimal"`, ₪ at the end) side by side (two columns also on phones, as drawn).
- `TextField` gains `suffix?: string` and `prefix?: string` (a quiet adornment inside the field, start/end logical padding) for "₪" and "#". Existing callers render as before.
- **Price shown without rounding** (owner approved 2026-12-13, FR-024a): today the field starts at `Math.round(defaultPriceCents / 100)`, so opening a type priced ₪280.50 and saving without touching it stores ₪281 — a silent change of stored data, which FR-002a rules out. The field starts at `priceInputFromCents(cents)` instead (`'280.5'`). Prices in whole shekels (every seeded type) look exactly as today. The list's `formatPriceCents` (used only by the treatment-types page) also writes agorot ("₪280.50"), so the dialog and the list never disagree.
- Validation stays exactly as today, moved to `validateTreatmentTypeForm({ name, duration, price })` in utils returning error codes; the component maps codes to today's messages. Input clean-up moves too (`sanitizeDurationInput`: digits only; `sanitizePriceInput`: digits and `.`). The payload moves to `treatmentTypePayload(values, colorHex)` (`{ name: name.trim(), defaultDurationMin: Number(duration), colorHex, defaultPriceCents: parsePriceToCents(price) }`), identical to today's two branches. Errors show after the first save attempt (today's `tried` flag) through `TextField`'s 015 error tooltip.
- **Server refusal** (owner approved 2026-12-13, FR-006): today the raw server message (English) is shown. Planned: `readApiError(error)` (existing helper) → pure `treatmentTypeSaveErrorKind(status)` (`packages/utils/src/treatment-type/`, `409 → 'nameTaken'`, else `'saveFailed'`, plan-review W11) → `treatmentTypes.dialog.nameTaken` ("כבר יש סוג טיפול בשם הזה.") or `treatmentTypes.dialog.saveFailed`, in an `InlineMessage` error above the footer. The dialog stays open (FR-026). This is a wording change of an existing message, in the page's language (FR-006, FR-035).
- No success toast (spec Assumptions).

## R17 — The colour picker (FR-027, FR-028, FR-038)

**Decision**:
- The eight swatches: `TREATMENT_SWATCHES` exported from `packages/utils/src/treatment-type/treatmentTint.ts` (the saved colours `#0c5a4b`, `#1b4b86`, `#4a2f9e`, `#7f4708`, `#8e1f4f`, `#0a5560`, `#8a3319`, `#3a4350`, in tint order 1–8), so the picker and the tint rule cannot drift; `SWATCH_TINTS` is built from it. A new type starts with swatch 1.
- `swatchIndexOf(colorHex)` (case-insensitive, `'#rgb'` normalised) → 0–7 or `-1`. A saved colour that is not a swatch → no swatch marked and its code in the field (FR-028); saving without touching keeps it byte for byte.
- Markup: a `role="radiogroup"` labelled "צבע בלוח השנה" with eight `role="radio"` buttons (44px high, radius 8px, mockup `.swatch`): ground and "Aa" in fixed tint classes `bg-pc-tint-N-bg text-pc-tint-N-fg` (no inline style); the chosen one shows a `check` icon instead of "Aa" and a 2px inner ring in its own foreground (marked by shape and icon, not colour alone). Each has an accessible name (`treatmentTypes.colors.c1…c8`: ירוק, כחול, סגול, חום, ורוד, טורקיז, אדום, אפור). Keyboard: roving `tabIndex` (the chosen swatch, or the first when none); the key → next index decision is the pure `swatchKeyIndex(current, key, dir, count)` in `packages/utils/src/treatment-type/swatchKeys.ts` (ArrowLeft/ArrowRight reversed in RTL, ArrowUp/ArrowDown as previous/next, Home / End, wrapping at the ends, `null` for any other key; plan-review C1), with Jest tests; the component only calls it and moves focus. Space / Enter choose. Eight in a row from 641px, two rows of four at ≤ 640px.
- Custom colour row (mockup `.rowf`): hint "או צבע משלכם:", the square that opens the device's colour chooser (kept, spec Clarifications; a 34px rounded square showing the current colour's tint with an invisible `<input type="color">` over it, labelled "בחירת צבע"), and a `TextField` with `prefix="#"` (`tt-color-code`, label visually hidden "קוד צבע", `dir="ltr"`, `spellCheck={false}`, no `maxLength` so a pasted `#7A5AE0` works).
- `parseHexInput(raw)` (utils): strips `#` and anything not 0–9/a–f, keeps at most 6 characters → `{ text, color }`, where `color` is `'#' + text` only when exactly 6 remain (as today: case kept, a partial code changes nothing). The square's `<input type="color">` accepts and gives only lower-case `#rrggbb`; its `value` is fed through `normalizeHex` (today private in `treatmentTint.ts`, now exported), falling back to the neutral swatch's colour for an invalid saved colour, so an upper-case, 3-digit or invalid saved colour never breaks it.
- The square's own ground uses `tintStyle(treatmentTint(color))` (the one inline style).

## R18 — The calendar preview (FR-029)

**Decision**: render 016's own `CalendarEventBlock` (`features/calendar/components/CalendarEventBlock/`), so the preview is exactly the calendar's block. Its item comes from `treatmentPreviewItem({ treatmentName, durationMin, colorHex, patientLabel, day })` in `packages/utils/src/treatment-type/` → a `CalendarItem` starting at 12:15 local time on `day` (the mockup's time), `end` = start + duration, status `CONFIRMED`, `isCancelled: false`, `patientName` = the neutral placeholder "שם המטופל", `treatmentName` = the name or the placeholder "שם הטיפול" when empty. An invalid or empty duration previews as 0 minutes (today: `Number(duration) || 0`). The block's own tier rule decides what shows for short durations, as in the calendar: under 30 minutes (and for a new type before a duration is typed) it shows no time range and no status dot — a conflict inside FR-029 ("exactly as the calendar draws it" vs "a time range … and a status dot"), settled by the owner 2026-12-13: the calendar's rule wins (FR-029 amended). The empty and invalid fallbacks (`name` empty → placeholder, duration not a number → 0) live in `treatmentPreviewItem`, which takes the raw field strings, so they are tested; the item has a fixed id `'preview'`.
- Frame (mockup): 74px, white, hair edge, radius 8px; the block 62px high at 5px from the top, inset-inline 6px / 45% (30% on phones). The frame is `aria-hidden` (the block carries an `sr-only` sentence of an invented appointment that would confuse a screen reader); the label "כך זה ייראה בלוח השנה" stays visible.
- The sample person, room, price and the colour-name lines are gone (FR-029). `addMinToTime` and `formatDurationMin` lose their last users and are deleted after the search (R23 on what their tests become).

## R19 — Wording and messages (FR-006)

**Decision**: data-model §6 lists every key added (✚ Hebrew new, for the owner's approval), changed (✎) and deleted. Rules:
- The mockup's words where they differ; today's words where the mockup draws none; a mockup sentence that is not true is not taken (the "active patients" line, "3 months", "last visit: August", "did not arrive" rows).
- `dashboard.nav.*` is the header's navigation (015) and is not changed; the tab titles read it.
- `treatmentTypes.presets.*` is used by 016's appointment dialog and is not changed.
- Status names on the dashboard rows use 017's `patients.record.status.*` (the mockup's "אושר"), through 017's `AppointmentStatusBadge` (same badge as the mockup's row); `appointments.status.*` (calendar, "מאושר") is not changed.
- New Hebrew texts avoid the practitioner's and patient's gender ("נסו שוב", "גיל {age}", "או צבע משלכם").
- English is updated to match in meaning. The owner approves every ✚ / ✎ text on the finished pages (T066).

## R20 — Tab titles (FR-040)

**Decision**: both `page.tsx` files get `generateMetadata` (as 015's `reminders/page.tsx`): `/dashboard` → `dashboard.nav.dashboard` ("לוח בקרה" / "Dashboard"), `/treatment-types` → `dashboard.nav.treatmentTypes` ("סוגי טיפול" / "Treatment types"). The locale layout's template adds " · {wordmark}". `export const dynamic = 'force-dynamic'` stays on treatment types.

## R21 — Deleting Heartwood (FR-043, SC-011) and what 013 needs

### R21.1 What still depends on Heartwood on `dev` outside the two areas

A scan of `apps/web/src` (every `.ts`/`.tsx`/`.css` outside the two areas and the style files themselves) for Heartwood colour, font, size, spacing, radius, shadow, z-index, duration, easing and animation utilities, `cm-*` classes and Heartwood CSS variables found:

| Dependency | Where | Action in 018 |
|---|---|---|
| `--page-height` (defined in `tokens.css`) | 9 P&C files (error pages, patients, calendar, loading spinner, `PastelBand`) | Move the definition to `plum-crimson.css` `:root` as `--page-height` (same value, `calc(100dvh - var(--pc-header-h))`); nothing else changes |
| `duration-base` (Heartwood 220ms) | `GuestHeader.tsx` ×2, `DrawerGuestContent.tsx`, `FaqItem.tsx`, `Hero.tsx`, `LanguageSwitcher.tsx` | `duration-[220ms]` (same value) |
| `duration-fast` (150ms) | `DrawerGuestContent.tsx` | `duration-150` |
| `rounded-pill` | `DrawerGuestContent.tsx` | `rounded-full` |
| Heartwood spacing scale (`px-3` = 10px, `pb-3`, `py-3`, `gap-3` = 10px, `gap-1` = 4px, `w-10`/`h-10` = 40px) | `DrawerGuestContent.tsx`, `LanguageSwitcher.tsx` | bracket values with the same px (`px-[10px]`, `pb-[10px]`, `py-[10px]`, `gap-[10px]`, `gap-[4px]`, `w-[40px]`, `h-[40px]`) |
| `font-medium/semibold/bold` (88 uses in 59 P&C files) | P&C everywhere | nothing: removing the Heartwood `fontWeight` override leaves Tailwind's defaults, which are the same numbers (400/500/600/700/800) |
| `globals.css` base rules | `html` font (`--font-sans-display`, `--font-sans`), colour (`--ink`), background (`--canvas`); form-control border colour (`--line`); global `:focus-visible` outline (`--terra`) | Rewritten in P&C terms: `html` colour `var(--pc-body)`, background `var(--pc-ground)`; the font on `body` as `var(--font-rubik), system-ui, sans-serif` (next/font puts `--font-rubik` on `<body>`, so `html` cannot read it — today's `html` rule names `--font-sans-display`, which is also set on `<body>`, so today it always falls back to `--font-sans`); form-control border colour `var(--pc-line)`; global focus outline `var(--pc-teal)` (the colour `.pc-ui` already uses). Every screen already sets its own ground and font through `pc-ui` / `pc-page`; T053 checks each route |
| `next/font` Manrope (`--font-sans-display`), Bricolage Grotesque (`--font-bricolage`), Hanken Grotesk (`--font-hanken`) | `app/fonts.ts`, `app/[locale]/layout.tsx` | Deleted; the layout keeps `rubik.variable` only. Three fewer font downloads per first visit |
| `components/ui/icons/{Check,Close,Leaf,Pencil,Plus}Icon.tsx` | only the treatment-types area | Deleted (their users are replaced by `Icon`) |
| `button { cursor: pointer; }` (`dashboard.css` lines 171–174; imported for every route by the locale layout) | every `<button>` that does not set its own cursor | Moved unchanged into `globals.css` before `dashboard.css` is deleted (plan-review W5) |
| `[data-theme='dark']` block (`tokens.css`) | nothing (no dark mode; spec Out of Scope) | Deleted with the file |

Everything else in `tokens.css`, `dashboard.css`, `design-system/{colors,typography,spacing,animations,utilities}.css` has no user outside the two areas. With those files go: their imports (`globals.css`, `app/[locale]/layout.tsx` imports `dashboard.css`), the Heartwood keys of `tailwind.config.ts` (colours `canvas`, `surface`, `ink`, `line`, `terra`, `sage`, `sand`, `clay`, `gold`, `mist`, `status`; font families `display`, `sans`, `ui`, `mono`; the `fontSize`, `lineHeight`, `letterSpacing`, `fontWeight`, `spacing`, Heartwood `borderRadius` (`sm`…`pill`), Heartwood `boxShadow` (`sm`, `md`, `lg`, `focus`), `zIndex`, `cm-*` and `tt-pop` keyframes/animations, Heartwood `transitionTimingFunction` and `transitionDuration` entries). The Tailwind file's header comment is rewritten for Plum & Crimson. After this, the Tailwind scale names (`text-sm`, `p-4`, `rounded-md` …) are Tailwind's defaults again; no P&C file uses them (scan above), so nothing moves.

The order matters: T050 and T051 first move the dependencies above, then T051–T052 delete. `vendor/fullcalendar.css` uses only `--pc-*` and FullCalendar variables; it stays.

### R21.2 What the unmerged `013-ai-assistant` branch uses (read only; owner decision 2026-12-13: delete Heartwood fully, restyle 013 when merged)

`git diff dev...013-ai-assistant` (merge base `ac0f2f7`, far behind `dev`): the AI assistant's seven web components (`features/ai-assistant/{AiAssistantLauncher,AiAssistantPanel,AiChatInput,AiConversationList,AiMessageBubble,AiMessageList,AiToolStatus}.tsx`) are styled entirely in Heartwood:
- Heartwood colours: 37 uses (`bg-terra`, `bg-surface`, `bg-surface-2`, `text-ink`, `text-ink-2`, `border-line`, `border-terra`, `bg-sand-soft`);
- Heartwood sizes: `text-sm/xs/2xs` (9), spacing scale (37), `rounded-md/lg/pill` (13), `shadow-lg/focus` (3), `z-modal/raised` (2);
- animations `animate-cm-pulse` (3) and `animate-cm-drawer-in` (1). **`cm-drawer-in` was already removed from `dev` by 015**, so the branch's panel animation is already broken against today's `dev`.
- It also adds three icons to `components/ui/icons/` (`Chat`, `History`, `Send`), which the 018 deletion of that folder's other files does not touch.

If 018 deletes Heartwood and 013 is later merged unchanged, the assistant would render unstyled (no colours, Tailwind default sizes). The spec already plans the assistant's own move to Plum & Crimson "once feature 013 is merged". **Recommendation for the owner**: delete Heartwood completely in 018 as FR-043 says; move the seven assistant components to Plum & Crimson as part of merging 013 (they need rework against today's `dev` anyway). The alternative — keeping the Heartwood colour, size and animation tokens 013 uses until then — would keep about 60 Tailwind keys and two CSS files alive for an unmerged branch and contradict SC-011. The clean-up tasks (Phase 9) wait for this answer.

## R22 — Existing checks that assert the old look (FR-042)

| Check | What it asserts | What happens (each change is an `[ASK]` task) |
|---|---|---|
| `cypress/e2e/design-tokens.cy.ts` | the M7.5 `--color-*`, `--radius-*`, `--shadow-lg`, `--motion-slow` tokens on `:root` and `--font-sans-display` on `body` | **Deleted**: everything it checks is the deleted Heartwood/legacy token set. (A P&C token check would only restate the CSS file.) |
| `cypress/e2e/dashboard-rtl-motion.cy.ts` | (1) RTL + Hebrew nav label; (2) `cm-rise` hero settles at opacity 1; (3) reduced motion shows the final KPI value | (1) unchanged; (2) **removed** (no entrance animation, FR-020); (3) kept, comment updated (no count-up exists at all now; the value is shown immediately in every case) |
| `cypress/e2e/dashboard-navigation.cy.ts` | progress bar; the loading screen by `[aria-label="Loading dashboard"]`, then `dashboard-grid` | progress bar unchanged; the loading screen gets a new hook `dashboard-loading` and a translated accessible name (`dashboard.loadingLabel`), so the selector changes to the hook; `dashboard-grid` kept |
| `cypress/e2e/dashboard-quick-actions.cy.ts` | nav, `qa-add-patient` → `/patients/new`, `qa-new-appointment` opens `appointment-modal` | unchanged (hooks kept) |
| `cypress/e2e/dashboard.cy.ts` | tiles by hooks, skeleton, per-tile error/retry, empty states, `aria-label` on `agenda-tile`, `role="alert"`, retry is a `<button>`, attention/follow-up/birthday rows by name, all six requests | expected to pass unchanged (hooks, `aria-label`, `role="alert"` and real buttons are kept, R11); re-run in T058; only text expectations that change (none found today: the spec asserts names from stubs, not labels) would be updated |
| `cypress/support/dashboardHelpers.ts` | stubs for the six endpoints (`activePatients: 312` …) | unchanged |
| `routing-flattening.cy.ts`, `app-redesign-foundation.cy.ts` | `/dashboard` and `/treatment-types` render; header height on `/dashboard` | unchanged |

New: `cypress/e2e/dashboard-redesign.cy.ts` (attention "פתח" opens the details, "הוסף סיכום" lands on the patient's treatments, the "התור הבא" label with a fixed clock, revenue shows no figures, phone order) and `cypress/e2e/treatment-types.cy.ts` (R23).

## R23 — Feature 010's missing tests, taken over (FR-044, SC-012)

`apps/web` has no React component-test runner (only Cypress), and constitution V asks for Jest on `packages/utils` and Cypress on flows. So 010's tasks map as follows:

| 010 task | 018 replacement |
|---|---|
| T-022 Jest for the price and duration helpers | Jest `packages/utils/src/treatment-type/format.test.ts` for `formatPriceCents` and `parsePriceToCents` (round trip, null, zero, large values, negative and non-numeric input). The duration helpers `formatDurationMin` and `addMinToTime` lose their users in 018 (durations are now written by a message in the page's language, FR-035, and the preview uses the calendar block); they are deleted rather than tested. Duration handling is covered instead by `treatmentPreviewItem.test.ts` (end time from duration, 0, long durations crossing an hour) and the `sanitizeDurationInput` / `validateTreatmentTypeForm` tests. |
| T-023 component tests for the colour picker (hex clamping, swatch selection) and the dialog (validation gating) | Jest for the pure logic the new picker and dialog use: `parseHexInput` (partial, with `#`, capitals, invalid characters, longer than six), `swatchIndexOf` (each swatch, case, `#rgb`, custom, invalid), `validateTreatmentTypeForm` (each rule and boundary), `sanitize*Input`, `treatmentTypePayload`. The interaction (choosing a swatch by click and keyboard, the error tooltips after a save attempt) is covered in the Cypress spec. |
| T-024 Cypress E2E of the page | `cypress/e2e/treatment-types.cy.ts`: list from the API, the three filters with counts, add (swatch and custom colour), edit (a type with an old colour keeps it), the switch (and a stubbed failure showing the toast and the real state), empty state with its button, a refused duplicate name, the dialog full-screen at 390px. No snapshots. |
| T-025 gates | 018's final gates (typecheck, lint, the agreed tests, build). The `_design_prototypes/treatment-types/` scaffolding it mentions no longer exists (checked). |

When these pass, 010's `tasks.md` T-022–T-025 are marked "replaced by 018" with the task ids (T061).

## R24 — Speed baseline (SC-010)

As 017 (R19 there): before any change, on the owner's running dev server in the built-in browser at 1440×900, signed in, Hebrew, one warm-up then five loads per page; metric "data ready" = when the last API response the page's content needs has finished (dashboard: the six `/api/dashboard/*` requests; treatment types: `/api/treatment-types?includeInactive=true`), read from Resource Timing. Repeated after the change under the same conditions; within 10%. Today `DashboardHero` imports `AppointmentModal` statically; 018 loads it and the details dialog on demand (R2, R4), so the dashboard's first load should not grow despite the new dialogs.

## R25 — The page's own loading screen (FR-019)

`app/[locale]/(app)/dashboard/loading.tsx` becomes a server component in layout A: `pc-ui` page on `pc-ground`, heading placeholders (two bars), and `Skeleton` blocks in each tile's place (same grid classes as the page, through a shared class-string constant `dashboardGridClasses.ts` so the two cannot drift), `role="status"` with `aria-label` from `getTranslations('dashboard')('loadingLabel')` and the new hook `data-testid="dashboard-loading"`; each tile placeholder keeps today's hooks where they existed (`agenda-skeleton`, `kpi-skeleton`). No inline style (today's shimmer `style` goes).

## R26 — Patient initials on the dashboard (spec Clarifications)

017's `InitialsAvatar size="sm"` with `patientAvatarTint(patient.id)` — the same colour as on the patients pages. Agenda items (`patient.id`, first + last name), attention items, follow-ups and birthdays (`patient.id`, `fullName`) all carry the id. Recent activity shows a kind icon instead (FR-017, mockup). Hidden at ≤ 640px.

## R27 — Small building blocks

- `Button` gains `size="sm"`: 32px high, 11px side padding, 13.5px text, radius 7px (mockup `.btn.sm`), 44px high below `sm` (as `md` does, FR-034). Users: attention row buttons, Edit in the table, "פתח לוח שנה" (quiet), retry buttons.
- `Badge` gains tones `info` (`pc-info-bg` / `pc-info`) and `warn` (`pc-warn-bg` / `pc-warn`) for "התור הבא" and the attention count. Existing tones unchanged.
- `Icon` gains `cake` (copied from `build_round5.py`).
- `SegmentedControl` gains an optional `count` per option (R14).
- `TextField` gains `prefix` / `suffix` (R16).
- New `Switch` (R15).
- Feature components (one area each, so not in `components/ui`): `DashboardCard`, `TileError`, `NumberTile`, `TreatmentMixBar`, `TreatmentTypeColorPicker`, `TreatmentTypePreview`.
