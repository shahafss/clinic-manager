<!--
SYNC IMPACT REPORT
==================
Version change: 1.3.0 → 1.4.0
Bump rationale: MINOR — Principle VII's styling rule and the Technology Stack
  "Styling" line are materially changed: the Heartwood design system is
  DEPRECATED and the new "Plum & Crimson" design system (introduced by feature
  014-homepage-redesign, owner decision 2026-12-02) becomes the target for new
  UI. Not a principle removal or governance redefinition (which would be MAJOR);
  consistent with the 1.2.0 → 1.3.0 precedent.

Changed sections:
  - Principle VII — Component & Styling Discipline: new UI maps to the Plum &
    Crimson tokens (`--pc-*`, Tailwind `pc` colour group, `font-pc` = Rubik)
    instead of Heartwood; Heartwood stays on not-yet-redesigned screens, is not
    extended, and is migrated by re-skin features; each feature spec names the
    screens it moves. Rationale updated.
  - Technology Stack & Project Structure: "Styling" line updated.

Templates reviewed for consistency:
  ✅ .specify/templates/plan-template.md      — generic "Constitution Check"; no change required.
  ✅ .specify/templates/spec-template.md      — no constitution-coupled sections.
  ✅ .specify/templates/tasks-template.md     — generic; no change required.
  ✅ .specify/templates/checklist-template.md — generic; no change required.
  ⚠  .specify/templates/commands/*.md        — directory not present; nothing to review.

Runtime guidance file: CLAUDE.md (project root) — UPDATED in lockstep (§2 Styling, §3 Next.js).
Dependent artifact: specs/001-clinic-management-platform/plan.md Styling Architecture
  note — UPDATED (pointer to v1.4.0). Feature 014 plan/tasks use the `pc` names.

Follow-up TODOs: the `pc` tokens and `plum-crimson.css` are created by feature 014
  (tasks T004/T005); until then the files named here do not exist yet.

Previous version: 1.3.0 (2026-06-10).
-->

<!--
SYNC IMPACT REPORT
==================
Version change: 1.2.0 → 1.3.0
Bump rationale: MINOR — Principle VII (Component & Styling Discipline) and the
  Technology Stack "Styling" line are materially changed to adopt Tailwind CSS
  as the mandated styling architecture and to DEPRECATE CSS Modules. New UI MUST
  use Tailwind utilities mapped to the Heartwood design-system tokens
  (apps/web/tailwind.config.ts + apps/web/src/styles/design-system/*). Existing
  CSS-Modules code and apps/web/src/styles/tokens.css remain in place and are
  migrated opportunistically, not rewritten. Treated as MINOR — a material change
  to the styling rule within retained, existing principles/sections; consistent
  with the 1.1.0 → 1.2.0 precedent. Not a principle removal or governance
  redefinition (which would be MAJOR).

Changed sections:
  - Principle VII — Component & Styling Discipline: the co-location rule and the
    "CSS Modules ONLY … Tailwind forbidden" rule are replaced with a Tailwind
    mandate + CSS-Modules deprecation; rationale updated.
  - Technology Stack & Project Structure: the "Styling: CSS Modules exclusively"
    line is replaced with "Styling: Tailwind CSS (CSS Modules deprecated)".

Templates reviewed for consistency:
  ✅ .specify/templates/plan-template.md   — generic "Constitution Check" gate; no change required.
  ✅ .specify/templates/tasks-template.md  — generic; no change required.
  ✅ .specify/templates/spec-template.md   — no constitution-coupled sections.
  ✅ .specify/templates/checklist-template.md — generic; no change required.

Runtime guidance file: CLAUDE.md (project root) — already UPDATED in lockstep (§2/§3).
Dependent artifact: specs/001-clinic-management-platform/plan.md — Styling Architecture
  note + Technical Context UPDATED. Infrastructure: specs/006-tailwind-setup/.

Previous version: 1.2.0 (2026-05-22 → amended 2026-06-10).
-->

<!--
SYNC IMPACT REPORT
==================
Version change: 1.1.0 → 1.2.0
Bump rationale: MINOR — Principle VII (Component & Styling Discipline) is
  materially expanded to adopt the "SPA inside Next.js" rendering model. The
  blanket "Server Components by default" rule is refined into an area-based
  split: public marketing pages stay Server Components for SEO; the
  authenticated dashboard defaults to Client Components with React-Query-only
  data fetching. Treated as MINOR — expanded guidance within an existing,
  retained principle — consistent with the 1.0.0 → 1.1.0 precedent; this is not
  a principle removal or governance redefinition (which would be MAJOR).

Changed sections:
  - Principle VII — Component & Styling Discipline: the first rule is replaced
    with the "SPA inside Next.js" rendering model; rationale updated.

Templates reviewed for consistency:
  ✅ .specify/templates/plan-template.md   — generic "Constitution Check" gate;
     resolves against this file, no change required.
  ✅ .specify/templates/tasks-template.md  — generic; no change required.
  ✅ .specify/templates/spec-template.md   — no constitution-coupled sections.
  ✅ .specify/templates/checklist-template.md — generic; no change required.

Runtime guidance file: CLAUDE.md (project root) — UPDATED in lockstep (§3).
Dependent artifact: specs/001-clinic-management-platform/plan.md Constitution
  Check (Principle VII row) — UPDATED to match.

Previous version: 1.1.0 (2026-05-22 — build gate amendment).
-->

<!--
SYNC IMPACT REPORT
==================
Version change: 1.0.0 → 1.1.0
Bump rationale: MINOR — added a new mandatory final verification gate to the
  Development Workflow. The production build (`pnpm turbo run build`) is now
  required before any milestone or major task is declared complete. This was
  adopted after a build-time failure (UnhandledSchemeError: node:crypto) that
  passed typecheck and unit tests but was caught only by the Next.js build.
  Lesson: typechecks and unit tests do not catch Next.js server/client boundary
  violations or Webpack bundling errors.

Changed sections:
  - Development Workflow & Build Commands: added `pnpm turbo run build` command
    and updated the Definition of Done sentence to require the production build.

Templates reviewed for consistency:
  ✅ .specify/templates/tasks-template.md — no change required; the build gate
     is captured in the "Definition of Done" wording already present.

Runtime guidance file: CLAUDE.md (project root) — UPDATED in lockstep.

Previous version: 1.0.0 (2026-05-18 — initial ratification).
-->

<!--
SYNC IMPACT REPORT
==================
Version change: (uninitialized template) → 1.0.0
Bump rationale: Initial ratification. The constitution is adopted for the first
  time, derived verbatim from the project's CLAUDE.md AI Developer Instructions
  (with plan.md as supporting context). All template placeholders are resolved
  into concrete, enforceable principles. MAJOR version 1 reflects first adoption.

Principles defined (7):
  I.   Direct, Complete Code Output
  II.  Separation of Concerns (NON-NEGOTIABLE)
  III. SOLID & Simplicity
  IV.  Type Safety (NON-NEGOTIABLE)
  V.   Test-Backed Delivery (NON-NEGOTIABLE)
  VI.  Multi-Tenant Isolation
  VII. Component & Styling Discipline

Added sections:
  - Technology Stack & Project Structure (Additional Constraints)
  - Development Workflow & Build Commands
  - Governance

Removed sections: none (initial adoption)

Templates reviewed for consistency:
  ✅ .specify/templates/plan-template.md       — "Constitution Check" gate is generic and
                                                 resolves against this file; no change required
  ✅ .specify/templates/spec-template.md       — no constitution-coupled sections; no change required
  ✅ .specify/templates/tasks-template.md      — UPDATED: testing is MANDATORY per Principle V;
                                                 "Tests are OPTIONAL" guidance corrected, per-story
                                                 test sections marked REQUIRED
  ✅ .specify/templates/checklist-template.md   — generic; no change required
  ⚠  .specify/templates/commands/*.md          — directory not present; nothing to review

Runtime guidance file: CLAUDE.md (project root). This constitution mirrors it;
  plan.md provides supplementary architectural context.

Follow-up TODOs: none.
-->

# ClinicManager SaaS Constitution

## Core Principles

### I. Direct, Complete Code Output

Code MUST be delivered directly, without pleasantries, apologies, or verbose
explanation. Every code block produced when creating or editing files MUST be
complete and functional: placeholder fragments such as `// ... existing code`
or `// implement logic here` are forbidden. Before proposing architectural
changes or debugging, the underlying logic MUST be outlined step-by-step so the
reasoning is reviewable before code is written.

**Rationale**: Partial or placeholder output forces re-work and hides intent;
explicit step-by-step reasoning catches design flaws before they reach code.

### II. Separation of Concerns (NON-NEGOTIABLE)

Utility functions, formatting logic, date/time math, validators, and non-trivial
branching MUST NEVER be written inline inside React components, Next.js pages,
NestJS controllers, or NestJS services. Pure logic MUST be extracted into
dedicated functions under `packages/utils/`. Layer boundaries are strict:

- React components (`.tsx`): JSX, hooks, calls to pure helpers and React Query.
- Next.js Server Actions: auth check and thin proxy calls to the NestJS API.
- NestJS controllers: decorator routing and DTO binding only.
- NestJS services: orchestration, transactions, and calls to pure utilities.
- `packages/utils/*`: pure functions only — no I/O, no network, no DB.

**Rationale**: This is the project's single most-emphasized rule. Inline logic
is untestable, drifts between layers, and erodes the architecture; extraction
keeps every branch covered by fast unit tests.

### III. SOLID & Simplicity

SOLID principles MUST be adhered to across the entire codebase, with particular
emphasis on Single Responsibility (for services and utilities) and Dependency
Inversion. Premature or unnecessary abstractions and wrapper functions MUST be
avoided — solutions stay straightforward and readable, and code is NOT
over-engineered. Variables MUST use `const` by default; `let` is permitted only
when mutability is strictly and absolutely required.

**Rationale**: Disciplined responsibilities and inverted dependencies keep the
domain modules swappable and testable; avoiding speculative abstraction keeps
the codebase legible for a small team.

### IV. Type Safety (NON-NEGOTIABLE)

The `any` type MUST NEVER be used under any circumstances. Use `unknown` with
proper type narrowing instead. Type casting (`as SomeType` or `<SomeType>`) MUST
be avoided as much as possible; correctness MUST instead come from accurate
generic types, type guards, and Zod schema validation. `strict: true` is assumed
enabled and MUST NOT be weakened.

**Rationale**: `any` and casts silently disable the type checker at exactly the
boundaries where bugs hide; Zod-validated, narrowed types lock the contract.

### V. Test-Backed Delivery (NON-NEGOTIABLE)

No feature is considered complete without tests. Specifically:

- **Utils (`packages/utils`)**: MUST have Jest unit tests covering edge cases.
- **API (`apps/api`)**: MUST have Supertest E2E tests for every new controller
  or endpoint, proving Auth, Tenant Isolation, DTO Validation, and the Happy
  Path.
- **Web (`apps/web`)**: MUST use Cypress for E2E user-flow testing. Snapshot
  tests MUST NOT be written.

**Rationale**: Tests are the acceptance contract for each milestone; the four
required API assertions and behavior-focused Cypress flows are what make a
feature shippable rather than merely written.

### VI. Multi-Tenant Isolation

NestJS controllers MUST handle only routing and DTO binding; all business logic
MUST live in services. Services MUST use the request-scoped `TenantContext` to
enforce multi-tenancy isolation by `clinicId`, so that no request can read or
write another clinic's data.

**Rationale**: Clinic data is medical and confidential; tenant isolation
enforced in one consistent place (services via `TenantContext`) prevents
cross-tenant leakage from ever depending on per-endpoint diligence.

### VII. Component & Styling Discipline

Frontend code MUST follow these rules:

- **Rendering model — "SPA inside Next.js"**: the rendering default depends on
  the area of the application.
  - **Public marketing pages** (the `(marketing)` route group, e.g. `/`) MUST
    be Server Components. They stay server-rendered for SEO and fast initial
    load and MUST NOT depend on client-only state.
  - **The authenticated dashboard** — every route, layout, and component in the
    `(dashboard)` route group / under `/dashboard`, plus all components in
    authenticated `features/*` — defaults to Client Components (`"use client"`).
    Each dashboard `page.tsx` MUST be a thin Server Component shell that owns
    only route `metadata` and segment config (e.g. `dynamic`) and renders a
    single `*PageClient` Client Component holding all route UI.
  - **Dashboard data fetching MUST go through React Query** (client-side)
    against the NestJS API. Server Components, Server Actions, and `fetch` in
    RSC MUST NOT be used to load dashboard data — this keeps server state in one
    place and avoids Next.js App Router caching complexity.
- Exactly ONE React component is defined per `.tsx` file. Declaring multiple
  components in the same file is forbidden.
- Tests (`[Name].cy.ts` or `[Name].test.tsx`) MUST be co-located with their
  component file.
- Styling uses **Tailwind CSS** — the mandated styling architecture. New UI MUST
  be built with Tailwind utility classes mapped to the **Plum & Crimson**
  design-system tokens: the `--pc-*` CSS variables in
  `apps/web/src/styles/design-system/plum-crimson.css`, exposed in
  `apps/web/tailwind.config.ts` as the `pc` colour group and the `font-pc`
  family (Rubik). Literal colour values in components are forbidden.
- The **Heartwood** design system (its tokens in
  `apps/web/src/styles/design-system/*` other than `plum-crimson.css`) is
  **DEPRECATED**. It remains in place on screens that have not been redesigned
  yet, MUST NOT be extended with new tokens, and is migrated screen by screen by
  re-skin features. Each feature spec MUST state which screens it moves to Plum &
  Crimson; a screen is either fully Heartwood or fully Plum & Crimson, never a mix
  inside one component.
- **CSS Modules are DEPRECATED**: new `*.module.css` files MUST NOT be created.
  Existing CSS-Modules code and `apps/web/src/styles/tokens.css` remain in place
  and are migrated to Tailwind opportunistically, not rewritten wholesale.
  Emotion, styled-components, and inline styles remain forbidden.

**Rationale**: The "SPA inside Next.js" split keeps the public surface fast and
indexable while making the authenticated app a predictable client-side SPA —
one data layer (React Query), no App Router cache reasoning. One component per
file keeps the unit of change small and reviewable. A single styling system
prevents inconsistent, hard-to-audit UI code; Tailwind (with design tokens as
the source of truth) replaces CSS Modules. The product is moving from Heartwood
to the owner-approved Plum & Crimson design system; naming the target system and
freezing the old one keeps new work from deepening the legacy layer while the
migration happens feature by feature.

## Technology Stack & Project Structure

The following stack is mandated and MUST be used as the default for all work:

- **Monorepo**: pnpm workspaces + Turborepo.
- **Frontend (`apps/web`)**: Next.js 14+ (App Router), React 18.
- **Backend (`apps/api`)**: NestJS 10 (Node.js, Express adapter).
- **Database (`packages/db`)**: PostgreSQL 16 + Prisma 5.
- **Shared (`packages/shared`)**: Zod schemas and inferred TypeScript types,
  reused by both the API validation pipe and the web app's form resolvers.
- **Utils (`packages/utils`)**: pure TypeScript functions for dates, money, and
  other pure logic.
- **Styling**: Tailwind CSS with the Plum & Crimson design-system tokens — the
  mandated styling architecture (Heartwood and CSS Modules deprecated; see
  Principle VII).

Deviations from this stack require a constitution amendment (see Governance).

## Development Workflow & Build Commands

Shell tasks MUST use these commands:

- Install dependencies: `pnpm install`
- Run dev servers: `pnpm turbo run dev`
- Database migrations: `pnpm --filter @clinic/db prisma migrate dev`
- Run TypeScript typecheck: `pnpm turbo run typecheck`
- Run API E2E tests: `pnpm --filter api test:e2e`
- Run Frontend tests: `pnpm --filter web test:e2e`
- **Production build (REQUIRED final gate)**: `pnpm turbo run build`

A change is not done until:

1. `pnpm turbo run typecheck` reports zero errors.
2. The test obligations of Principle V are satisfied for every utility, endpoint,
   and user flow the change touches.
3. **`pnpm turbo run build` succeeds with no errors.** Typecheck and unit tests
   do not catch Next.js server/client boundary violations or Webpack bundling
   errors (e.g. a client-side bundle importing `node:crypto` via a barrel export).
   The production build is the only gate that catches these.

## Governance

This constitution supersedes all other development practices. Where any other
document, habit, or convenience conflicts with it, this constitution wins.

- **Authority**: The constitution is derived verbatim from `CLAUDE.md` at the
  project root, which remains the runtime guidance file for day-to-day work.
  `plan.md` provides supplementary architectural context. If `CLAUDE.md` and
  this constitution diverge, they MUST be reconciled by an amendment.
- **Amendments**: Changes MUST be documented in the Sync Impact Report at the
  top of this file, MUST bump the version per the policy below, and MUST
  propagate to dependent templates under `.specify/templates/`.
- **Versioning policy** (semantic):
  - **MAJOR**: backward-incompatible governance or principle removals or
    redefinitions.
  - **MINOR**: a new principle or section is added, or guidance is materially
    expanded.
  - **PATCH**: clarifications, wording, or typo fixes with no semantic change.
- **Compliance**: All pull requests and reviews MUST verify compliance with
  these principles. Any complexity or deviation MUST be explicitly justified;
  unjustified violations block merge. The NON-NEGOTIABLE principles (II, IV, V)
  admit no exceptions.

**Version**: 1.4.0 | **Ratified**: 2026-05-18 | **Last Amended**: 2026-12-02
