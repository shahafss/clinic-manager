/// <reference types="cypress" />

/**
 * Shared constants for Cypress E2E specs and support commands.
 *
 * This file is an ES module (it has an `export`), which is also why every spec
 * importing from it becomes a module. Cypress `.ts` files with no `import`/
 * `export` are treated as global scripts, so their top-level `const`s leak into
 * the global scope and collide across files (TS2451 "Cannot redeclare").
 */

export const API_URL = (Cypress.env('API_URL') as string) ?? 'http://localhost:4000';

export const VALID_PASSWORD = 'Str0ng!Pass99';
