<!-- SPECKIT START -->

# ClinicManager SaaS - AI Developer Instructions

## 1. AI Behavior & Tone

- **Write code directly:** Skip pleasantries, apologies, and overly verbose explanations.
- **No placeholders:** Do not use `// ... existing code` or `// implement logic here`. Output complete, functional code blocks when editing or creating files.
- **Think step-by-step:** When proposing architectural changes or debugging, briefly outline your logic before writing code.

## 2. Tech Stack & Project Structure

- **Monorepo:** pnpm workspaces + Turborepo.
- **Frontend (`apps/web`):** Next.js 14+ (App Router), React 18.
- **Backend (`apps/api`):** NestJS 10 (Node.js, Express adapter).
- **Database (`packages/db`):** PostgreSQL 16 + Prisma 5.
- **Shared (`packages/shared`):** Zod schemas and inferred TS types.
- **Utils (`packages/utils`):** Pure TS functions for dates, money, pure logic.
- **Styling:** **Tailwind CSS** is the mandated styling system for all NEW UI mapped to the **Plum & Crimson** design-system tokens (`--pc-*` in `apps/web/src/styles/design-system/plum-crimson.css`, Tailwind `pc` colours, `font-pc` = Rubik; introduced by feature 014). The **Heartwood** design system is **DEPRECATED**: it stays on screens not yet redesigned, is not extended, and is migrated by re-skin features (constitution v1.4.0, Principle VII). **CSS Modules are DEPRECATED** — do not create new `*.module.css` files. Existing CSS-Modules code remains in place and is migrated opportunistically, not rewritten wholesale. No Emotion, no styled-components, no inline styles.

## 3. Strict Coding Standards & Architecture (CRITICAL)

- **SOLID Principles:** Strictly adhere to SOLID principles across the entire codebase. Ensure Single Responsibility (especially for services and utils) and Dependency Inversion.
- **Keep it Simple:** Avoid premature or unnecessary abstractions and wrapper functions. Do not over-engineer solutions; keep the code straightforward and readable.
- **Separation of Concerns:** NEVER write utility functions, formatting logic, or date math inline within React components or NestJS controllers/services. Extract pure logic into dedicated functions inside `packages/utils/`.
- **Variables:** Use `const` by default. Avoid using `let` unless mutability is strictly and absolutely required.
- **Next.js (React) — "SPA inside Next.js":**
  - **Public marketing pages** (the `(marketing)` route group, e.g. `/`) are Server Components — keep them server-rendered for SEO and fast initial load.
  - **The authenticated dashboard** — every route, layout, and component under `/dashboard` and in authenticated `features/*` — defaults to Client Components (`"use client"`). Each dashboard `page.tsx` is a thin Server Component shell that owns only `metadata`/route segment config and renders one `*PageClient` Client Component holding the route UI.
  - **Dashboard data fetching is React Query ONLY** — client-side calls to the NestJS API. Do NOT fetch dashboard data in Server Components and do NOT use Server Actions; this sidesteps Next.js App Router caching complexity.
  - **One Component Per File:** Strictly define only ONE React component per `.tsx` file. Do not declare multiple components in the same file.
  - Co-locate tests (`[Name].cy.ts` or `[Name].test.tsx`) with the component file. **Styling for new components uses Tailwind utility classes**, not co-located CSS Modules (deprecated — see §2). When migrating an existing component, replace its `*.module.css` with Tailwind classes mapped to the Plum & Crimson tokens when the feature moves that screen to Plum & Crimson, otherwise to the existing Heartwood tokens.
- **NestJS:** \* Controllers must only handle routing and DTO binding. All business logic goes into Services.
  - Services must use the request-scoped `TenantContext` to ensure multi-tenancy isolation (`clinicId`).

## 4. TypeScript Strictness

- **No `any`:** NEVER use the `any` type under any circumstances. It is strictly forbidden. Use `unknown` and proper type narrowing.
- **No Type Casting:** Avoid type casting (e.g., `as SomeType` or `<SomeType>`) as much as possible. Rely on correct generic types, type guards, and Zod schema validations instead.
- **Strict Mode:** Assume `strict: true` is enabled.

## 5. Testing Requirements

- **Do not consider a feature complete without tests.**
- **Utils (`packages/utils`):** Must have Jest unit tests covering edge cases.
- **API (`apps/api`):** Must have Supertest E2E tests for every new controller/endpoint proving Auth, Tenant Isolation, DTO Validation, and the Happy Path.
- **Web (`apps/web`):** Use Cypress for E2E user-flow testing. Do not write snapshot tests.

## 6. Build & Dev Commands

Use these commands when executing shell tasks:

- Install dependencies: `pnpm install`
- Run dev servers: `pnpm turbo run dev`
- Database migrations: `pnpm --filter @clinic/db prisma migrate dev`
- Run TS typecheck: `pnpm turbo run typecheck`
- Run API E2E tests: `pnpm --filter api test:e2e`
- Run Frontend tests: `pnpm --filter web test:e2e`
- **Production build (REQUIRED final gate):** `pnpm turbo run build`

## 7. Definition of Done

A milestone or major task is **not complete** until all three gates pass in order:

1. `pnpm turbo run typecheck` — zero TypeScript errors.
2. All applicable tests from §5 are green and coverage gates are met.
3. **`pnpm turbo run build` succeeds with no errors.**

Typecheck and unit tests do not catch Next.js server/client boundary violations
or Webpack bundling errors (e.g. a client-side barrel import pulling in
`node:crypto`). The production build is the only gate that catches these.

For additional context about technologies to be used, project structure,
shell commands, and other important information, read the implementation plan at
specs/001-clinic-management-platform/plan.md

The active phase is Phase 009 — Production-Readiness & Launch: see
specs/009-production-readiness/plan.md (plan) and
specs/009-production-readiness/proposal.md (audit findings + ROI priorities).
Sub-phases 009-A (hardening) and 009-B (dashboard) are complete. 009-C
(Twilio/WhatsApp reminders + in-app notification center) and 009-D (Heartwood
re-skin + launch checklist) have not been started.

010-treatment-types-ui and 011-patient-profile-ui are UI-complete on `dev` but
still missing their Group G/H test suites (Jest unit, component, Cypress E2E) —
see specs/010-treatment-types-ui/tasks.md and specs/011-patient-profile-ui/tasks.md.
Writing those tests is the immediate next step; neither phase meets the §5/§7
Definition of Done until they're green.

Auth extensions (Google OAuth + password reset) — specs/012-auth-extensions —
are complete, including tests.

Feature 014-homepage-redesign (Plum & Crimson marketing homepage) is in
planning: see specs/014-homepage-redesign/plan.md (plan) and spec.md (approved
2026-12-02). It introduces the Plum & Crimson design system (`--pc-*`, Tailwind `pc`,
Rubik) on the homepage, legal pages and guest header; other screens keep the
deprecated Heartwood look until later re-skin features.

Feature 015-app-redesign (app redesign foundation) is in planning: see
specs/015-app-redesign/plan.md (plan) and spec.md (approved 2026-12-06). It moves
the one site header (78px, guest and signed-in), the phone drawer, the auth pages,
the not-found and error screens, toasts and two new "coming soon" pages (Reminders,
Receipts) to Plum & Crimson, extends the `--pc-*` tokens and adds shared building
blocks in `apps/web/src/components/ui/`. The calendar, patients, dashboard and
treatment-types pages keep Heartwood until their own features. Visual reference:
`apps/web/.impeccable/mocks/round5/app-mockups.html`.

Feature 016-calendar-redesign (calendar area) is in planning: see
specs/016-calendar-redesign/plan.md (plan) and spec.md (approved 2026-12-08). It
moves the calendar page and the appointment dialogs to Plum & Crimson per the
round-5 mockup, adds a Month view (FullCalendar's own `@fullcalendar/daygrid`), the
phone's single view switch, floating new-appointment button, full-screen new
appointment and details bottom sheet, and shows overlap refusals. No backend change.

Feature 017-patients-redesign (patients area) is in planning: see
specs/017-patients-redesign/plan.md (plan) and spec.md (approved 2026-12-10). It
moves the patients list, new patient and the patient page (one long page with a
side menu, age, next appointment, quick actions, five "coming soon" sections) to
Plum & Crimson, lists every clinical note, and adds document delete — its one
backend change (soft delete `Attachment.deletedAt`, audit action
`ATTACHMENT_DELETE`, `DELETE /patients/:id/attachments/:attachmentId`).

Feature 018-dashboard-treatments-redesign (dashboard + treatment types) is in
planning: see specs/018-dashboard-treatments-redesign/plan.md (plan) and spec.md
(approved 2026-12-13). It moves the dashboard (layout A, working "needs attention"
buttons, "coming soon" revenue, no invented figures) and the treatment-types page
(table, on/off switch, new colour dialog with a calendar preview) to Plum & Crimson,
then deletes Heartwood (style files, Tailwind keys, three typefaces). No backend change.

<!-- SPECKIT END -->

## 8. Deployment & Cross-Origin Sessions

- **Topology:** `apps/web` deploys to Vercel, `apps/api` to Railway — different
  registrable domains. Auth uses cookies (`refresh_token` httpOnly,
  `is_logged_in` indicator), so the browser must treat the API as **first-party**.
- **Same-origin API proxy (REQUIRED):** the browser never calls Railway directly.
  `apps/web` rewrites `/api/:path*` → `${API_PROXY_TARGET}/:path*` (server-side
  env, not `NEXT_PUBLIC_*`), and the web API client uses the relative `/api`
  base URL. This makes auth cookies first-party.
- **Cookies:** `sameSite: 'lax'`, `secure` in production. Do NOT use
  `sameSite: 'none'` — it does not bypass third-party-cookie blocking and is
  being deprecated. Never set a `domain`.
- **CORS:** not needed for the browser path (same-origin via the proxy).
  `corsOptions` / `FRONTEND_URL` exist only for direct, non-proxied API access.
- Full rationale and root-cause analysis:
  [docs/adr/0001-cross-origin-session-architecture.md](docs/adr/0001-cross-origin-session-architecture.md).
