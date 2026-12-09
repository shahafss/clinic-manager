/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';
import { todayAt, toDateInputValue, toTimeInputValue } from '../support/seedHelpers';

/**
 * PRD Flow #1 — modal-swap new patient creation during appointment booking.
 * Verifies FR-015, US1 acceptance scenario 1.
 *
 * Key assertions:
 * - Clicking "New Patient" in the PatientPicker swaps the modal to PatientForm view (no nested forms)
 * - No page reload occurs during the entire flow
 * - After patient creation the appointment form restores with the new patient auto-selected
 * - Appointment can be saved immediately
 * - The new patient also appears in the patient directory
 */
describe('M5 PRD Flow #1 — Create new patient via modal-swap during appointment booking', () => {
  beforeEach(() => {
    cy.resetDb();

    const email = `new-patient-flow+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'New Patient Flow Clinic',
        fullName: 'New Patient Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'he-IL',
      },
    });

    cy.loginAs(email, VALID_PASSWORD);
  });

  it('swaps modal to patient form, creates patient without page reload, auto-selects, and books appointment', () => {
    cy.visit('/calendar');
    cy.get('[data-cy="calendar-container"]').should('exist');

    // Plant a marker on window — it will be gone if a page reload occurs
    cy.window().then((win) => {
      (win as Window & { __noReload?: boolean }).__noReload = true;
    });

    // Open the appointment modal
    cy.get('[data-cy="open-create-appointment"]').click();
    cy.get('[data-cy="appointment-modal"]').should('be.visible');

    // The appointment form should be visible (not the patient form yet)
    cy.get('[data-cy="patient-picker-input"]').should('exist');

    // Focus the patient picker to reveal the dropdown
    cy.get('[data-cy="patient-picker-input"]').click();

    // Click "Create new patient" — should swap the modal view, NOT reload
    cy.get('[data-cy="create-new-patient-btn"]').click();

    // The patient creation view should now be shown inside the modal
    cy.get('[data-cy="appointment-modal"]').should('be.visible');
    cy.get('[data-cy="patient-creation-view"]').should('be.visible');

    // The appointment form fields should NOT be visible (clean swap, no nested forms)
    cy.get('[data-cy="appointment-modal-submit"]').should('not.exist');

    // Fill in the patient form
    cy.get('#fullName').type('Modal Swap Patient');
    cy.get('#phone').type('054-500-6007');
    cy.get('#email').type('modal-swap@patient.com');

    // Save the new patient
    cy.get('[data-cy="patient-form-submit"]').click();

    // Assert NO page reload happened
    cy.window()
      .its('__noReload' as keyof Window)
      .should('be.true');

    // The modal should have swapped back to the appointment form
    cy.get('[data-cy="patient-creation-view"]').should('not.exist');
    cy.get('[data-cy="appointment-modal"]').should('be.visible');

    // The new patient should be auto-selected in the picker
    cy.get('[data-cy="patient-picker-input"]').should('have.value', 'Modal Swap Patient');

    // Complete the appointment booking
    cy.get('[data-cy="treatment-type-select"]')
      .find('option')
      .not('[value=""]')
      .first()
      .then(($opt) => {
        cy.get('[data-cy="treatment-type-select"]').select($opt.val() as string);
      });
    const start = todayAt(10);
    cy.get('[data-cy="appointment-starts-at"]').clear().type(toDateInputValue(start));
    cy.get('[data-cy="appointment-start-time"]').clear().type(toTimeInputValue(start));
    cy.get('[data-cy="appointment-modal-submit"]').click();

    // The appointment block appears on the calendar
    cy.get('[data-cy="calendar-event-block"]').should('have.length.gte', 1);

    // The new patient also appears in the patient directory
    cy.visit('/patients');
    cy.get('[data-cy="patient-row"]').should('contain.text', 'Modal Swap Patient');
  });
});
