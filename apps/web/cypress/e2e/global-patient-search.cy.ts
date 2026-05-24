/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

const EMAIL = `search+${Date.now()}@example.com`;

describe('M6 Global Patient Search', () => {
  before(() => {
    cy.resetDb();
    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Search Clinic',
        fullName: 'Search Practitioner',
        email: EMAIL,
        password: VALID_PASSWORD,
      },
    });
    cy.loginAs(EMAIL, VALID_PASSWORD);

    // Create a patient to search for
    cy.window().then((win) => {
      const token = (win as unknown as Record<string, unknown>).__ACCESS_TOKEN__ as string;
      cy.request({
        method: 'POST',
        url: `${API_URL}/patients`,
        headers: { Authorization: `Bearer ${token}` },
        body: { fullName: 'Noga Levi', phone: '054-200-3000' },
      });
    });
  });

  beforeEach(() => {
    cy.loginAs(EMAIL, VALID_PASSWORD);
    cy.visit('/dashboard');
  });

  it('shows search results when typing ≥ 2 characters', () => {
    cy.get('[data-testid="global-patient-search"]', { timeout: 8_000 }).should('exist');
    cy.get('[data-testid="global-patient-search"]').type('No');

    cy.get('[data-testid="global-patient-search-result"]', { timeout: 8_000 }).should(
      'contain.text',
      'Noga',
    );
  });

  it('shows no listbox for ≤ 1 character', () => {
    cy.get('[data-testid="global-patient-search"]').type('N');
    cy.get('[data-testid="global-patient-search-result"]').should('not.exist');
  });

  it('navigates to the patient profile with arrow-down + Enter', () => {
    cy.get('[data-testid="global-patient-search"]').type('Nog');
    cy.get('[data-testid="global-patient-search-result"]', { timeout: 8_000 }).should('exist');
    cy.get('[data-testid="global-patient-search"]').type('{downarrow}').type('{enter}');
    cy.url({ timeout: 8_000 }).should('match', /\/patients\/[a-z0-9]+$/);
  });

  it('closes the listbox on Escape', () => {
    cy.get('[data-testid="global-patient-search"]').type('Nog');
    cy.get('[data-testid="global-patient-search-result"]', { timeout: 8_000 }).should('exist');
    cy.get('[data-testid="global-patient-search"]').type('{esc}');
    cy.get('[data-testid="global-patient-search-result"]').should('not.exist');
  });

  it('closes the listbox on outside click', () => {
    cy.get('[data-testid="global-patient-search"]').type('Nog');
    cy.get('[data-testid="global-patient-search-result"]', { timeout: 8_000 }).should('exist');
    cy.get('body').click(10, 10);
    cy.get('[data-testid="global-patient-search-result"]').should('not.exist');
  });

  it('does not show the search input when unauthenticated', () => {
    cy.clearCookies();
    cy.visit('/');
    cy.get('[data-testid="global-patient-search"]').should('not.exist');
  });
});
