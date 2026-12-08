/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

// next-intl's locale detection could send an unprefixed path to /en for a browser that sends
// Accept-Language: en; pin Hebrew so the exact-path assertions hold. A prefixed path still wins.
beforeEach(() => {
  cy.setCookie('NEXT_LOCALE', 'he');
});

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
    cy.viewport(1280, 800);
    cy.visit('/');
    cy.get('[data-testid="site-header"] [data-testid="signin-cta"]').click();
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

  // FR-044: a signed-in visit to `/` ends on `/dashboard`, so the header checks run there.
  it('sends a signed-in visit to / on to /dashboard', () => {
    cy.visit('/');
    cy.location('pathname').should('eq', '/dashboard');
  });

  it('replaces Sign in with a circular avatar showing the first letter of the email', () => {
    cy.visit('/');
    cy.location('pathname').should('eq', '/dashboard');
    cy.get('[data-testid="site-header"]').contains('Sign in').should('not.exist');
    cy.get('[data-testid="user-avatar"]')
      .should('be.visible')
      .and('contain.text', email[0]!.toUpperCase());
  });

  it('opens UserMenu popover on avatar click', () => {
    cy.visit('/');
    cy.location('pathname').should('eq', '/dashboard');
    cy.get('[data-testid="user-avatar"]').click();
    cy.get('[data-testid="user-menu"]').should('be.visible');
  });

  it('closes UserMenu popover on Escape', () => {
    cy.visit('/');
    cy.location('pathname').should('eq', '/dashboard');
    cy.get('[data-testid="user-avatar"]').click();
    cy.get('[data-testid="user-menu"]').should('be.visible');
    cy.get('body').type('{esc}');
    cy.get('[data-testid="user-menu"]').should('not.exist');
  });

  it('closes UserMenu popover on outside click', () => {
    // The homepage is no longer reachable signed in (FR-044), so the outside click lands on the dashboard.
    cy.visit('/dashboard');
    cy.get('[data-testid="user-avatar"]').click();
    cy.get('[data-testid="user-menu"]').should('be.visible');
    cy.get('body').click(5, 400);
    cy.get('[data-testid="user-menu"]').should('not.exist');
  });

  // Regression: split-brain auth state. The httpOnly `refresh_token` cookie is
  // valid (domain data fetches fine) but the JS-readable `is_logged_in`
  // indicator is missing/out of sync — previously this stuck the header on a
  // permanent "Sign in" guest state. A protected route's domain query triggers
  // a token refresh, which re-sets the indicator and re-syncs the user query,
  // so the header must recover to the authenticated avatar.
  it('recovers the authenticated header when is_logged_in is desynced from refresh_token', () => {
    cy.clearCookie('is_logged_in');
    cy.getCookie('refresh_token').should('not.be.null');

    cy.visit('/patients');

    cy.get('[data-testid="user-avatar"]').should('be.visible');
    cy.get('[data-testid="site-header"]').contains('Sign in').should('not.exist');
    cy.getCookie('is_logged_in').should('not.be.null');
  });

  // Regression: a 429 from the refresh throttler (rapid F5 / multi-tab) must be
  // treated as transient. It must NOT delete the is_logged_in cookie or kill
  // the session — that path previously cleared the cookie on any refresh error.
  it('keeps the session cookies when /auth/refresh is rate-limited (429)', () => {
    cy.intercept('POST', '/api/auth/refresh', { statusCode: 429, body: {} }).as('refresh429');

    cy.visit('/patients');
    cy.wait('@refresh429');

    // Both auth cookies survive the 429 — the session is not torn down.
    cy.getCookie('is_logged_in').should('not.be.null');
    cy.getCookie('refresh_token').should('not.be.null');
    // And we are not force-redirected to /login.
    cy.url().should('include', '/patients');
  });
});
