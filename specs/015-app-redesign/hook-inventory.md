# Hook inventory — 015-app-redesign (T001, T072)

## Before

Recorded 2026-12-07 on branch `015-app-redesign` before any 015 source change, by searching `data-testid`, `data-cy` and `testId=` in `apps/web/src/components/`, `apps/web/src/app/[locale]/(auth)/`, `apps/web/src/app/[locale]/error.tsx`, `apps/web/src/app/[locale]/not-found.tsx`, `apps/web/src/app/[locale]/(app)/error.tsx`, `apps/web/src/app/global-error.tsx` and `apps/web/src/app/not-found.tsx`.

| File:line | Element | Hook | Role |
|---|---|---|---|
| components/AppHeader/GuestHeader.tsx:36 | `<header>` | `site-header` | guest header frame |
| components/AppHeader/GuestHeader.tsx:48 | `<div>` | `guest-header` | guest item set |
| components/AppHeader/GuestHeader.tsx:53 | `<Link>` | `logo` | guest wordmark link |
| components/AppHeader/GuestHeader.tsx:70 | `<Link>` | `guest-nav-${key}` (home, features, security, faq) | guest nav links |
| components/AppHeader/GuestHeader.tsx:84 | `<Link>` | `signin-cta` | sign-in link |
| components/AppHeader/GuestHeader.tsx:94 | `<Link>` | `signup-cta` | sign-up link |
| components/AppHeader/GuestHeader.tsx:103 | `<button>` | `mobile-menu-button` | guest menu button |
| components/AppHeader/AppHeader.tsx:69 | `<header>` | `site-header` | signed-in header frame (loading variant) |
| components/AppHeader/AppHeader.tsx:85 | `<header>` | `site-header` | signed-in header frame |
| components/AppHeader/AppHeader.tsx:88 | `<div>` | `logo-slot` | wordmark wrapper, signed-in |
| components/AppHeader/AppHeader.tsx:92 | `<Link>` | `logo` | signed-in wordmark link |
| components/AppHeader/AppHeader.tsx:123 | `<Link>` | `appnav-${segment}` (dashboard, calendar, patients, treatment-types) | header nav links |
| components/AppHeader/AppHeader.tsx:167 | `<button>` | `mobile-menu-button` | signed-in menu button |
| components/AppHeader/MobileNavDrawer.tsx:75 | `<dialog>` | `mobile-nav-drawer` (+ `data-guest` when signed out) | drawer dialog |
| components/AppHeader/MobileNavDrawer.tsx:122 | `<button>` | `mobile-nav-drawer-close` | drawer close button |
| components/AppHeader/MobileNavDrawer.tsx:187 | `<LanguageSwitcher>` | `drawer-language-switcher` (+ `-chip-<locale>`) | guest drawer language switch |
| components/LanguageSwitcher/LanguageSwitcher.tsx:78–79 | `<div>` | `data-cy` + `data-testid` = `testId` (default `language-switcher`; the signed-in drawer uses the default) | language switch root |
| components/LanguageSwitcher/LanguageSwitcher.tsx:97 | `<button>` | `data-cy="${testId}-chip-${locale}"` (+ `aria-pressed`) | language chips |
| components/Logo/Logo.tsx:16 | `<Link>` | `logo` | signed-in drawer wordmark (deleted by T044) |
| components/UserMenu/UserMenu.tsx:84 | `<div role="menu">` | `user-menu` | user menu panel, only while open |
| components/Avatar/Avatar.tsx:25 | `<span>` | `user-avatar` | avatar inside the menu trigger |
| components/GlobalPatientSearch/GlobalPatientSearch.tsx:88 | `<input>` | `global-patient-search` | search input |
| components/GlobalPatientSearchResults/GlobalPatientSearchResults.tsx:47 | `<li>` | `global-patient-search-result` | result row |
| app/global-error.tsx:43 | `<div>` | `global-error-boundary` | last-resort error container |
| app/[locale]/not-found.tsx:10 | `<div>` | `not-found-page` | not-found container |
| app/[locale]/not-found.tsx:20 | `<Link>` | `not-found-home-link` | not-found link |
| app/[locale]/error.tsx:20 | `<div>` | `error-boundary` | locale error container |
| app/[locale]/error.tsx:35 | `<button>` | `error-boundary-retry` | try again |
| app/[locale]/(app)/error.tsx:22 | `<div>` | `app-error-boundary` | in-app error container |
| app/[locale]/(app)/error.tsx:37 | `<button>` | `error-boundary-retry` | try again |
| app/not-found.tsx:13 | `<main>` | `root-not-found` | root not-found |

The four auth pages carry no `data-testid`; existing specs select them by input ids (`email`, `password`, `clinicName`, `fullName`, `confirmPassword`), `button[type="submit"]` and `a[href="/api/auth/google"]`. `Toast` and `RouteLoadingSpinner` carry no hook today (their hooks are new in contracts §5.2).

**Agreement with contracts/ui-contract.md §5.1**: every hook above appears in §5.1 with the same role. Note: in `(app)/error.tsx` the root is a `<main>` and `app-error-boundary` sits on the inner card `<div>`; T056 puts the hook on the `pc-ui` container.

## After

Recorded 2026-12-08 (T072) with the same search over the same files, plus the files 015 created (`components/AppHeader/*`, `components/ui/`, `components/Toast/`, `components/RouteLoadingSpinner/`, `features/auth/`, `features/coming-soon/`, the `reminders` and `receipts` routes). Line numbers are as of batch G.

### Before hooks: where they live now

| Hook | Before | After (file:line, element) | Same role |
|---|---|---|---|
| `site-header` | GuestHeader:36, AppHeader:69/85 (three headers) | AppHeader.tsx:49 `<header>`: one frame for both sets | yes (one element now; T043) |
| `guest-header` | GuestHeader:48 | GuestHeader.tsx:47 `<div>` | yes |
| `logo` | GuestHeader:53, AppHeader:92, Logo:16 | HeaderBrand.tsx:28 `<Link>`, used by both sets and both drawers | yes (Logo.tsx deleted, T044) |
| `guest-nav-${key}` | GuestHeader:70 | GuestHeader.tsx:62 `<Link>` | yes |
| `signin-cta`, `signup-cta` | GuestHeader:84/94 | GuestHeader.tsx:76/86 | yes |
| `mobile-menu-button` | GuestHeader:103, AppHeader:167 | HeaderMenuButton.tsx:31 `<button>`, both sets | yes |
| `logo-slot` | AppHeader:88 | AppHeaderItems.tsx:46 and AppHeader.tsx:64 (the wordmark-only state) | yes |
| `appnav-${segment}` | AppHeader:123 (four) | AppNavLink.tsx:32 `<Link>` (six) | yes |
| `mobile-nav-drawer` (+ `data-guest`) | MobileNavDrawer:75 | MobileNavDrawer.tsx:61 `<dialog>`, `data-guest` at :62 | yes |
| `mobile-nav-drawer-close` | MobileNavDrawer:122 | DrawerGuestContent.tsx:49, DrawerAppContent.tsx:46 | yes |
| `drawer-language-switcher` (+ chips) | MobileNavDrawer:187 | DrawerGuestContent.tsx:88 | yes; the signed-in drawer still uses the default `language-switcher` (DrawerAppContent.tsx:79), as before |
| `language-switcher` root + `-chip-<locale>` | LanguageSwitcher:78–79, :97 | unchanged lines | yes |
| `user-menu` | UserMenu:84 | UserMenu.tsx:71 `<div role="menu">` | yes |
| `user-avatar` | Avatar:25 | Avatar.tsx:15 `<span>` | yes |
| `global-patient-search` | GlobalPatientSearch:88 | GlobalPatientSearch.tsx:100 `<input>` | yes |
| `global-patient-search-result` | GlobalPatientSearchResults:47 | GlobalPatientSearchResults.tsx:49 `<li>` | yes |
| `global-error-boundary` | global-error:43 | global-error.tsx:66 `<div>` | yes |
| `not-found-page` | [locale]/not-found:10 | [locale]/not-found.tsx:18 (root element) | yes |
| `not-found-home-link` | [locale]/not-found:20 | [locale]/not-found.tsx:24 `ButtonLink` to `/`; also app/not-found.tsx:53 | yes (its target and text change by decision D2) |
| `error-boundary` | [locale]/error:20 | [locale]/error.tsx:26 (root element) | yes |
| `error-boundary-retry` | [locale]/error:35, (app)/error:37 | [locale]/error.tsx:32, (app)/error.tsx:34 `Button` | yes |
| `app-error-boundary` | (app)/error:22 (inner card) | (app)/error.tsx:28 (the `pc-ui` root, T056) | yes |
| `root-not-found` | app/not-found:13 `<main>` | app/not-found.tsx:44 `<main>` | yes |

The auth pages keep the input ids (`email`, `password`, `clinicName`, `fullName`, `confirmPassword`), `button[type="submit"]` and `a[href="/api/auth/google"]` that the existing specs select.

### New hooks (contracts §5.2)

| Hook | File:line |
|---|---|
| `appnav-reminders`, `appnav-receipts` | AppNavLink.tsx:32 (from `appNavItems.ts`) |
| `app-header-items` | AppHeaderItems.tsx:44 |
| `header-bell` | AppHeaderItems.tsx:68 |
| `drawernav-*` (six) | DrawerAppContent.tsx:68 |
| `drawer-account-email`, `drawer-signout` | DrawerAppContent.tsx:84, :91 |
| `auth-card`, `auth-form-error` | AuthShell.tsx:32, :47 |
| `coming-soon-page` (+ `data-feature`), `coming-soon-badge`, `coming-soon-back` | ComingSoonPageClient.tsx:31–32, ComingSoon.tsx:23, ComingSoonPageClient.tsx:39 |
| `error-reference` | [locale]/error.tsx:38, (app)/error.tsx:40 |
| `toast-container`, `toast` (+ `data-kind`), `toast-dismiss` | ToastProvider.tsx:69, Toast.tsx:45–46, :67 |
| `route-loading-spinner` | RouteLoadingSpinner.tsx:13 |

**Result:** every "Before" hook exists on an element with the same role, and every §5.2 hook is present. The one hook removed with its file is `logo` in Logo.tsx: the same hook now comes from HeaderBrand. In the browser, the T046 and T064 checks found `site-header`, `logo`, `appnav-*`, `mobile-menu-button`, `mobile-nav-drawer`, `mobile-nav-drawer-close`, `user-avatar`, `user-menu`, `auth-card`, `coming-soon-page`, `not-found-page` and `app-error-boundary` on the running pages.
