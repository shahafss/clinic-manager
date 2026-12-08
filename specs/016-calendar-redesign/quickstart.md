# Quickstart: Calendar Redesign (016)

## 1. Run

The owner's dev servers are already running (web on 3000, API on 4000). The checks below must look at the 016 code: they run where the owner decided Phase C runs (plan.md "Notes for the owner", "Where Phase C runs"). Today the server on 3000 serves the main checkout on `015-app-redesign`, not this worktree. Never stop or restart the owner's servers; never run `pnpm db:seed`; never run Cypress against the development API (the specs reset the database they run against).

Open `http://localhost:3000/calendar` (Hebrew) and `http://localhost:3000/en/calendar` (English), signed in. The new-appointment dialog from the dashboard: `http://localhost:3000/dashboard`, quick action.

`pnpm install` runs once, for the month-grid package, at the moment the owner agrees to (T003).

## 2. Compare with the approved mockup

Open `apps/web/.impeccable/mocks/round5/app-mockups.html`:

- screen "לוח שנה": Week, Day, Month at desktop width (the Day / Week / Month switch is live in the mockup);
- screen "דיאלוג תור": new appointment and details dialogs;
- screen "טלפון", caption "לוח שנה" and "תור: חדש ופרטים": 3 days, Day, List, Month, full-screen new appointment, details sheet.

The dark bar, the dashed notes and the captions are mockup tooling. Mockup content (names, times, counts) is fictional. Where the spec differs from the mockup, the spec wins (plan.md "Notes for the owner").

## 3. Manual checks (coordinator in Phase C, owner at the Phase D gate)

1. **Look** (SC-001): every view and dialog in both languages; no Heartwood colour (beige, terracotta), typeface or pill shape left.
2. **Block rule** (SC-003): a week with appointments of 20, 30, 45 and 60 minutes; Week and Day at 1280px; 3 days at 390px.
3. **Flows** (SC-002): select a range; "New appointment"; new patient from the dialog; weekly series; open; change status from the details; edit; delete; drag; resize; dashboard quick action.
4. **Refusals** (SC-005): double-book by dialog, by series (clash weeks ahead), by drag, by resize, by drag in Month.
5. **Month** (SC-004): chips, "+N more", day number and empty area → Day, drag keeps the time, Previous / Next / Today by month, phone dots and day list.
6. **Phone** (US4): 360 and 390px; the switch; FAB; full-screen new appointment with the on-screen keyboard (Save stays visible); sheet; status chips.
7. **Widths** (SC-006): 360, 768, 1024, 1440, 1920px in both languages; no sideways scrolling; the box fills the space under the 78px header.
8. **Keyboard and contrast** (SC-007): Tab through toolbar, grid, panel and dialogs; Escape closes; focus returns; contrast audit script (as in 015 T064) on every view and dialog.
9. **Reduced motion**: dialogs, sheet and popover appear without animation.
10. **Hooks** (SC-008): the before / after inventory (`hook-inventory.md`) matches contracts §5.
11. **Speed** (SC-009): `baseline-performance.md` before and after, within 10%.

## 4. Gates (Definition of Done)

1. `pnpm turbo run typecheck`: zero errors.
2. The tests the owner approved (each `[ASK]` task), run only by name; Cypress only on the test stack (CI), never against the development API.
3. `pnpm turbo run lint`.
4. `pnpm turbo run build`: succeeds (the coordinator runs it last; it can clash with the dev server's `.next`, so it runs once at the end).
