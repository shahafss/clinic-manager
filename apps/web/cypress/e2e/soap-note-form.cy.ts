/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

const EMAIL = `soap+${Date.now()}@example.com`;

describe('M6 SOAP Notes — add, edit, validate', () => {
  before(() => {
    cy.resetDb();
    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'SOAP Clinic',
        fullName: 'SOAP Practitioner',
        email: EMAIL,
        password: VALID_PASSWORD,
      },
    });
    cy.loginAs(EMAIL, VALID_PASSWORD);

    // Seed a patient and an appointment
    cy.window().then((win) => {
      const token = (win as unknown as Record<string, unknown>).__ACCESS_TOKEN__ as string;
      cy.request({
        method: 'POST',
        url: `${API_URL}/patients`,
        headers: { Authorization: `Bearer ${token}` },
        body: { fullName: 'SOAP Test Patient', phone: '054-111-9999' },
      }).then((patRes) => {
        const patientId = patRes.body.id as string;
        cy.wrap(patientId).as('patientId');

        cy.request({
          method: 'GET',
          url: `${API_URL}/treatment-types`,
          headers: { Authorization: `Bearer ${token}` },
        }).then((ttRes) => {
          const treatmentTypeId = ttRes.body[0].id as string;
          cy.request({
            method: 'POST',
            url: `${API_URL}/appointments`,
            headers: { Authorization: `Bearer ${token}` },
            body: {
              patientId,
              treatmentTypeId,
              startsAt: '2026-08-01T09:00:00.000Z',
              durationMin: 60,
            },
          });
        });
      });
    });
  });

  it('adds a SOAP note from an appointment history row, reloads, and asserts the note persists', function () {
    cy.get('@patientId').then((patientId) => {
      cy.visit(`/patients/${patientId as unknown as string}`);
    });

    cy.get('[data-testid="patient-appointment-history"]', { timeout: 10_000 }).should('exist');

    // Click "Add SOAP Note" on the first appointment row
    cy.get('[data-testid="add-soap-note"]').first().click();

    cy.get('[data-testid="soap-note-form"]', { timeout: 5_000 }).should('be.visible');
    cy.get('[data-testid="soap-subjective"]').type('Patient reports knee pain');
    cy.get('[data-testid="soap-objective"]').type('Flexion limited to 90°');
    cy.get('[data-testid="soap-assessment"]').type('Patellofemoral syndrome');
    cy.get('[data-testid="soap-plan"]').type('Ice and rest, follow-up in 2 weeks');
    cy.get('[data-testid="soap-save"]').click();

    // After save the form should close and the note should render
    cy.get('[data-testid="soap-note-item"]', { timeout: 8_000 }).should('exist');
    cy.get('[data-testid="soap-note-item"]').should('contain.text', 'Patellofemoral syndrome');

    // Reload and assert persistence
    cy.reload();
    cy.get('[data-testid="soap-note-item"]', { timeout: 10_000 }).should('exist');
    cy.get('[data-testid="soap-note-item"]').should('contain.text', 'Patellofemoral syndrome');
  });

  it('edits an existing SOAP note and asserts the updated content persists', function () {
    cy.get('@patientId').then((patientId) => {
      cy.visit(`/patients/${patientId as unknown as string}`);
    });

    cy.get('[data-testid="soap-note-item"]', { timeout: 10_000 }).first().as('note');
    cy.get('@note').find('[data-testid="edit-soap-note"]').click();

    cy.get('[data-testid="soap-subjective"]').clear().type('Updated subjective content');
    cy.get('[data-testid="soap-save"]').click();

    cy.get('[data-testid="soap-note-item"]', { timeout: 8_000 }).should(
      'contain.text',
      'Updated subjective content',
    );

    cy.reload();
    cy.get('[data-testid="soap-note-item"]', { timeout: 10_000 }).should(
      'contain.text',
      'Updated subjective content',
    );
  });

  it('shows an inline validation error when subjective is empty', function () {
    cy.get('@patientId').then((patientId) => {
      cy.visit(`/patients/${patientId as unknown as string}`);
    });

    cy.get('[data-testid="add-unlinked-soap-note"]', { timeout: 10_000 }).click();
    cy.get('[data-testid="soap-note-form"]').should('be.visible');

    // Leave subjective empty; fill others
    cy.get('[data-testid="soap-objective"]').type('Objective content');
    cy.get('[data-testid="soap-assessment"]').type('Assessment content');
    cy.get('[data-testid="soap-plan"]').type('Plan content');
    cy.get('[data-testid="soap-save"]').click();

    cy.get('[data-testid="soap-error-subjective"]').should('be.visible');
  });
});
