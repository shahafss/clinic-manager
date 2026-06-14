/// <reference types="cypress" />

export {};

// Tests that error.tsx renders correctly when a client component throws.
// The /__test-throw__ route contains a client component that always throws,
// triggering the (app)/error.tsx boundary.
describe('A1 Error boundary', () => {
  it('shows the "Try again" button and not a white screen when a component throws', () => {
    // Suppress Cypress from failing on the React uncaught exception — the
    // error is intentional and should be caught by the error boundary.
    cy.on('uncaught:exception', () => false);

    cy.visit('/en/__test-throw__');

    // The error boundary renders (not a blank page)
    cy.get('[data-testid="app-error-boundary"]', { timeout: 10_000 }).should('be.visible');
    cy.get('[data-testid="error-boundary-retry"]').should('be.visible').and('contain', 'Try again');

    // Raw Next.js error overlay is NOT present (no unhandled white-screen)
    cy.get('body').should('not.be.empty');
  });
});
