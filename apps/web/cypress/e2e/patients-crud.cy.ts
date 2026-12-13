/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

describe('M3 Patient Mini-CRM — create → search → profile → edit → attach → delete', () => {
  beforeEach(() => {
    cy.resetDb();

    const email = `practitioner+${Date.now()}@example.com`;
    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'CRM Test Clinic',
        fullName: 'CRM Practitioner',
        email,
        password: VALID_PASSWORD,
      },
    });
    cy.loginAs(email, VALID_PASSWORD);
  });

  it('runs the full patient lifecycle', () => {
    cy.visit('/en/patients');

    // ── Create ──
    cy.get('[data-cy="new-patient"]').click();
    cy.get('#fullName').type('Dana Mizrahi');
    cy.get('#phone').type('054-987-6543');
    cy.get('#email').type('dana.mizrahi@example.com');
    cy.get('#mainComplaint').type('Shoulder pain');
    cy.get('[data-cy="patient-form-submit"]').click();

    cy.get('[data-cy="patient-row"]').should('contain.text', 'Dana Mizrahi');

    // ── Search ──
    cy.get('[data-cy="patient-search"]').type('mizrahi');
    cy.get('[data-cy="patient-row"]').should('have.length', 1);
    cy.get('[data-cy="patient-row"]').should('contain.text', 'Dana Mizrahi');

    // ── Open profile ──
    cy.get('[data-cy="patient-row"]').first().click();
    cy.url().should('match', /\/patients\/[a-z0-9]+$/);
    cy.get('[data-cy="patient-profile"]').should('contain.text', 'Dana Mizrahi');

    // ── Edit ──
    // The profile edits in place (011 redesign) rather than reopening PatientForm.
    cy.get('[data-cy="edit-patient"]').click();
    cy.get('#profile-mainComplaint').clear().type('Neck and shoulder pain');
    cy.get('[data-cy="save-patient-edit"]').click();
    cy.get('[data-cy="patient-profile"]').should('contain.text', 'Neck and shoulder pain');

    // ── Upload an attachment ──
    cy.get('[data-cy="attachment-input"]').selectFile(
      {
        contents: Cypress.Buffer.from('%PDF-1.4 test attachment'),
        fileName: 'referral.pdf',
        mimeType: 'application/pdf',
      },
      { force: true },
    );
    cy.get('[data-cy="attachment-item"]').should('contain.text', 'referral.pdf');

    // ── Soft delete ──
    // Delete lives in the header's "more" menu (017); Confirm is in the dialog.
    cy.get('[data-cy="patient-more"]').click();
    cy.get('[data-cy="delete-patient"]').click();
    cy.get('[data-cy="confirm-delete-patient"]').click();
    cy.url({ timeout: 10_000 }).should('match', /\/patients$/);
    cy.get('[data-cy="patient-search"]').type('mizrahi');
    cy.contains('No patients found').should('be.visible');
  });
});
