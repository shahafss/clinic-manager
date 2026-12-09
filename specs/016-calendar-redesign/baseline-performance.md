# 016 — Speed baseline (SC-009, research R19)

## Before (T002, 2026-12-08, `016-calendar-redesign` at 71e4dae, no 016 code)

Conditions: owner's running dev server (web 3000, API 4000), built-in browser, viewport 1440×900, signed in as the seed demo user, Week view, week of 6–12 Dec 2026, five full navigations per page.

**Deviations from T002 as written, and why**:
- **The week has no appointments** in the dev data, so "first `calendar-event-block` appears" never happens. As the proxy for "the week's blocks can be drawn" this records when the appointments response finished (`responseEnd` of `/api/appointments?…`, from Resource Timing, ms since navigation start).
- **Paint timings are not usable**: this session was not open in a window, so the browser pane was hidden and only painted when a frame was captured. FCP and LCP came out equal (≈ 4.5 s, i.e. the tool's wait) on every run. They are recorded for completeness and must not be compared.
- **Iframe measuring is impossible**: the app's security headers forbid framing.
- The cache could not be disabled from the pane; navigations are ordinary reloads (same in T088).

| Page | Appointments response end, ms (5 runs) | Median |
|---|---|---|
| `/calendar` | 360, 346, 444, 319, 314 | **346** |
| `/en/calendar` | 288, 264, 466, 435, 265 | **288** |

Paint (not comparable, hidden pane): LCP/FCP 4488–4572 ms on every run.

T088 must measure the same metric under the same conditions; if the pane is on screen then, also record LCP for information only.

## After (T088)

Recorded 2026-12-09 on `016-calendar-redesign` (uncommitted 016 work on top of 71e4dae, batches A–H), same conditions as T002: owner's running dev server, built-in browser, 1440×900, seed demo user, Week of 6–12 Dec 2026 (no appointments), ordinary reloads. Same metric: `responseEnd` of the first `/api/appointments?…` request, ms since navigation start. The pane was hidden again, so no paint timings.

**Note on `/calendar`**: the browser's locale cookie is now English, so `/calendar` redirects to `/en/calendar` before loading (in T002 it may not have). Its numbers include that redirect.

| Page | Week: appointments response end, ms | Median | T002 median | Change |
|---|---|---|---|---|
| `/calendar` | 606, 343, 336, 341, 376 | **343** | 346 | −1% |
| `/en/calendar` (set 1) | 447, 357, 345, 450, 370 | **370** | 288 | +28% |
| `/en/calendar` (set 2) | 382, 334, 314, 271, 264 | **314** | 288 | +9% |
| `/en/calendar` (all 10) | — | **351** | 288 | +22% |

Month (switching from Week to Month after load, 5 runs per page): the Month appointments request takes 5–14 ms (`/calendar` 14, 12, 11, 9, 5; `/en/calendar` 10, 11, 11, 12, 10), against 7–18 ms for the Week request in the same runs — the same order, within noise. Month's range is about five weeks but the dev data returns it in the same time.

**Reading.** The request itself takes ~10 ms in every run; almost all of the measured time is the page starting up (dev-mode JavaScript, unminified, with HMR) before the request is sent (`startTime` 256–369 ms in set 2). The T002 baseline itself spread 264–466 ms. `/calendar` is within 10%; `/en/calendar` is within 10% in one set of five and 28% over in another, so on the dev server SC-009 cannot be called met or failed for `/en/calendar`. 016 adds code to the calendar route (the daygrid plugin, Month components, the new dialogs), which can move the request start later. A trustworthy comparison needs a production build (`next build` + `next start`) for both commits, which this session does not run (the owner's servers stay untouched). **Reported to the owner as an open point for SC-009.**
