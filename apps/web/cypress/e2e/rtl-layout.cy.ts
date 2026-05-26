/// <reference types="cypress" />

export {};

describe('M7 RTL/LTR Layout', () => {
  it('Hebrew (/) sets dir=rtl on <html>', () => {
    cy.visit('/');
    cy.get('html').should('have.attr', 'dir', 'rtl');
  });

  it('English (/en) sets dir=ltr on <html>', () => {
    cy.visit('/en');
    cy.get('html').should('have.attr', 'dir', 'ltr');
  });

  it('Hebrew login page sets dir=rtl', () => {
    cy.visit('/login');
    cy.get('html').should('have.attr', 'dir', 'rtl');
  });

  it('English login page (/en/login) sets dir=ltr', () => {
    cy.visit('/en/login');
    cy.get('html').should('have.attr', 'dir', 'ltr');
  });
});
