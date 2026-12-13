# Quickstart: Patients Redesign (017)

## See it

The owner's dev servers already run from this checkout (web http://localhost:3000, API http://localhost:4000). Do not stop or restart them; do not run `pnpm db:seed`.

1. The document-delete migration must be applied to the development database first (T004, at a moment the owner agrees):

   ```bash
   set -a; source .env; set +a; pnpm --filter @clinic/db exec prisma migrate deploy && pnpm --filter @clinic/db exec prisma generate
   ```

2. Sign in, then open:
   - `/patients` and `/en/patients` — list; search; paging (a clinic with more than 20 patients); an empty clinic (a fresh sign-up).
   - `/patients/new` — form; submit empty; Cancel; save (toast, list opens).
   - `/patients/<id>` — a patient with a date of birth, past and future appointments, notes (some tied to appointments) and documents.
3. Widths: 360, 390, 768, 1024, 1440, 1920px (browser pane `resize_window`), both languages.

## Check

| What | How |
|---|---|
| Look | compare with `apps/web/.impeccable/mocks/round5/app-mockups.html` ("מטופלים", "מטופל חדש", "תיק מטופל" on "בקרוב", "טלפון") |
| No Heartwood | no Heartwood classes in the touched files: `grep -nE '(^|[^-])\b(bg|text|border|ring|shadow)-(ink|surface|line|terra|sage|mist|gold|canvas)' ` and `grep -n 'font-display\|rounded-pill'` return nothing (the `pc-` names such as `pc-teal-ink` and `border-pc-line` do not match) |
| Side menu | each entry jumps; titles clear of the header; current entry follows the scroll; phone tabs sticky |
| Quick actions | "סיכום" opens the note form with focus in Subjective; "תור" opens the new-appointment dialog with the patient chosen; booking updates the appointments and "הטיפול הבא" |
| Delete document | Confirm removes the row and the count; Cancel changes nothing; view / download of the deleted id → 404 (network tab) |
| Keyboard | Tab through the page; open and use both "more" menus with arrows; Escape closes menus and dialogs and focus returns |
| Hooks | hook-inventory.md "After" against "Before" |

## Gates (coordinator, at the end)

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
pnpm --filter @clinic/utils test -- src/patient src/date/display.test.ts
```

```bash
pnpm --filter api test:e2e -- attachment-delete
```

Cypress only on the test stack, never against the development API.
