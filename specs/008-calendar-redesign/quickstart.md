# Quickstart — Calendar Redesign

## Run

```bash
pnpm install
pnpm turbo run dev          # web on :3000, api on :3001
# open http://localhost:3000/<locale>/calendar  (try he for RTL and en for LTR)
```

## What changed (visual)

- **Toolbar**: title/subtitle block, circular prev/next, Today pill (active =
  terracotta-soft), segmented Day/Week toggle, circular terracotta `+`.
- **Event blocks**: tinted fill + treatment accent stripe + ink text + time &
  status dot; cancelled appointments faded + struck-through.
- **Grid**: hairline `--line` borders, today column tinted, weekends shaded,
  terracotta now-indicator with dot.
- **Mobile week**: Agenda ↔ Columns segmented toggle (Agenda = chronological
  week list; Columns = 3-up scrollable time grid). Resize ≤640px to see it.

## Verify behavior is preserved (must still work)

- Click an empty slot → create modal; click an event → details → edit.
- Drag an event / resize it → persists (React Query mutation).
- Prev / Next / Today navigate; Day/Week toggle switches view.
- Window navigation still drives `useAppointmentList` (network tab: query
  refires on range change).
- Mobile: toggling Agenda↔Columns does **not** refetch redundantly; navigation
  works in both modes.

## Gates (Definition of Done — constitution §7, run in order)

```bash
pnpm turbo run typecheck                 # 1. zero TS errors
pnpm --filter web test:e2e               # 2. Cypress: existing calendar flows + new toolbar/event/agenda specs
pnpm --filter @clinic/utils test         #    Jest: new calendar utils (tint, grouping)
pnpm turbo run build                     # 3. REQUIRED — catches Next.js client/server & bundling issues
```

## Token-compliance check

```bash
# No arbitrary hex in the touched components (per-event colorHex via style is the only exception):
grep -rnE '#[0-9a-fA-F]{3,6}' apps/web/src/features/calendar/components || echo "clean"
# fullcalendar.css must reference only var(--…) / color-mix(var(--…)):
grep -nE '#[0-9a-fA-F]{3,6}' apps/web/src/styles/vendor/fullcalendar.css || echo "clean"
```
