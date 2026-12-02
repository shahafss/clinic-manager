# UI Contract: Public homepage, legal pages and guest header

**Feature**: `014-homepage-redesign` | **Date**: 2026-12-02

The feature exposes no API. Its external interface is the set of public URLs, in-page anchors, rendered landmarks and the test hooks that Cypress relies on. Anything not listed here is free to change during implementation.

## 1. Routes

| URL (he = default, no prefix) | URL (en) | Rendering | Header | Footer | Notes |
|---|---|---|---|---|---|
| `/` | `/en` | Server-rendered Server Component | guest header (signed-out) / unchanged app header (signed-in) | plum footer | FR-001 |
| `/privacy` | `/en/privacy` | Server-rendered Server Component | same | plum footer | 404 (`notFound()`) until `LEGAL_PAGES_AVAILABLE[locale]` includes `privacy` (FR-010b) |
| `/terms` | `/en/terms` | Server-rendered Server Component | same | plum footer | same rule for `terms` |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | `/en/...` | unchanged | **guest header restyled** | none (unchanged) | page bodies keep Heartwood (FR-015, SC-009) |
| app routes (`/dashboard`, `/calendar`, `/patients`, `/treatment-types`, …) | | unchanged | unchanged signed-in header; loading frame = signed-in header without search/bell/user menu | none | research R4 |

No route is added under `(app)`; no middleware change; no API call is added (FR-037). The only API call on the homepage is the existing `GET /api/auth/me` made by `useCurrentUser` (header + footer account links).

## 2. In-page anchors

| Anchor | Target section | Linked from |
|---|---|---|
| `#features` | Capabilities overview | header "Features", footer, hero "all capabilities" |
| `#security` | Security & privacy | header, footer |
| `#faq` | FAQ | header, footer |
| `#top` (`<main id="top">`) | page top | header "Home", wordmark (header + footer), as `/#top` |

From any other page showing the guest header, these links go to `/{locale-prefix}#id` (FR-008a). Sections set `scroll-margin-top` ≥ header height. Smooth scrolling only under `prefers-reduced-motion: no-preference`.

## 3. Landmarks and headings (FR-033)

- One `<header>` (site header), one `<main>`, one `<footer>` (contentinfo).
- Exactly one `<h1>` (hero, two lines). Each section has one `<h2>`. Cards, security points: `<h3>`. FAQ questions are `<summary>` elements inside `<details>`; the first `<details>` has `open`.
- Header `<nav aria-label={header.nav.label}>`; footer `<nav aria-label={marketing.footer.navLabel}>` and `<nav aria-label={marketing.footer.legalLabel}>` (legal nav rendered only when at least one legal page is available).
- Decorative shape SVGs: `aria-hidden="true"`, `focusable="false"`.
- Product images: `<img alt>` from messages in the page language.

## 4. Test hooks (`data-testid`)

Stable hooks for Cypress. Existing hooks that the signed-in header uses are **unchanged**.

| Hook | Element |
|---|---|
| `site-header` | header (existing, kept for both states) |
| `guest-header` | guest header root (inside `site-header`) |
| `logo` | wordmark link in the header (existing id kept) |
| `guest-nav-home` / `guest-nav-features` / `guest-nav-security` / `guest-nav-faq` | header nav links |
| `signin-cta` | header "sign in" link (existing id kept) |
| `signup-cta` | header "open an account" link |
| `mobile-menu-button`, `mobile-nav-drawer`, `mobile-nav-drawer-close` | existing, kept |
| `language-switcher` (+ `data-cy="language-switcher-chip-<locale>"`) | existing, kept (header instance) |
| `drawer-language-switcher` | guest mobile-drawer instance (distinct id; chips are `drawer-language-switcher-chip-<locale>`) |
| `footer-language-switcher` | footer instance (distinct id to keep existing selectors unique) |
| `marketing-home` | `<main>` of the homepage (existing id kept) |
| `hero`, `hero-calendar` | hero section, hero `<picture>` |
| `section-record`, `section-reminders`, `demo-notice`, `section-types`, `section-capabilities`, `section-security`, `section-faq` | sections |
| `type-card`, `capability-card`, `security-point`, `faq-item` | repeated items |
| `site-footer` | footer |
| `footer-signin`, `footer-signup`, `footer-dashboard` | footer account links (one pair or the dashboard link) |
| `footer-privacy`, `footer-terms` | legal links (present only when published) |

Entrance attributes (also usable by tests): `data-entrance="start|end"` on sections 2–8 that animate (see data-model §7), `data-entrance-stagger` on card containers; the class `pc-sr` on `<html>` while the entrance is armed; class `pc-in` on entered elements.

## 5. Behavioural contract

1. Without JavaScript, every section's content is present and visible in the server HTML (FR-036). No element is rendered with `opacity:0` or off-screen transforms in server HTML.
2. With `prefers-reduced-motion: reduce`, `pc-sr` is never added; no transform or opacity transition runs.
3. With motion allowed: each animated section enters once per page view; `document.documentElement.scrollWidth` never exceeds `window.innerWidth` (FR-030, FR-035); the hero and footer never animate.
4. A signed-in visitor sees the unchanged app header and, in the footer, `footer-dashboard` instead of `footer-signin`/`footer-signup` (FR-019).
5. The `<html lang dir>` is `he`/`rtl` on `/` and `en`/`ltr` on `/en` (existing).
6. Metadata: `<title>` = `marketing.meta.title` with no " · Clinic Manager" suffix; `description`, `og:title`, `og:description`, `og:locale` from `marketing.meta.*` in the page language (FR-024, FR-026).
