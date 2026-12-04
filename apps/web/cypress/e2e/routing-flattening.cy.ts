/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';
import { createPatient } from '../support/seedHelpers';

const EMAIL = `routing+${Date.now()}@example.com`;

describe('M6 Routing Flattening', () => {
  // Closure variable, not an alias: Cypress test isolation clears aliases
  // between tests, so an alias set in before() is gone by the second test.
  let patientId: string;

  before(() => {
    cy.resetDb();
    cy.request<{ accessToken: string }>({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Routing Clinic',
        fullName: 'Routing Practitioner',
        email: EMAIL,
        password: VALID_PASSWORD,
      },
    }).then((res) => {
      // Seed a patient so /patients/[id] can be tested
      createPatient(res.body.accessToken, 'Routing Patient', '054-300-4000').then((id) => {
        patientId = id;
      });
    });
  });

  describe('authenticated access — flat URLs load their landmarks', () => {
    beforeEach(() => {
      cy.loginAs(EMAIL, VALID_PASSWORD);
    });

    it('/dashboard renders the dashboard landing', () => {
      cy.visit('/dashboard');
      cy.get('[data-testid="site-header"]', { timeout: 8_000 }).should('exist');
      cy.url().should('include', '/dashboard');
    });

    it('/calendar renders the calendar page', () => {
      cy.visit('/calendar');
      cy.get('[data-testid="site-header"]', { timeout: 8_000 }).should('exist');
      cy.url().should('include', '/calendar');
    });

    it('/patients renders the patient directory', () => {
      cy.visit('/patients');
      cy.get('[data-testid="site-header"]', { timeout: 8_000 }).should('exist');
      cy.url().should('include', '/patients');
    });

    it('/treatment-types renders the treatment types page', () => {
      cy.visit('/treatment-types');
      cy.get('[data-testid="site-header"]', { timeout: 8_000 }).should('exist');
      cy.url().should('include', '/treatment-types');
    });

    it('/patients/[id] renders the patient profile', () => {
      cy.visit(`/patients/${patientId}`);
      cy.get('[data-cy="patient-profile"]', { timeout: 8_000 }).should('exist');
      cy.url().should('include', `/patients/${patientId}`);
    });
  });

  describe('unauthenticated access — redirects to /login?next=<path>', () => {
    beforeEach(() => {
      cy.clearCookies();
    });

    it('visiting /dashboard redirects to /login', () => {
      cy.visit('/dashboard', { failOnStatusCode: false });
      cy.url({ timeout: 8_000 }).should('include', '/login');
      cy.url().should('include', 'next=');
    });

    it('visiting /calendar redirects to /login', () => {
      cy.visit('/calendar', { failOnStatusCode: false });
      cy.url({ timeout: 8_000 }).should('include', '/login');
      cy.url().should('include', 'next=');
    });

    it('visiting /patients redirects to /login', () => {
      cy.visit('/patients', { failOnStatusCode: false });
      cy.url({ timeout: 8_000 }).should('include', '/login');
      cy.url().should('include', 'next=');
    });

    it('visiting /treatment-types redirects to /login', () => {
      cy.visit('/treatment-types', { failOnStatusCode: false });
      cy.url({ timeout: 8_000 }).should('include', '/login');
      cy.url().should('include', 'next=');
    });
  });
});
