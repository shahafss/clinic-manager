/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

const UNIQUE_EMAIL = () => `user+${Date.now()}@example.com`;

describe('M1 Auth — signup → login → dashboard', () => {
  beforeEach(() => {
    cy.resetDb();
  });

  it('signup flow: fill form → submit → land on dashboard', () => {
    const email = UNIQUE_EMAIL();

    cy.visit('/signup');
    cy.get('#clinicName').type('My Test Clinic');
    cy.get('#fullName').type('Jane Practitioner');
    cy.get('#email').type(email);
    cy.get('#password').type(VALID_PASSWORD);

    cy.get('button[type="submit"]').click();

    cy.url({ timeout: 10_000 }).should('include', '/dashboard');
  });

  it('login flow: signup first, then log in via login page', () => {
    const email = UNIQUE_EMAIL();

    // Signup via API (no UI required)
    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Login Test Clinic',
        fullName: 'Login User',
        email,
        password: VALID_PASSWORD,
      },
    });
    // Signup goes through the same-origin /api proxy, so it also signs the
    // browser in (first-party session cookies) and /login would redirect to
    // the dashboard. Start the login flow signed out.
    cy.clearCookies();

    cy.visit('/login');
    cy.get('#email').type(email);
    cy.get('#password').type(VALID_PASSWORD);
    cy.get('button[type="submit"]').click();

    cy.url({ timeout: 10_000 }).should('include', '/dashboard');
  });

  it('login with wrong password shows error', () => {
    const email = UNIQUE_EMAIL();

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Error Test Clinic',
        fullName: 'Error User',
        email,
        password: VALID_PASSWORD,
      },
    });
    // Signup goes through the same-origin /api proxy, so it also signs the
    // browser in (first-party session cookies) and /login would redirect to
    // the dashboard. Start the login flow signed out.
    cy.clearCookies();

    // English locale so the error copy below matches (bare /login is Hebrew).
    cy.visit('/en/login');
    cy.get('#email').type(email);
    cy.get('#password').type('WrongPassword99');
    cy.get('button[type="submit"]').click();

    cy.contains('Invalid email or password').should('be.visible');
    cy.url().should('include', '/login');
  });

  it('unauthenticated /dashboard redirects to /login', () => {
    cy.visit('/dashboard', { failOnStatusCode: false });
    cy.url().should('include', '/login');
  });

  it('cy.loginAs command works', () => {
    const email = UNIQUE_EMAIL();

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'LoginAs Test Clinic',
        fullName: 'LoginAs User',
        email,
        password: VALID_PASSWORD,
      },
    });

    cy.loginAs(email, VALID_PASSWORD);
    cy.visit('/dashboard');
    cy.url().should('include', '/dashboard');
  });
});
