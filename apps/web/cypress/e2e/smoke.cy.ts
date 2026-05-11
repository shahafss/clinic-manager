/// <reference types="cypress" />

describe('M0 smoke — marketing homepage renders', () => {
  it('shows the hero, title, and CTAs', () => {
    cy.visit('/');
    cy.get('[data-testid="marketing-home"]').should('be.visible');
    cy.contains('h1', /Run your clinic/i).should('be.visible');
    cy.contains('button', /Start free trial/i).should('be.visible');
    cy.contains('button', /See pricing/i).should('be.visible');
  });
});
