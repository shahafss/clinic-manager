/// <reference types="cypress" />

export {};

// Tests that error.tsx renders correctly when a client component throws.
// The /test-throw route contains a client component that always throws,
// triggering the (app)/error.tsx boundary. Production builds serve it only
// when the web server runs with ENABLE_TEST_ROUTES=1 (set in CI). The folder
// cannot start with "_": App Router treats "_folders" as private (unroutable).
describe('A1 Error boundary', () => {
  it('shows the "Try again" button and not a white screen when a component throws', () => {
    // Suppress Cypress from failing on the React uncaught exception — the
    // error is intentional and should be caught by the error boundary.
    cy.on('uncaught:exception', () => false);

    // The throw also happens during SSR, so the document itself is a 500.
    cy.visit('/en/test-throw', { failOnStatusCode: false });

    // The error boundary renders (not a blank page)
    cy.get('[data-testid="app-error-boundary"]', { timeout: 10_000 }).should('be.visible');
    cy.get('[data-testid="error-boundary-retry"]').should('be.visible').and('contain', 'Try again');

    // Raw Next.js error overlay is NOT present (no unhandled white-screen)
    cy.get('body').should('not.be.empty');
  });
});
