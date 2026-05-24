/// <reference types="cypress" />

export {};

describe('M2 Marketing Homepage', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('renders the global SiteHeader with logo, navigation, and Sign in action', () => {
    cy.get('[data-testid="site-header"]').should('be.visible');
    cy.get('[data-testid="site-header"]').find('nav').should('exist');
    cy.get('[data-testid="site-header"]').contains('Sign in').should('be.visible');
  });

  it('header remains visible after scrolling to the page bottom (sticky)', () => {
    cy.scrollTo('bottom');
    cy.get('[data-testid="site-header"]').should('be.visible');
  });

  it('renders the Hero headline and subcopy', () => {
    cy.get('[data-testid="marketing-home"]').should('be.visible');
    cy.get('[data-testid="hero"]').should('be.visible');
    cy.get('[data-testid="hero"]').find('h1').should('be.visible');
    cy.get('[data-testid="hero"]').find('p').should('be.visible');
  });

  it('renders the feature-highlights grid with at least one card', () => {
    cy.get('[data-testid="feature-grid"]').should('be.visible');
    cy.get('[data-testid="feature-card"]').should('have.length.at.least', 1);
  });

  it('renders the SiteFooter', () => {
    cy.get('footer').should('be.visible');
  });

  it('does NOT show "Start free trial" or "See pricing" buttons', () => {
    cy.contains('button', /Start free trial/i).should('not.exist');
    cy.contains('button', /See pricing/i).should('not.exist');
  });

  it('header and hero remain usable at mobile viewport', () => {
    cy.viewport(375, 812);
    cy.get('[data-testid="site-header"]').should('be.visible');
    cy.get('[data-testid="hero"]').should('be.visible');
  });
});
