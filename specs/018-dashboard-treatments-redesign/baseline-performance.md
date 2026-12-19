# 018 — Speed baseline (SC-010, research R24)

## Before (T002)

Recorded by T002 before any 018 code change, on the owner's running dev server (web 3000, API 4000), built-in browser, viewport 1440×900, signed in, Hebrew. One warm-up load per page (discarded), then five loads each. Metric "data ready" (ms from navigation start) from Resource Timing:

- `/dashboard`: the latest of the six `GET /api/dashboard/*` responses (`agenda`, `metrics`, `action-items`, `follow-ups`, `birthdays`, `activity`);
- `/treatment-types`: `GET /api/treatment-types?includeInactive=true`.

Also recorded: requests per load and the number of font files downloaded.

### Results — 2026-12-15, `b6b0dc6`, no 018 code

Conditions: dev servers started from this checkout for this session (with the owner's OK; the owner's were down), built-in browser, 1440×900, signed in as the seed demo clinic, Hebrew. One warm-up load, then five. The Browser pane was not on screen (as in 016 and 017), so no paint timings. The dev server serves pages `no-store` and revalidates scripts.

| Page | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | **Median** | 10% limit |
|---|---|---|---|---|---|---|---|
| `/dashboard` — data ready (ms) | 294 | 265 | 239 | 271 | 250 | **265** | 292 |
| `/treatment-types` — data ready (ms) | 281 | 269 | 256 | 260 | 229 | **260** | 286 |

| Per load | `/dashboard` | `/treatment-types` |
|---|---|---|
| API requests | 8 (`auth/refresh`, `auth/me`, and the six `dashboard/*`) | 3 (`auth/refresh`, `auth/me`, `treatment-types?includeInactive=true`) |
| All resources | 55 | 45 |
| Font files | 8 (7 app fonts + Next's own dev overlay font `geist-latin`) | 8 (same) |

### What the dashboard showed (SC-004), 2026-12-15 about 11:10, demo clinic

| Piece | Value |
|---|---|
| Heading | "יום שלישי, 15 בדצמבר", "בוקר טוב, ד"ר", "יש לך 0 פגישות היום" |
| Today's appointments | none (empty line) |
| Treatments this week / this month | 0 / 1 |
| Active patients | 30 |
| Treatment mix | 1 type: ביקורת מעקב 1 (total 1) |
| Needs attention | none (empty line) |
| Birthdays | 1 row: יעל נחמיאס, 78, today |
| Follow-ups | 30 rows, longest first: Tomer Vaknin (16 weeks), Maya Ohayon, Rivka Stern, אבי מזרחי, איתי ברקוביץ, דוד אשכנזי, אסתר כהן-ברוך, Elias Haddad, Miriam Shapiro, נועה קפלן, סיגלית ארד, אגם פורת, Daniel Peretz, נטע וייס, Aharon Mizrachi (15 weeks each), Nadav Friedman, תמר גולדשמיט, ליאור שמש, רותם סבן, יהודית פרלמן, יעל נחמיאס, חנה רוזנברג, Gideon Alter, רון אלמוג, יוסי אברמוביץ, עומר לוינסון, שירה דהן, Orit Ben-Haim, עדי בן-שמעון, מיכל שטרן (14 weeks each) |
| Recent activity | 10 rows, all "new patient", 17 Sept 10:17: יהודית פרלמן, עדי בן-שמעון, Aharon Mizrachi, סיגלית ארד, נטע וייס, Maya Ohayon, אסתר כהן-ברוך, Rivka Stern, אגם פורת, רותם סבן |
| Treatment types | 7 (6 active, 1 inactive): ביקורת מעקב 30/₪180, דיקור יבש 30/₪220, טיפול פיזיותרפיה 45/₪280, ייעוץ כללי 60/₪300, עיסוי רקמות עמוק 60/₪350, שיקום ספורט 45/₪320, הערכה ראשונית (בארכיון) 90/₪400 inactive |

## After (T063) — 2026-12-15, about 22:00, after batch I

Same conditions: the same dev servers, built-in browser (pane not on screen), 1440×900, seed demo clinic, Hebrew, one warm-up load, then five. A coding agent was also working on this Mac (reading files, no test or build).

| Page | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | **Median** | Before | Limit | Result |
|---|---|---|---|---|---|---|---|---|---|
| `/dashboard` — data ready (ms) | 392 | 282 | 325 | 271 | 272 | **282** | 265 | 292 | within 10% (+6%) |
| `/treatment-types` — data ready (ms) | 255 | 236 | 241 | 252 | 260 | **252** | 260 | 286 | within 10% (−3%) |

| Per load | `/dashboard` before → after | `/treatment-types` before → after |
|---|---|---|
| API requests | 8 → 8 (the same ones) | 3 → 3 (not listed by name this time) |
| All resources | 55 → 47 | 45 → 40 |
| Font files | 8 → 4 (3 Rubik + Next's own dev overlay font) | 8 → 4 |

The dashboard's first run (392) was still slow after the single warm-up, so its median sits close to the limit; the last two runs were 271 and 272.

### What the pages show now (SC-004), compared with T002

| Piece | Result |
|---|---|
| Today's appointments, treatments this week / month (0 / 1), patients (30), treatment mix (ביקורת מעקב 1), needs attention (none), birthdays (יעל נחמיאס, 78, today) | the same |
| Follow-ups | the same 30 patients in the same order. Nadav Friedman, תמר גולדשמיט and ליאור שמש now read 15 weeks instead of 14: the server counts whole weeks, and their last visits were on the afternoon of 1 September, so they passed 15 weeks between the two readings |
| Recent activity | the same 10 rows in the same order, showing the date (17 בספט׳) |
| Treatment types | the same 7 (6 active, 1 inactive), same durations and prices |

Only wording and layout differ (the ✎ texts of data-model §6).
