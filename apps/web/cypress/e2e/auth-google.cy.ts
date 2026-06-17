/// <reference types="cypress" />

describe('Auth — Google OAuth entry point', () => {
  it('login page shows a "Continue with Google" button that links to the API OAuth route', () => {
    cy.visit('/en/login');

    // Full-page navigation anchor (OAuth needs a real browser redirect, not fetch).
    cy.contains('a', 'Continue with Google')
      .should('be.visible')
      .and('have.attr', 'href', '/api/auth/google');
  });

  it('renders the raw Google SVG mark — no icon-library dependency', () => {
    cy.visit('/en/login');

    cy.contains('a', 'Continue with Google').within(() => {
      cy.get('svg').should('exist').and('have.attr', 'aria-hidden', 'true');
    });
  });
});
