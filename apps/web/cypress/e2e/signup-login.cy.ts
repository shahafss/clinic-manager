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
    cy.get('#organizationName').type('My Test Org');
    cy.get('#fullName').type('Jane Member');
    cy.get('#email').type(email);
    cy.get('#password').type(VALID_PASSWORD);

    cy.get('button[type="submit"]').click();

    cy.url({ timeout: 10_000 }).should('include', '/dashboard');
  });

  it('login flow: signup first, then log in via login page', () => {
    const email = UNIQUE_EMAIL();

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        organizationName: 'Login Test Org',
        fullName: 'Login User',
        email,
        password: VALID_PASSWORD,
      },
    });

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
        organizationName: 'Error Test Org',
        fullName: 'Error User',
        email,
        password: VALID_PASSWORD,
      },
    });

    cy.visit('/login');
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
        organizationName: 'LoginAs Test Org',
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
