/// <reference types="cypress" />

export {};

describe('M7 Locale Persistence', () => {
  it('locale prefix persists when navigating from /en to /en/login', () => {
    cy.visit('/en');
    cy.get('[data-testid="site-header"]').contains('Sign in').click();
    cy.url().should('include', '/en/login');
    cy.get('html').should('have.attr', 'lang', 'en');
    cy.get('html').should('have.attr', 'dir', 'ltr');
  });

  it('locale prefix persists when navigating from /en/login to /en/signup', () => {
    cy.visit('/en/login');
    cy.get('html').should('have.attr', 'lang', 'en');
    cy.visit('/en/signup');
    cy.get('html').should('have.attr', 'lang', 'en');
    cy.url().should('include', '/en/signup');
  });

  it('Hebrew (default) navigates without locale prefix', () => {
    cy.visit('/');
    cy.url().should('not.include', '/en/');
    cy.get('html').should('have.attr', 'lang', 'he');
    cy.get('[data-testid="site-header"]').contains('כניסה').should('exist');
  });
});
