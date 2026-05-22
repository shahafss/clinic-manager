/// <reference types="cypress" />

const DEMO_EMAIL = 'demo@clinic.test';
const DEMO_PASSWORD = 'DemoPass123!';

describe('M2 Global Header — unauthenticated', () => {
  it('renders SiteHeader on the marketing homepage (/)', () => {
    cy.visit('/');
    cy.get('[data-testid="site-header"]').should('be.visible');
  });

  it('renders SiteHeader on a non-marketing route (/login)', () => {
    cy.visit('/login');
    cy.get('[data-testid="site-header"]').should('be.visible');
  });

  it('Sign in action navigates to /login', () => {
    cy.visit('/');
    cy.get('[data-testid="site-header"]').contains('Sign in').click();
    cy.url().should('include', '/login');
  });
});

describe('M2 Global Header — authenticated', () => {
  beforeEach(() => {
    cy.resetDb();
    cy.loginAs(DEMO_EMAIL, DEMO_PASSWORD);
  });

  it('replaces Sign in with a circular avatar showing the first letter of the email', () => {
    cy.visit('/');
    cy.get('[data-testid="site-header"]').contains('Sign in').should('not.exist');
    cy.get('[data-testid="user-avatar"]')
      .should('be.visible')
      .and('contain.text', DEMO_EMAIL[0]!.toUpperCase());
  });

  it('opens UserMenu popover on avatar click', () => {
    cy.visit('/');
    cy.get('[data-testid="user-avatar"]').click();
    cy.get('[data-testid="user-menu"]').should('be.visible');
  });

  it('closes UserMenu popover on Escape', () => {
    cy.visit('/');
    cy.get('[data-testid="user-avatar"]').click();
    cy.get('[data-testid="user-menu"]').should('be.visible');
    cy.get('body').type('{esc}');
    cy.get('[data-testid="user-menu"]').should('not.exist');
  });

  it('closes UserMenu popover on outside click', () => {
    cy.visit('/');
    cy.get('[data-testid="user-avatar"]').click();
    cy.get('[data-testid="user-menu"]').should('be.visible');
    cy.get('[data-testid="marketing-home"]').click({ force: true });
    cy.get('[data-testid="user-menu"]').should('not.exist');
  });
});
