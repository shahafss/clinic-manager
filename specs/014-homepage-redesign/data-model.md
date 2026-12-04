# Data Model: Homepage Redesign

**Feature**: `014-homepage-redesign` | **Date**: 2026-12-02

This feature has **no database, API or persisted-state changes** (FR-037). Its "entities" are content and configuration held in the web app: translation messages, a legal-page availability constant, static images, and design tokens. This document fixes their shape so the implementation and tests agree.

---

## 1. Homepage copy — `apps/web/messages/{he,en}.json` → `marketing.*`

The whole existing `marketing` namespace is **replaced** (old keys deleted, FR-022). Both files MUST have identical key sets (SC-004). Hebrew values are copied verbatim from `apps/web/.impeccable/mocks/round3/homepage-approved.html`; English values are translations approved by the owner at the Phase D gate.

```text
marketing
├── wordmark                      "קליניקה" (both locales; FR-025 single place per language)
├── meta
│   ├── title                     tab title; uses {brand}
│   ├── description               search-result description
│   ├── ogTitle                   link-preview title; uses {brand}
│   └── ogDescription             link-preview text
├── hero
│   ├── titleLine1                "אתם מטפלים."
│   ├── titleLine2                "אנחנו על כל השאר."
│   ├── lead                      rich text: <b>…</b> lead-in + rest
│   ├── allCapabilities           outline button → #features
│   └── calendarAlt               alt text for both calendar images (FR-034)
├── record          { title, lead (rich <b>), imageAlt }
├── reminders       { title, lead (rich <b>), imageAlt }
├── demoNotice                    demo-data notice (FR-006)
├── types
│   ├── title, lead (rich <b>), note
│   └── items.{acupuncture|cupping|tuina|herbs}.{name, kind, duration}
├── capabilities
│   ├── title, lead
│   └── items.{calendar|records|summaries|reminders|receipts|assistant}.{title, body}
├── security
│   ├── title, lead, privacyLink
│   └── items.{separation|signIn|documents|connection}.{title, body}
├── faq
│   ├── title
│   └── items.{audience|install|hebrew|reminders|assistant|access}.{question, answer}
└── footer                        (anchor and account link labels reuse header.guest.*)
    ├── navLabel, legalLabel
    ├── copyright                 "© {year} {brand}. …"  ICU args
    ├── privacy, terms
    └── dashboard                 signed-in replacement for the account pair (FR-019)
```

Rich-text tags used: `<b>` (emphasis, plum), `<ltr>` (wraps left-to-right fragments → `<bdi dir="ltr">`, FR-028), `<br>` not used — the two-line headline is two keys.

**Validation rules**
- No value in either file may contain: a rating, a clinic/customer count, a city or country claim, a price, "free"/"חינם"/"בחינם" (FR-021, FR-022, FR-024).
- Capabilities not yet available may only be: WhatsApp reminders, receipts, AI assistant (FR-023).
- `{brand}` is the only way the product name appears in `meta.*` and `footer.copyright`; components pass `marketing.wordmark` as `brand`.

## 2. Guest header copy — `messages/{he,en}.json` → `header.*`

```text
header
├── guest
│   ├── home, features, security, faq    nav labels (Hebrew: בית / יכולות / אבטחה ופרטיות / שאלות נפוצות)
│   ├── signIn                            "כניסה"
│   ├── openAccount                       "פתחו חשבון"
│   └── homeAria                          aria-label for the wordmark link; uses {brand}
├── nav.label, nav.labelMobile            kept
├── mobile.openMenu, mobile.closeMenu     kept
├── cta.openDashboard                     kept (signed-in drawer)
├── signIn                                DELETED once the guest branches use header.guest.signIn (T035)
└── nav.features, nav.about, cta.tour     DELETED (guest-only, replaced by header.guest.*)
```

## 3. Legal pages — `apps/web/src/features/marketing/legal/{locale}/{privacy,terms}.json` and `LEGAL_PAGES_AVAILABLE`

```text
{ "title": string, "updated": string, "sections": [ { "heading": string, "body": string[] } ] }
```
- Kept out of `messages/*.json` (the locale layout passes all messages to the client provider on every route). Validated with a Zod schema (`legalSchema.ts`) on render; invalid → `notFound()`.
- Text is **owner-supplied** (FR-010b). Until supplied, the file does not exist for that locale.
- `apps/web/src/features/marketing/legal.ts`:
  ```ts
  export const LEGAL_PAGES_AVAILABLE: Readonly<Record<Locale, readonly LegalPage[]>> = { he: [], en: [] };
  ```
  where `LegalPage = 'privacy' | 'terms'`. Publishing a page for a locale = adding it to that locale's list in the same change that adds its file.
- State: `unavailable` (route → `notFound()`, no footer/security link) → `available` (route renders, links shown).

## 4. Product-screen images — `apps/web/src/features/marketing/assets/`

| File | Source (mockup) | Shown | Alt key |
|---|---|---|---|
| `hero-calendar-week.png` | `round3/homepage-approved.html` hero `.art` (week + 2 floating cards) | ≥ 640px | `marketing.hero.calendarAlt` |
| `hero-calendar-phone.png` | `round3/phone-hero-options.html` option A (3-day crop + reminder card) | < 640px | `marketing.hero.calendarAlt` |
| `patient-record.png` | `round3/homepage-approved.html` record band `.art` | all | `marketing.record.imageAlt` |
| `whatsapp-conversation.png` | `round3/homepage-approved.html` reminders band `.art` | all | `marketing.reminders.imageAlt` |

Rules: CSS display size = half the intrinsic pixel size (2× exports); positions/offsets come from `assets/geometry.json` (T002); exported at 2× device scale, transparent background, Hebrew only, not mirrored in English (FR-007a, FR-027); content fictional (FR-007); renaming the product = re-export (SC-008).

## 5. Treatment-type example cards (page text, not images)

Fixed list of four, in this order, each with a colour pair from the reference (`t1`…`t4` tints):

| key | Hebrew name | kind | duration | tint (bg / fg) |
|---|---|---|---|---|
| acupuncture | דיקור | טיפול המשך | 45 דקות | `#D9F2E9` / `#0C5A4B` |
| cupping | כוסות רוח | טיפול קצר | 30 דקות | `#DDEAFB` / `#1B4B86` |
| tuina | טווינא | טיפול מלא | 60 דקות | `#E8E1FB` / `#4A2F9E` |
| herbs | צמחי מרפא | התאמת פורמולה | 30 דקות | `#FBEBD2` / `#7F4708` |

The tints are added as `--pc-tint-{1..4}-bg/-fg` tokens. The list is a typed constant in `apps/web/src/features/marketing/content.ts` (keys + tint index only; text from messages).

## 6. Design tokens — `apps/web/src/styles/design-system/plum-crimson.css`

| Token | Value | Role (FR-011) |
|---|---|---|
| `--pc-plum` | `#3A2540` | headings, footer ground |
| `--pc-body` | `#3B3640` | body text |
| `--pc-crimson` / `--pc-crimson-hover` | `#C22450` / `#9E1A3F` | primary CTA |
| `--pc-teal` | `#0C7C88` | links on white, logo, focus ring |
| `--pc-teal-ink` | `#0A6470` | links/text on ice (contrast, research R13) |
| `--pc-teal-soft` | `#D9F0F2` | icon chips |
| `--pc-ice` | `#E4F1F5` | band ground |
| `--pc-lavender` `--pc-mint` `--pc-yellow` `--pc-pink` | `#D8D2F2` `#9BDCC6` `#F8E496` `#F7BBD1` | decorative shapes |
| `--pc-hair` | `#E7E9EC` | hairlines |
| `--pc-quiet` | `#6A6470` | notes, demo notice |
| `--pc-footer-text` / `--pc-footer-muted` | `#E9E2EC` / `#CFC4D4` | footer text on plum |
| `--pc-tint-{1..4}-bg/-fg` | see §5 | treatment cards |
| `--pc-ease` | `cubic-bezier(.22,.61,.36,1)` | entrance easing |

Tailwind exposure: `theme.extend.colors.pc.*` and `theme.extend.fontFamily.pc = ['var(--font-rubik)', 'system-ui', 'sans-serif']`.

## 7. Sections and their entrance (FR-001, FR-035)

| # | Section | id (anchor) | Ground | Screen side (he) | `data-entrance` | Stagger children |
|---|---|---|---|---|---|---|
| 1 | Hero | — | ice | calendar on the left (end) | none (still) | — |
| 2 | Patient record | — | white | right (start) — opposite the hero calendar | `start` | — |
| 3 | WhatsApp reminders | — | ice | left (end) | `end` | — |
| 4 | Demo-data notice | — | white | — | none (never hidden; too small to count in the alternation) | — |
| 5 | Treatment types | — | white | — | `start` | 4 type cards |
| 6 | Capabilities | `features` | ice | — | `end` | 6 cards |
| 7 | Security & privacy | `security` | white | — | `start` | 4 points |
| 8 | FAQ | `faq` | ice | — | `end` | 6 questions |
| 9 | Footer | — | plum | — | none (still) | — |

"start" = slides in from the reading-start side (right in Hebrew, left in English). The demo notice sits directly after the reminders band (FR-001, FR-006) and is always visible.
