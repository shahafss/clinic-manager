/// <reference types="cypress" />

export {};

/**
 * T218 — Marketing Hero v2 — composition card, Newsreader accent,
 * CTA navigation, proof block.
 */
describe('M7.5 Marketing Hero v2', () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
    cy.visit('/en');
  });

  it('renders the hero composition card', () => {
    cy.get('[data-testid="hero"]').should('be.visible');
    cy.get('[data-testid="hero-composition"]').should('be.visible');
    cy.get('[data-testid="hero-composition"]')
      .find('[data-testid="hero-composition-schedule"]')
      .should('exist');
    cy.get('[data-testid="hero-composition"]')
      .find('[data-testid="hero-composition-soap"]')
      .should('exist');
  });

  it('headline contains an italic Newsreader accent', () => {
    cy.get('[data-testid="hero"]').find('h1 em').should('exist').and('be.visible');
    cy.get('[data-testid="hero"]')
      .find('h1 em')
      .then(($em) => {
        const family = getComputedStyle($em[0]!).fontFamily;
        expect(family.toLowerCase(), 'em uses the Newsreader serif via --font-serif').to.match(
          /newsreader|serif/,
        );
        expect(getComputedStyle($em[0]!).fontStyle).to.equal('italic');
      });
  });

  it('primary CTA navigates to /login when unauthenticated', () => {
    cy.get('[data-testid="hero"]').find('[data-testid="hero-cta-primary"]').click();
    cy.url().should('include', '/login');
  });

  it('renders the proof block (rating + cities)', () => {
    cy.get('[data-testid="hero-proof"]').should('be.visible');
    cy.get('[data-testid="hero-proof"]').find('[data-testid="hero-proof-rating"]').should('exist');
    cy.get('[data-testid="hero-proof"]').find('[data-testid="hero-proof-cities"]').should('exist');
  });
});
