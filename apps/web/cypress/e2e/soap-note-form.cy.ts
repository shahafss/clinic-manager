/// <reference types="cypress" />

import {
  createAppointment,
  createPatient,
  createSoapNote,
  firstTreatmentType,
  signupFreshClinic,
} from '../support/seedHelpers';

/**
 * SOAP notes on the redesigned (011) patient profile:
 * - a note linked to an appointment lives inside that appointment's
 *   collapsible history row (expand the row to add/see/edit it);
 * - unlinked notes live in the standalone notes card as `soap-note-item`s.
 *
 * Each test seeds its own data so tests do not depend on one another.
 */
describe('M6 SOAP Notes — add, edit, validate', () => {
  let accessToken: string;
  let patientId: string;
  let appointmentId: string;

  beforeEach(() => {
    signupFreshClinic('soap').then((session) => {
      accessToken = session.accessToken;
      createPatient(accessToken, 'SOAP Test Patient', '054-111-9999').then((id) => {
        patientId = id;
        firstTreatmentType(accessToken).then(({ id: treatmentTypeId }) => {
          createAppointment(accessToken, {
            patientId: id,
            treatmentTypeId,
            startsAt: new Date('2026-08-01T09:00:00.000Z'),
          }).then((apptId) => {
            appointmentId = apptId;
          });
        });
      });
    });
  });

  function openFirstHistoryRow(): void {
    cy.get('[data-testid="patient-appointment-history"]', { timeout: 10_000 }).should('exist');
    cy.get('[data-testid="appointment-history-row-toggle"]').first().click();
  }

  it('adds a SOAP note from an appointment history row, reloads, and asserts the note persists', () => {
    cy.visit(`/en/patients/${patientId}`);
    openFirstHistoryRow();

    cy.get('[data-testid="add-soap-note"]').first().click();

    cy.get('[data-testid="soap-note-form"]', { timeout: 5_000 }).should('be.visible');
    cy.get('[data-testid="soap-subjective"]').type('Patient reports knee pain');
    cy.get('[data-testid="soap-objective"]').type('Flexion limited to 90°');
    cy.get('[data-testid="soap-assessment"]').type('Patellofemoral syndrome');
    cy.get('[data-testid="soap-plan"]').type('Ice and rest, follow-up in 2 weeks');
    cy.get('[data-testid="soap-save"]').click();

    // After save the form closes and the linked note renders inside the row
    cy.get('[data-testid="soap-note-form"]').should('not.exist');
    cy.get('[data-testid="appointment-history-row"]')
      .first()
      .should('contain.text', 'Patellofemoral syndrome');

    // Reload and assert persistence
    cy.reload();
    openFirstHistoryRow();
    cy.get('[data-testid="appointment-history-row"]')
      .first()
      .should('contain.text', 'Patellofemoral syndrome');
  });

  it('edits an existing linked SOAP note and asserts the updated content persists', () => {
    createSoapNote(accessToken, patientId, {
      appointmentId,
      subjective: 'Original subjective content',
      objective: 'Objective content',
      assessment: 'Assessment content',
      plan: 'Plan content',
    });

    cy.visit(`/en/patients/${patientId}`);
    openFirstHistoryRow();
    cy.get('[data-testid="edit-linked-soap-note"]').click();

    cy.get('[data-testid="soap-subjective"]').clear().type('Updated subjective content');
    cy.get('[data-testid="soap-save"]').click();

    cy.get('[data-testid="soap-note-form"]').should('not.exist');
    cy.get('[data-testid="appointment-history-row"]')
      .first()
      .should('contain.text', 'Updated subjective content');

    cy.reload();
    openFirstHistoryRow();
    cy.get('[data-testid="appointment-history-row"]')
      .first()
      .should('contain.text', 'Updated subjective content');
  });

  it('edits an unlinked SOAP note from the standalone notes card', () => {
    createSoapNote(accessToken, patientId, {
      subjective: 'Standalone subjective',
      objective: 'Objective content',
      assessment: 'Standalone assessment',
      plan: 'Plan content',
    });

    cy.visit(`/en/patients/${patientId}`);
    // The notes section lists every note, so find this one by its section and its text.
    cy.get('[data-testid="unlinked-notes-section"]')
      .contains('[data-testid="soap-note-item"]', 'Standalone assessment', { timeout: 10_000 })
      .find('[data-testid="edit-soap-note"]')
      .click();

    cy.get('[data-testid="soap-assessment"]').clear().type('Revised assessment');
    cy.get('[data-testid="soap-save"]').click();

    cy.get('[data-testid="unlinked-notes-section"]')
      .find('[data-testid="soap-note-item"]')
      .should('contain.text', 'Revised assessment');
    cy.reload();
    cy.get('[data-testid="unlinked-notes-section"]')
      .find('[data-testid="soap-note-item"]', { timeout: 10_000 })
      .should('contain.text', 'Revised assessment');
  });

  it('shows an inline validation error when subjective is empty', () => {
    cy.visit(`/en/patients/${patientId}`);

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
