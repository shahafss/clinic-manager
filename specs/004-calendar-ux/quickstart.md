# Quickstart — Verifying Calendar UX (Feature 004)

## Run

```bash
pnpm install
pnpm turbo run dev          # web on :3000, api on :3001 (proxied via /api)
# open http://localhost:3000/he/calendar  (Hebrew/RTL is the primary user's locale)
```

Seed at least: two appointments that **overlap** in time, and one **15-minute** appointment.

## Manual checks

### Desktop (Week, default)

1. **One row per hour** — each hour is a single labelled row; there is **no** empty
   half-hour row between hours. (Issue 1 / G1)
2. **Snap precision** — drag an event; it snaps to :00/:15/:30/:45, not only the hour. (G2)
3. **Default view** — opens in **Week**. (G3)

### Mobile (DevTools → 390×844 or a real phone)

4. **Default view** — opens in **Day** (single wide column). (G3)
5. **Readable block** — the 15-min appointment still shows the patient's **full name**;
   treatment type shows on its own line; nothing is ellipsized to nothing. (Issue 2 / G4)
6. **Status dot** — status shows as a colored **dot** (not a text pill), with the status name
   exposed to VoiceOver/TalkBack. (G5/D8)
7. **Overlap** — the two overlapping appointments show side-by-side or a **"+N more"** link;
   tapping opens a popover listing the rest. (G6)

### RTL

8. Switch to `he` — hour labels, the status dot position, and the popover **mirror** to the
   right-to-left layout with no clipping. (G7)

### Structural parity

9. Resize the window across 640px — the **grid skeleton stays identical** (1 row/hour); only
   row height and the default view differ. (Issue 3 / G8)

## Automated gates (Definition of Done, in order)

```bash
pnpm turbo run typecheck                 # 1) zero TS errors
pnpm --filter web test:e2e               # 2) calendar-renders.cy.ts + calendar-mobile.cy.ts green
pnpm turbo run build                     # 3) production build succeeds (client-bundle gate)
```

Pre-existing dev-branch Cypress failures (22 pass / 8 fail) are unrelated; confirm the count is
unchanged rather than expecting an all-green suite.
