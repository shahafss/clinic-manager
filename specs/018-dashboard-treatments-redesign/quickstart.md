# Quickstart: Dashboard and Treatment Types Redesign (018)

## See it

The owner's dev servers already run from this checkout (web http://localhost:3000, API http://localhost:4000). Do not stop or restart them; do not run `pnpm db:seed`; no migration exists in this feature.

1. Sign in (local test account: `.env.example`, "Local test accounts"), then open:
   - `/dashboard` and `/en/dashboard` — a day with appointments (some cancelled or no-show, one already started, one later today), an unconfirmed appointment, a past appointment without a summary, a patient with no visit for 4+ weeks, a birthday this week; and a fresh sign-up (everything empty).
   - `/treatment-types` and `/en/treatment-types` — active and inactive types, one with an old (non-swatch) colour, one with a price in agorot if available; a fresh sign-up (empty).
2. Widths: 360, 390, 768, 1024, 1280, 1440, 1920px (browser pane `resize_window`), both languages, and once with reduced motion.

## Check

| What | How |
|---|---|
| Look | compare with `apps/web/.impeccable/mocks/round5/app-mockups.html` (dashboard layout "א", "סוגי טיפול", the edit dialog, the phone screens) |
| No invented content | no revenue figure, goal, sample name or sample treatment anywhere on the dashboard (SC-003) |
| Heading | greeting by time of day; count = rows in today's list; "תור חדש" saves and the list and count update without a reload |
| Next appointment | "התור הבא" on the first row whose start is still ahead; none when every appointment has started |
| Needs attention | count = rows; "פתח" opens the details (dialog / bottom sheet), confirm → the row disappears; "הוסף סיכום" lands on the patient's "טיפולים" section |
| Tile failure | block one dashboard request (network tab) → only that tile shows the error and "נסו שוב" |
| Switch | toggles; with the API stopped by blocking the request → toast, the switch shows the real state |
| Dialog | swatches, custom code (`#7A5AE0`, `7a5ae0`, partial), device chooser, preview follows; an old-colour type saves its colour unchanged (network payload); a taken name shows the message and the dialog stays open; phone: full screen, Save at top |
| Keyboard | Tab through both pages; swatches with arrows (Hebrew: reversed), Escape closes dialogs and focus returns |
| Tab titles | "לוח בקרה · …" / "סוגי טיפול · …" in Hebrew, English titles in English |
| No Heartwood | after the clean-up: `apps/web/src/styles/` holds only `globals.css`, `design-system/plum-crimson.css`, `vendor/`; no `var(--canvas|--ink|--line|--terra)` anywhere; `rg "cm-(rise|fade|kicker|lift|shimmer|root|num|scroll)" apps/web/src` returns nothing |
| Hooks | hook-inventory.md "After" against "Before" |

## Gates (coordinator, at the end)

```bash
pnpm --filter @clinic/utils build
```

```bash
pnpm turbo run typecheck
```

```bash
pnpm turbo run lint
```

```bash
pnpm turbo run build
```

Tests run only after the owner approves each `[ASK]` task:

```bash
pnpm --filter @clinic/utils test -- src/dashboard src/treatment-type src/patient
```

Cypress only on the test stack, never against the development API.
