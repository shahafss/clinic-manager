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
  let email: string;

  beforeEach(() => {
    cy.resetDb();

    email = `header-member+${Date.now()}@example.com`;
    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        organizationName: 'Header Test Org',
        fullName: 'Header Member',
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

  // Regression: split-brain auth state. The httpOnly `refresh_token` cookie is
  // valid but the JS-readable `is_logged_in` indicator is missing/out of sync.
  // A protected route's domain query triggers a token refresh which re-syncs.
  it('recovers the authenticated header when is_logged_in is desynced from refresh_token', () => {
    cy.clearCookie('is_logged_in');
    cy.getCookie('refresh_token').should('not.be.null');

    cy.visit('/dashboard');

    cy.get('[data-testid="user-avatar"]').should('be.visible');
    cy.get('[data-testid="site-header"]').contains('Sign in').should('not.exist');
    cy.getCookie('is_logged_in').should('not.be.null');
  });

  // Regression: a 429 from the refresh throttler must be treated as transient.
  it('keeps the session cookies when /auth/refresh is rate-limited (429)', () => {
    cy.intercept('POST', '/api/auth/refresh', { statusCode: 429, body: {} }).as('refresh429');

    cy.visit('/dashboard');
    cy.wait('@refresh429');

    cy.getCookie('is_logged_in').should('not.be.null');
    cy.getCookie('refresh_token').should('not.be.null');
    cy.url().should('include', '/dashboard');
  });
});
