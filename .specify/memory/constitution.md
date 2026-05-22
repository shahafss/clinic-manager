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

- Server Components are the default. `"use client"` is used ONLY when React
  state, hooks, or DOM events are strictly required.
- Exactly ONE React component is defined per `.tsx` file. Declaring multiple
  components in the same file is forbidden.
- CSS Modules (`[Name].module.css`) and tests (`[Name].cy.ts` or
  `[Name].test.tsx`) MUST be co-located with their component file.
- Styling uses **CSS Modules ONLY**. Emotion, styled-components, Tailwind, and
  inline styles are forbidden.

**Rationale**: One component per file and co-located styles/tests keep the unit
of change small and reviewable; a single styling system prevents inconsistent,
hard-to-audit UI code.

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
- **Styling**: CSS Modules exclusively (see Principle VII).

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

**Version**: 1.1.0 | **Ratified**: 2026-05-18 | **Last Amended**: 2026-05-22
