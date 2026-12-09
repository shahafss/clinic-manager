/// <reference types="cypress" />

import {
  createAppointment,
  createPatient,
  firstTreatmentType,
  signupFreshClinic,
  todayAt,
  toDateInputValue,
  toTimeInputValue,
} from '../support/seedHelpers';

/**
 * M5 appointment lifecycle: create → confirm → reload → delete.
 * Verifies FR-009, FR-010, SC-002.
 *
 * Appointments are booked for today so they land in the default (current)
 * week; the event block shows status as a labelled dot, not text.
 */
describe('M5 Appointment Lifecycle — create, confirm, delete, persist on reload', () => {
  let accessToken: string;
  let treatmentTypeId: string;
  let patientId: string;

  beforeEach(() => {
    signupFreshClinic('appt-lifecycle', 'he-IL').then((session) => {
      accessToken = session.accessToken;
      firstTreatmentType(accessToken).then((treatmentType) => {
        treatmentTypeId = treatmentType.id;
      });
      createPatient(accessToken, 'Lifecycle Patient', '054-100-2003').then((id) => {
        patientId = id;
      });
    });
  });

  it('creates an appointment via modal, confirms it, deletes it, and persists on reload', () => {
    const start = todayAt(10);
    const startDate = toDateInputValue(start);
    const startTime = toTimeInputValue(start);
    cy.visit('/en/calendar');

    // ── Open Create modal by clicking a time slot ──
    cy.get('[data-cy="calendar-container"]').should('exist');
    cy.get('[data-cy="open-create-appointment"]').click();

    // Fill in the appointment modal
    cy.get('[data-cy="appointment-modal"]').should('be.visible');
    cy.get('[data-cy="patient-picker-input"]').type('Lifecycle');
    cy.get('[data-cy="patient-picker-option"]').first().click();
    cy.get('[data-cy="treatment-type-select"]').select(treatmentTypeId);
    cy.get('[data-cy="appointment-starts-at"]').clear().type(startDate);
    cy.get('[data-cy="appointment-start-time"]').clear().type(startTime);
    cy.get('[data-cy="appointment-duration"]').clear().type('60');
    cy.get('[data-cy="appointment-modal-submit"]').click();

    // The appointment block should appear on the calendar
    cy.get('[data-cy="calendar-event-block"]').should('have.length.gte', 1);

    // ── Verify SCHEDULED status is shown (status dot label) ──
    cy.get('[data-cy="calendar-event-status-dot"]')
      .first()
      .should('have.attr', 'aria-label', 'Status: Scheduled');

    // ── Open the event to change status to CONFIRMED ──
    // Clicking an event opens the details dialog, which carries the status control:
    // no Edit step is needed to change the status.
    cy.get('[data-cy="calendar-event-block"]').first().click();
    cy.get('[data-cy="appointment-details-modal"]').should('be.visible');
    // The status control marks the current status (SCHEDULED) as the selected one
    cy.get('[data-cy="status-btn-SCHEDULED"]').should('be.disabled');
    cy.get('[data-cy="status-btn-CONFIRMED"]').click();
    // The indicator moves to the newly selected status
    cy.get('[data-cy="status-btn-CONFIRMED"]').should('be.disabled');
    cy.get('[data-cy="appointment-details-close"]').click();
    cy.get('[data-cy="appointment-details-modal"]').should('not.exist');

    // The block should now show CONFIRMED
    cy.get('[data-cy="calendar-event-status-dot"]')
      .first()
      .should('have.attr', 'aria-label', 'Status: Confirmed');

    // ── Reload and assert persistence ──
    cy.reload();
    cy.get('[data-cy="calendar-container"]').should('exist');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 1);
    cy.get('[data-cy="calendar-event-status-dot"]')
      .first()
      .should('have.attr', 'aria-label', 'Status: Confirmed');

    // ── Re-open the appointment: patient, start time, and status are correctly populated ──
    cy.get('[data-cy="calendar-event-block"]').first().click();
    cy.get('[data-cy="appointment-details-modal"]').should('be.visible');
    // The status control indicates the persisted current status
    cy.get('[data-cy="status-btn-CONFIRMED"]').should('be.disabled');
    cy.get('[data-cy="appointment-details-edit"]').click();
    cy.get('[data-cy="appointment-modal"]').should('be.visible');
    cy.get('[data-cy="patient-picker-input"]').should('have.value', 'Lifecycle Patient');
    // Date and time show the appointment's actual local values, not UTC-shifted ones
    cy.get('[data-cy="appointment-starts-at"]').should('have.value', startDate);
    cy.get('[data-cy="appointment-start-time"]').should('have.value', startTime);

    // ── Delete the appointment: it is soft-deleted and leaves the calendar ──
    cy.get('[data-cy="appointment-modal-delete"]').click();
    cy.get('[data-cy="appointment-modal"]').should('not.exist');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 0);

    // ── The deletion persists across a reload ──
    cy.reload();
    cy.get('[data-cy="calendar-container"]').should('exist');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 0);
  });

  it('clicking the patient name in the appointment details modal navigates to /patients/[id]', () => {
    createAppointment(accessToken, { patientId, treatmentTypeId, startsAt: todayAt(11) });
    cy.visit('/en/calendar');

    cy.get('[data-cy="calendar-event-block"]', { timeout: 10_000 }).first().click();
    cy.get('[data-cy="appointment-details-modal"]', { timeout: 5_000 }).should('be.visible');

    // The details modal links the patient name to their profile
    cy.get('[data-testid="appointment-patient-link"]').should('exist').click();

    cy.url({ timeout: 8_000 }).should('include', `/patients/${patientId}`);
  });
});
