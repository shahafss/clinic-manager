# 017 — Speed baseline (SC-009, research R19)

## Before (T002) — 2026-12-10, `1ea0eba`, before any 017 code change

**Conditions**: the owner's running dev server (web 3000, API 4000), built-in browser, viewport emulated at 1440×900, signed in as the demo clinic, Hebrew (`/patients`, no locale prefix). One warm-up load per page (discarded), then five loads each.

**Patient used**: `c66f263dff2d07e2381912433` (5 appointments, 3 clinical notes, 2 documents).

**Method, and how it differs from T002's wording**:
- The tool cannot disable the browser cache. The dev server serves pages `no-store` and scripts `no-cache, must-revalidate`, so every load revalidates every file; only unchanged bodies are reused (304). Same for T091.
- The app forbids framing (security headers) and `window.open` navigates the same tab, so a script cannot watch the page from outside while it loads. Each run is a top-level navigation; after the target elements are present, one script reads the Resource Timing entries.
- **Metric used**: "data ready" = the moment (ms from navigation start) the last API response the target elements need has finished:
  - list: `GET /api/patients?…` (the `patient-row` source);
  - patient page: the latest of `GET /api/patients/:id`, `GET /api/appointments?…` (`patient-appointment-history`), `GET /api/patients/:id/soap-notes` (`unlinked-notes-section`), `GET /api/patients/:id/attachments` (`attachment-item`).
  Each run also confirmed all target elements were present.
- **LCP is not usable here**: the Browser pane was not on screen (the session had no open window), so the page paints only when a tool reads it; LCP values (600 ms to 28 s) tracked the tool's own timing, not the page. LCP is recorded for completeness and not compared.

| Page | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | **Median** |
|---|---|---|---|---|---|---|
| `/patients` — data ready (ms) | 353 | 319 | 483 | 276 | 255 | **319** |
| `/patients/c66f…` — data ready (ms) | 336 | 292 | 356 | 466 | 328 | **336** |
| `/patients` — LCP (ms, not comparable) | 7240 | 28588 | 736 | 608 | 7672 | — |
| `/patients/c66f…` — LCP (ms, not comparable) | 6044 | 6040 | 5844 | 5992 | 6032 | — |

Requests per load (before): list 3 (`auth/refresh`, `auth/me`, `patients?`); patient page 6 (`auth/refresh`, `auth/me`, `patients/:id`, `appointments?`, `patients/:id/attachments`, `patients/:id/soap-notes`). The plan expects one more on the patient page after 017 (`treatment-types?includeArchived`), and the history query shared by the page client and the section (one request, not two).

## After (T091) — 2026-12-10, after batches A–I and J1 (uncommitted working tree)

**Conditions**: the same as before: the owner's dev server, built-in browser, 1440×900, Hebrew, same patient, one warm-up load then five, same "data ready" metric. Difference: this time the Browser pane was on screen. No test run or build was running (the load was checked first).

**First measurement** (before T091a):

| Page | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | **Median** | vs before |
|---|---|---|---|---|---|---|---|
| `/patients` — data ready (ms) | 506 | 336 | 309 | 269 | 359 | **336** | +17 ms (+5%) ✓ |
| `/patients/c66f…` — data ready (ms) | 388 | 414 | 398 | 381 | 369 | **388** | +52 ms (+15%) ✗ |

**Breakdown of the patient page**: the four data requests and `treatment-types` start together right after `auth/refresh` and finish within about 25 ms. The delay was before the first API call: `auth/refresh` started at about 400 ms on the patient page and about 270 ms on the list, because the page's JavaScript loads first. The patient page loaded about 1.4 MB more development JavaScript than the list. Part of it was the quick-appointment dialog (`AppointmentModal` and its dependencies), which 017 imported eagerly. **T091a** loads that dialog only when it opens (`next/dynamic`).

**After T091a**:

| Page | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | **Median** | vs before |
|---|---|---|---|---|---|---|---|
| `/patients/c66f…` — data ready (ms) | 381 | 346 | 352 | 357 | 349 | **352** | +16 ms (+4.8%) ✓ |

`auth/refresh` now starts at 226–248 ms, and the page's development JavaScript went from 10,128 KB to 9,743 KB. The quick appointment still opens with the patient chosen.

**Requests per load (after)**:
- List: 3, as before.
- Patient page: 7. That is the 6 before plus `treatment-types?includeInactive=true`, as the plan expected. The history query shared by the page and the section is one request.

**Result**: SC-009 is met on development timings. The list is +5% and the patient page +4.8%, both inside the 10% tolerance. `date-fns` still loads on the patient page through `@clinic/utils/date`, as the old page did through `formatDobWithAge`, so it is not new.
