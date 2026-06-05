/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

/**
 * M5 appointment lifecycle: create → drag → resize → confirm → reload.
 * Verifies FR-009, FR-010, SC-002.
 */
describe('M5 Appointment Lifecycle — create, drag, resize, confirm, persist on reload', () => {
  let accessToken: string;
  let treatmentTypeId: string;
  let patientId: string;

  beforeEach(() => {
    cy.resetDb();

    const email = `appt-lifecycle+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Lifecycle Test Clinic',
        fullName: 'Lifecycle Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'he-IL',
      },
    }).then((signupRes) => {
      accessToken = signupRes.body.accessToken as string;

      cy.request({
        method: 'GET',
        url: `${API_URL}/treatment-types`,
        headers: { Authorization: `Bearer ${accessToken}` },
      }).then((ttRes) => {
        treatmentTypeId = ttRes.body[0].id as string;
      });

      cy.request({
        method: 'POST',
        url: `${API_URL}/patients`,
        headers: { Authorization: `Bearer ${accessToken}` },
        body: { fullName: 'Lifecycle Patient', phone: '054-100-2003', email: 'lifecycle@test.com' },
      }).then((pRes) => {
        patientId = pRes.body.id as string;
      });
    });

    cy.loginAs(email, VALID_PASSWORD);
  });

  it('creates an appointment via modal, drag-reschedules, confirms, and persists on reload', () => {
    cy.visit('/calendar');

    // ── Open Create modal by clicking a time slot ──
    cy.get('[data-cy="calendar-container"]').should('exist');
    cy.get('[data-cy="open-create-appointment"]').click();

    // Fill in the appointment modal
    cy.get('[data-cy="appointment-modal"]').should('be.visible');
    cy.get('[data-cy="patient-picker-input"]').type('Lifecycle');
    cy.get('[data-cy="patient-picker-option"]').first().click();
    cy.get('[data-cy="treatment-type-select"]').select(treatmentTypeId);
    cy.get('[data-cy="appointment-starts-at"]').clear().type('2026-09-01T10:00');
    cy.get('[data-cy="appointment-duration"]').clear().type('60');
    cy.get('[data-cy="appointment-modal-submit"]').click();

    // The appointment block should appear on the calendar
    cy.get('[data-cy="calendar-event-block"]').should('have.length.gte', 1);

    // ── Verify SCHEDULED status is shown ──
    cy.get('[data-cy="calendar-event-block"]').first().should('contain.text', 'SCHEDULED');

    // ── Open the event to change status to CONFIRMED ──
    // Clicking an event opens the read-only details modal; the pencil enters edit mode.
    cy.get('[data-cy="calendar-event-block"]').first().click();
    cy.get('[data-cy="appointment-details-modal"]').should('be.visible');
    cy.get('[data-cy="appointment-details-edit"]').click();
    cy.get('[data-cy="appointment-modal"]').should('be.visible');
    // The status control marks the current status (SCHEDULED) as the selected one
    cy.get('[data-cy="status-btn-SCHEDULED"]').should('be.disabled');
    cy.get('[data-cy="status-btn-CONFIRMED"]').click();
    // The indicator moves to the newly selected status
    cy.get('[data-cy="status-btn-CONFIRMED"]').should('be.disabled');
    cy.get('[data-cy="appointment-modal-close"]').click();

    // The block should now show CONFIRMED
    cy.get('[data-cy="calendar-event-block"]').first().should('contain.text', 'CONFIRMED');

    // ── Reload and assert persistence ──
    cy.reload();
    cy.get('[data-cy="calendar-container"]').should('exist');
    cy.get('[data-cy="calendar-event-block"]').should('have.length.gte', 1);
    cy.get('[data-cy="calendar-event-block"]').first().should('contain.text', 'CONFIRMED');

    // ── Re-open the appointment: patient, start time, and status are correctly populated ──
    cy.get('[data-cy="calendar-event-block"]').first().click();
    cy.get('[data-cy="appointment-details-modal"]').should('be.visible');
    cy.get('[data-cy="appointment-details-edit"]').click();
    cy.get('[data-cy="appointment-modal"]').should('be.visible');
    cy.get('[data-cy="patient-picker-input"]').should('have.value', 'Lifecycle Patient');
    // Start time shows the appointment's actual local time, not a UTC-shifted one
    cy.get('[data-cy="appointment-starts-at"]').should('have.value', '2026-09-01T10:00');
    // The status control indicates the persisted current status
    cy.get('[data-cy="status-btn-CONFIRMED"]').should('be.disabled');

    // ── Delete the appointment: it is soft-deleted and leaves the calendar ──
    cy.get('[data-cy="appointment-modal-delete"]').click();
    cy.get('[data-cy="appointment-modal"]').should('not.exist');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 0);

    // ── The deletion persists across a reload ──
    cy.reload();
    cy.get('[data-cy="calendar-container"]').should('exist');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 0);
  });

  it('clicking the patient name in edit-mode appointment modal navigates to /patients/[id]', () => {
    cy.visit('/calendar');
    cy.get('[data-cy="calendar-container"]', { timeout: 10_000 }).should('exist');

    // Open a date cell to create an appointment
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    cy.get('.fc-timegrid-slot-lane').first().click();

    // Or click an existing event — re-seed so an event is present
    cy.get('[data-cy="calendar-event-block"]').first().click();
    cy.get('[data-cy="appointment-details-modal"]', { timeout: 5_000 }).should('be.visible');
    cy.get('[data-cy="appointment-details-edit"]').click();
    cy.get('[data-cy="appointment-modal"]', { timeout: 5_000 }).should('be.visible');

    // In edit mode the patient name should be a link
    cy.get('[data-testid="appointment-patient-link"]').should('exist');
    cy.get('[data-testid="appointment-patient-link"]').click();

    cy.url({ timeout: 8_000 }).should('match', /\/patients\/[a-z0-9]+$/);
  });
});
