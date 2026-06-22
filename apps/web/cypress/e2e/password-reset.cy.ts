/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

const UNIQUE_EMAIL = () => `reset+${Date.now()}@example.com`;
const NEW_PASSWORD = 'N3w!Passw0rd99';

describe('Password reset flow', () => {
  beforeEach(() => {
    cy.resetDb();
  });

  it('forgot-password shows a neutral success message for any email (no enumeration)', () => {
    cy.visit('/en/forgot-password');
    cy.get('#email').type('nobody@example.com');
    cy.get('button[type="submit"]').click();

    cy.contains('Check your email').should('be.visible');
  });

  it('happy path: request token → set new password → log in with the new password', () => {
    const email = UNIQUE_EMAIL();

    // Seed a user via the API.
    cy.request('POST', `${API_URL}/auth/signup`, {
      organizationName: 'Reset Org',
      fullName: 'Reset User',
      email,
      password: VALID_PASSWORD,
    });
    // Drop the session cookie signup set, or the guest reset page redirects to /dashboard.
    cy.clearCookies();

    // Obtain a real, single-use reset token through the test-only seam.
    cy.request('POST', `${API_URL}/test/issue-reset-token`, { email })
      .its('body.token')
      .then((token) => {
        expect(token).to.be.a('string').and.not.be.empty;

        cy.visit(`/en/reset-password?token=${token}`);
        cy.get('#password').type(NEW_PASSWORD);
        cy.get('#confirmPassword').type(NEW_PASSWORD);
        cy.get('button[type="submit"]').click();

        cy.contains('Password updated').should('be.visible');
      });

    // The new password now works at login.
    cy.clearCookies();
    cy.visit('/en/login');
    cy.get('#email').type(email);
    cy.get('#password').type(NEW_PASSWORD);
    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 10_000 }).should('include', '/dashboard');
  });

  it('rejects an invalid or expired token with an inline error', () => {
    cy.clearCookies();
    cy.visit('/en/reset-password?token=deadbeefnotarealtoken');
    cy.get('#password').type(NEW_PASSWORD);
    cy.get('#confirmPassword').type(NEW_PASSWORD);
    cy.get('button[type="submit"]').click();

    cy.contains('This reset link is invalid or has expired').should('be.visible');
  });

  it('mismatched confirmation password is blocked client-side', () => {
    cy.clearCookies();
    cy.visit('/en/reset-password?token=any-token-value');
    cy.get('#password').type(NEW_PASSWORD);
    cy.get('#confirmPassword').type('Different99!');
    cy.get('button[type="submit"]').click();

    cy.contains('Passwords do not match').should('be.visible');
  });
});
