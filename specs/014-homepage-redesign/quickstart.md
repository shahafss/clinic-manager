# Quickstart: Homepage Redesign (014)

How to see and check the feature locally. Test commands are listed for reference only: **ask the owner before writing or running any test**, and run only the minimum needed.

## 1. Run

```bash
pnpm install
pnpm turbo run dev
```

- Hebrew homepage: http://localhost:3000/
- English homepage: http://localhost:3000/en
- Guest header on auth pages: http://localhost:3000/login, http://localhost:3000/signup
- Legal pages (404 until the owner's text is in and `LEGAL_PAGES_AVAILABLE` lists them): http://localhost:3000/privacy, http://localhost:3000/terms

## 2. Compare with the approved references

Open side by side (the references are static HTML, open them directly in a browser):

| Check | Reference | Live page |
|---|---|---|
| Desktop page, 1440px, Hebrew (SC-001) | `apps/web/.impeccable/mocks/round3/homepage-approved.html` | `/` at 1440px |
| Phone hero, 390px (SC-001) | `apps/web/.impeccable/mocks/round3/phone-hero-options.html` (option A) | `/` at 390px |
| Scroll entrance (FR-035) | `apps/web/.impeccable/mocks/round4/scroll-entrance.html` (option 5, Calm, hero Still) | `/` scrolled top to bottom |

## 3. Manual checks (owner review at Phase D)

1. Widths 360 / 768 / 1024 / 1440 / 1920, both languages: no sideways scroll, every section present, "open an account" reachable from the top (SC-003, SC-005). In DevTools: `document.documentElement.scrollWidth <= innerWidth` while scrolling.
2. Hero calendar hangs ~44px below the hero band and never covers the next section's text (FR-002, FR-030b).
3. Nav links Features / Security & privacy / FAQ scroll to their sections; Home and the wordmark go to the top; from `/login` they open the homepage at the section (FR-008a).
4. FAQ: first answer open; questions open/close by click, Enter/Space; works with JavaScript disabled (US1-6).
5. JavaScript disabled: whole page readable (FR-036).
6. macOS System Settings → Accessibility → Display → Reduce motion: no section moves (FR-035).
7. Signed in: app header unchanged; footer shows "go to your dashboard" instead of the account links (FR-019); `/dashboard` header never flashes the plum/crimson guest header while loading (SC-009).
8. Read every string, the tab title and the link preview in both languages against FR-021/FR-024 (SC-002, SC-004).
9. 200% browser zoom at 1440px: usable, no sideways scroll.
10. Lighthouse (mobile) on `/` vs the baseline recorded before implementation (SC-007).

## 4. Re-exporting the product screens (after a rename, SC-008)

```bash
cd apps/web/.impeccable/mocks/export && pnpm install --ignore-workspace && pnpm exec playwright install chromium && node export_screens.mjs
```

Outputs overwrite `apps/web/src/features/marketing/assets/*.png`. Change `marketing.wordmark` in `apps/web/messages/he.json` and `en.json` for the text name.

## 5. Gates (Definition of Done, constitution)

```bash
pnpm turbo run typecheck
```

```bash
pnpm --filter @clinic/utils test
```

```bash
pnpm --filter web test:e2e -- --spec cypress/e2e/homepage-redesign.cy.ts
```

The signed-in case logs in with an existing local account when `CYPRESS_HOMEPAGE_TEST_EMAIL` and `CYPRESS_HOMEPAGE_TEST_PASSWORD` are set (for example the "Local test accounts" entry in `.env.example`). Without them each run signs up a disposable clinic through `/api/auth/signup`; it is not cleaned up while `/api/test/reset-and-seed` is unavailable (API not running with `NODE_ENV=test`).

```bash
pnpm turbo run build
```
