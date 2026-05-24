/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

const EMAIL = `picker+${Date.now()}@example.com`;

describe('M6 PatientPicker — initial list', () => {
  before(() => {
    cy.resetDb();
    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Picker Clinic',
        fullName: 'Picker Practitioner',
        email: EMAIL,
        password: VALID_PASSWORD,
      },
    });
    cy.loginAs(EMAIL, VALID_PASSWORD);

    // Seed a couple of patients so the dropdown has something to render.
    cy.window().then((win) => {
      const token = (win as unknown as Record<string, unknown>).__ACCESS_TOKEN__ as string;
      for (const name of ['Aviv Mizrahi', 'Bar Cohen', 'Gal Levi']) {
        cy.request({
          method: 'POST',
          url: `${API_URL}/patients`,
          headers: { Authorization: `Bearer ${token}` },
          body: { fullName: name, phone: `054-100-${Math.floor(1000 + Math.random() * 8999)}` },
        });
      }
    });
  });

  beforeEach(() => {
    cy.loginAs(EMAIL, VALID_PASSWORD);
  });

  it('shows existing patients immediately when the dropdown opens with no search text', () => {
    cy.visit('/calendar');

    // Open a New Appointment modal — exact opener varies by page, but the
    // modal always exposes the patient-picker input under data-cy.
    cy.contains('button', /new|create/i, { timeout: 8_000 })
      .first()
      .click();
    cy.get('[data-cy="appointment-modal"]', { timeout: 8_000 }).should('exist');

    // Focus the picker; do NOT type anything.
    cy.get('[data-cy="patient-picker-input"]').focus();

    // At least one existing patient option should appear without any keystrokes.
    cy.get('[data-cy="patient-picker-option"]', { timeout: 8_000 })
      .should('have.length.greaterThan', 0)
      .first()
      .should('be.visible');
  });
});
