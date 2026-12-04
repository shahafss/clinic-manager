# Lighthouse mobile baseline — current homepage `/` (SC-007, T001)

Date: 2026-12-02. Production build (`pnpm --filter @clinic/web build` + `pnpm start`, localhost:3000), `lighthouse@12.2.1`, `--form-factor=mobile`, headless Chrome, 3 runs.

| Run | Performance | Accessibility | SEO | Best practices | LCP |
|---|---|---|---|---|---|
| 1 (first after server start) | 57 | 96 | 100 | 96 | 5.1 s |
| 2 | 82 | 96 | 100 | 96 | 4.9 s |
| 3 | 92 | 96 | 100 | 96 | 3.4 s |
| **Median** | **82** | **96** | **100** | **96** | **4.9 s** |

Notes:
- Performance is noisy on this machine (57–92); compare T061 with the same method (fresh `next start`, 3 runs, median).
- The build already contained batch A of 014 (Rubik loaded via `next/font`, `pc-page` wrapper in the marketing layout); the page content, header and footer were still the old Heartwood homepage.
