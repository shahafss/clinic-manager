# Speed baseline — 015-app-redesign (T002, T073)

## Before (T002, 2026-12-07)

Method: the built-in browser on the owner's running dev server (`localhost:3000`, development mode), viewport 1280×800, Hebrew. Each page was loaded five times by navigation; after each load the largest-contentful-paint entries were read with a buffered `PerformanceObserver` 2.5 s after load. The built-in browser has no DevTools cache switch, so the HTTP cache was **not** disabled; T073 must use the same method. Development-mode figures are noisy and are only for a before/after comparison on the same server.

| Page | State | LCP runs (ms) | Median LCP (ms) | Header height (`[data-testid="site-header"]`) |
|---|---|---|---|---|
| `/dashboard` | signed in | 436, 332, 400, 348, 356 | **356** | 64px |
| `/` | signed out | 512, 380, 368, 352, 372 | **372** | 78px |
| `/login` | signed out | 576, 340, 296, 356, 304 | **340** | 78px |

## After (T073, 2026-12-08)

Same method, server, viewport and language as T002. The dev server had been running for many hours and many hot reloads since the baseline. Batch H's CSS change had landed before these runs.

| Page | State | LCP runs (ms) | Median LCP (ms) | vs. baseline | LCP element | Header height |
|---|---|---|---|---|---|---|
| `/dashboard` | signed in | 436, 944, 464, 468, 476, 568, 720, 452 (8 runs) | **472** | +33% | `h1` greeting (dashboard content, Heartwood, not changed by 015) | 78px |
| `/` | signed out | 476, 416, 472, 356, 428 | **428** | +15% | hero `img` (014 homepage, not changed by 015) | 78px |
| `/login` | signed out | 408, 352, 460, 820, 404 | **408** | +20% | subtitle `p` (015 auth card) | 78px |

**Result: above the 10% tolerance (D20) on all three pages. Investigated; not attributed to 015.**

- **All three pages rose, including those whose LCP element 015 did not change.** `/` rose 15% although its LCP element is 014's hero image and 015 changed only the header there. The dashboard's LCP is its greeting `h1`, which renders after the `/auth/me` call to the dev API; that page has the widest spread (436–944ms) and TTFB values from 94 to 213ms between runs. A rise this even across pages, of this size, points to the state of the development server rather than page content.
- **015 adds no request.** On `/login` the page loads 7 preloaded font files and Geist, all from the HTTP cache (0 bytes transferred, 0ms). There are 3 CSS files and 29 JS chunks (development mode). 015 dropped the Newsreader face (research R19) and added no image, script or API call.
- **Header height** is 78px on all three pages (SC-009 met; the dashboard was 64px before).
- **What was not possible:** a same-session A/B against HEAD. That would need either switching the working tree, which the owner's git rules forbid, or a second dev server, which the server rules forbid. Development-mode LCP is also not a production measure.
- **Suggested check for the owner:** compare Lighthouse on the PR's preview deploy (production build) against `master`'s deploy for `/`, `/login` and `/dashboard`.
