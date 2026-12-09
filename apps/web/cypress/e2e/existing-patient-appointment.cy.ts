/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';
import { todayAt, toDateInputValue, toTimeInputValue } from '../support/seedHelpers';

/**
 * PRD Flow #3 — booking for an existing patient with treatment-type auto-fill.
 * Verifies FR-012 (duration auto-fill), US1 acceptance scenario 2.
 */
describe('M5 PRD Flow #3 — Book appointment for existing patient with auto-fill duration', () => {
  let accessToken: string;

  beforeEach(() => {
    cy.resetDb();

    const email = `existing-patient-flow+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Existing Patient Flow Clinic',
        fullName: 'Existing Patient Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'he-IL',
      },
    }).then((signupRes) => {
      accessToken = signupRes.body.accessToken as string;

      // Seed a patient that already exists in the directory
      cy.request({
        method: 'POST',
        url: `${API_URL}/patients`,
        headers: { Authorization: `Bearer ${accessToken}` },
        body: {
          fullName: 'Existing Patient',
          phone: '054-700-8009',
          email: 'existing@patient.com',
        },
      });
    });

    cy.loginAs(email, VALID_PASSWORD);
  });

  it('selects an existing patient and auto-fills duration from the treatment type', () => {
    cy.visit('/calendar');

    cy.get('[data-cy="calendar-container"]').should('exist');

    // Open the create-appointment modal
    cy.get('[data-cy="open-create-appointment"]').click();
    cy.get('[data-cy="appointment-modal"]').should('be.visible');

    // Search for and select the existing patient
    cy.get('[data-cy="patient-picker-input"]').type('Existing');
    cy.get('[data-cy="patient-picker-option"]').should('contain.text', 'Existing Patient').click();
    cy.get('[data-cy="patient-picker-input"]').should('have.value', 'Existing Patient');

    // Select the first treatment type
    cy.get('[data-cy="treatment-type-select"]')
      .find('option')
      .not('[value=""]')
      .first()
      .then(($opt) => {
        cy.get('[data-cy="treatment-type-select"]').select($opt.val() as string);
      });

    // Duration auto-fills from the treatment type's defaultDurationMin
    cy.get('[data-cy="appointment-duration"]').should('not.have.value', '');
    cy.get('[data-cy="appointment-duration"]')
      .invoke('val')
      .then((val) => {
        expect(Number(val)).to.be.greaterThan(0);
      });

    // Set the start time and submit
    const start = todayAt(10);
    cy.get('[data-cy="appointment-starts-at"]').clear().type(toDateInputValue(start));
    cy.get('[data-cy="appointment-start-time"]').clear().type(toTimeInputValue(start));
    cy.get('[data-cy="appointment-modal-submit"]').click();

    // A color-coded block appears on the calendar
    cy.get('[data-cy="calendar-event-block"]').should('have.length.gte', 1);

    // The block is tinted from the treatment type's colour (its --tint-bg custom property)
    cy.get('[data-cy="calendar-event-block"]')
      .first()
      .should('have.attr', 'style')
      .and('include', '--tint-bg');
  });
});
