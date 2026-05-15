/// <reference types="cypress" />

const UNIQUE_EMAIL = () => `user+${Date.now()}@example.com`;
const VALID_PASSWORD = 'Str0ng!Pass99';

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
      url: `${Cypress.env('API_URL') ?? 'http://localhost:4000'}/auth/signup`,
      body: {
        clinicName: 'Login Test Clinic',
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
      url: `${Cypress.env('API_URL') ?? 'http://localhost:4000'}/auth/signup`,
      body: {
        clinicName: 'Error Test Clinic',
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
      url: `${Cypress.env('API_URL') ?? 'http://localhost:4000'}/auth/signup`,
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
