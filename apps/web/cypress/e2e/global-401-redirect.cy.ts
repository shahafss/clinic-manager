/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

const EMAIL = `expired+${Date.now()}@example.com`;

describe('M6 Global 401 Redirect', () => {
  beforeEach(() => {
    cy.resetDb();
    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: '401 Clinic',
        fullName: '401 Practitioner',
        email: EMAIL,
        password: VALID_PASSWORD,
      },
    });
    cy.loginAs(EMAIL, VALID_PASSWORD);
  });

  it('redirects to /login when the refresh token is rejected on a protected route', () => {
    cy.visit('/calendar');
    cy.get('[data-testid="site-header"]', { timeout: 8_000 }).should('exist');

    // Simulate session loss: wipe the DB. The refresh_token cookie is now stale
    // — /auth/refresh will return 401 on the next API call.
    cy.resetDb();

    // Force a fresh authed API call; the global QueryCache onError sees
    // UnauthorizedError and hard-redirects to /login?next=/calendar.
    cy.reload();

    cy.url({ timeout: 10_000 }).should('include', '/login');
    cy.url().should('include', 'next=');
  });

  it('does NOT redirect when a 401 happens on a public route (e.g. SiteHeader /auth/me on /)', () => {
    // Clear auth cookies entirely so /auth/refresh 401s from a public page.
    cy.clearCookies();
    cy.visit('/');

    // The homepage should render normally — no forced redirect to /login.
    cy.url({ timeout: 6_000 }).should('match', /\/$/);
    cy.get('[data-testid="site-header"]').should('exist');
    cy.get('[data-testid="guest-header"]').should('exist');
    cy.get('[data-testid="signup-cta"]').should('exist');
  });
});
