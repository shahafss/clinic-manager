/// <reference types="cypress" />

export {};

// Tests that navigating to a non-existent route shows the Heartwood-styled
// localized 404 page rather than the default Next.js 404 or a white screen.
describe('A1 Not-found page', () => {
  it('shows the localized 404 page for unknown URLs', () => {
    cy.on('uncaught:exception', () => false);

    cy.visit('/en/this-page-does-not-exist-at-all-123', { failOnStatusCode: false });

    cy.get('[data-testid="not-found-page"]', { timeout: 10_000 }).should('be.visible');
    cy.get('[data-testid="not-found-home-link"]').should('be.visible').and('contain', 'dashboard');
  });
});
