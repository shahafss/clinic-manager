/// <reference types="cypress" />

/**
 * Shared constants for Cypress E2E specs and support commands.
 *
 * This file is an ES module (it has an `export`), which is also why every spec
 * importing from it becomes a module. Cypress `.ts` files with no `import`/
 * `export` are treated as global scripts, so their top-level `const`s leak into
 * the global scope and collide across files (TS2451 "Cannot redeclare").
 */

// Default routes through the web app's same-origin /api proxy (baseUrl :3000 →
// Next.js rewrite → API), so cookies set during setup are first-party on the
// app origin, matching the production architecture (docs/adr/0001). Override
// with CYPRESS_API_URL to hit the API directly (e.g. cross-origin debugging);
// cypress.config.ts exposes it as the public `API_URL` value.
const exposedApiUrl: unknown = Cypress.expose('API_URL');
export const API_URL =
  typeof exposedApiUrl === 'string' && exposedApiUrl !== '' ? exposedApiUrl : '/api';

export const VALID_PASSWORD = 'Str0ng!Pass99';
