/// <reference types="cypress" />

export {};

describe('M0/M2 smoke — marketing homepage renders', () => {
  it('shows the marketing home landmark, site header, and hero', () => {
    cy.visit('/');
    cy.get('[data-testid="marketing-home"]').should('be.visible');
    cy.get('[data-testid="site-header"]').should('be.visible');
    cy.get('[data-testid="hero"]').find('h1').should('be.visible');
  });
});
