/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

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
  // Each test signs up its own clinic + practitioner — `cy.resetDb()` truncates
  // the database, so the spec cannot rely on a pre-seeded demo user.
  let email: string;

  beforeEach(() => {
    cy.resetDb();

    email = `header-practitioner+${Date.now()}@example.com`;
    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Global Header Test Clinic',
        fullName: 'Header Practitioner',
        email,
        password: VALID_PASSWORD,
      },
    });

    cy.loginAs(email, VALID_PASSWORD);
  });

  it('replaces Sign in with a circular avatar showing the first letter of the email', () => {
    cy.visit('/');
    cy.get('[data-testid="site-header"]').contains('Sign in').should('not.exist');
    cy.get('[data-testid="user-avatar"]')
      .should('be.visible')
      .and('contain.text', email[0]!.toUpperCase());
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
