/// <reference types="cypress" />

export {};

describe('M7 Language Switcher', () => {
  // The guest header shows the language switcher from the lg breakpoint (1024px) up.
  beforeEach(() => {
    cy.viewport(1280, 800);
  });

  it('renders with Hebrew (default locale) — no URL prefix, dir=rtl', () => {
    cy.visit('/');
    cy.get('html').should('have.attr', 'lang', 'he');
    cy.get('html').should('have.attr', 'dir', 'rtl');
  });

  it('renders in English when visiting /en — dir=ltr', () => {
    cy.visit('/en');
    cy.get('html').should('have.attr', 'lang', 'en');
    cy.get('html').should('have.attr', 'dir', 'ltr');
  });

  it('language switcher is visible on the marketing homepage', () => {
    cy.visit('/');
    cy.get('[data-cy="language-switcher"]').should('be.visible');
  });

  it('renders both locale chips inline (no dropdown)', () => {
    cy.visit('/');
    cy.get('[data-cy="language-switcher-chip-he"]').should('be.visible');
    cy.get('[data-cy="language-switcher-chip-en"]').should('be.visible');
  });

  it('switching to English navigates to /en and sets lang=en dir=ltr', () => {
    cy.visit('/');
    cy.get('[data-cy="language-switcher-chip-en"]').click();
    cy.url().should('include', '/en');
    cy.get('html').should('have.attr', 'lang', 'en');
    cy.get('html').should('have.attr', 'dir', 'ltr');
  });

  it('switching back to Hebrew removes the /en prefix and sets dir=rtl', () => {
    cy.visit('/en');
    cy.get('[data-cy="language-switcher-chip-he"]').click();
    cy.url().should('not.include', '/en');
    cy.get('html').should('have.attr', 'lang', 'he');
    cy.get('html').should('have.attr', 'dir', 'rtl');
  });

  it('shows "Sign in" in English locale', () => {
    cy.visit('/en');
    cy.get('[data-testid="site-header"] [data-testid="signin-cta"]')
      .should('be.visible')
      .and('contain.text', 'Sign in');
  });
});
