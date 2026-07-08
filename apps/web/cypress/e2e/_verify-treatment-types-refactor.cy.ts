/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

// Ad-hoc, throwaway verification spec for the Button/Field/AdornedInput/ModalShell
// primitive refactor on the Treatment Types page. Not part of the permanent suite —
// deleted after the manual verification run. Does NOT call cy.resetDb() so it never
// touches existing local dev data; it signs up an isolated new clinic instead.
describe('verify: treatment-types primitive refactor', () => {
  it('exercises Add/Edit modal, adorned inputs, responsive Add button, and empty state', () => {
    const email = `verify-tt+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Verify TT Clinic',
        fullName: 'Verify Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'en',
      },
    });

    cy.visit('/en/treatment-types');
    cy.contains('h1', 'Treatment Types', { timeout: 10000 }).should('be.visible');
    cy.screenshot('01-list-loaded');

    // Desktop Add button opens modal
    cy.contains('button', 'Add Treatment Type').should('be.visible').click();
    cy.contains('h2', 'Add Treatment Type').should('be.visible');
    cy.screenshot('02-add-modal-open');

    // Adorned inputs: suffix "min" and prefix "₪"
    cy.contains('min').should('be.visible');
    cy.contains('₪').should('be.visible');

    // Cancel closes without creating
    cy.contains('button', 'Cancel').click();
    cy.contains('h2', 'Add Treatment Type').should('not.exist');
    cy.screenshot('03-after-cancel');

    // Reopen, fill, submit
    cy.contains('button', 'Add Treatment Type').click();
    cy.get('input[placeholder="e.g. Acupuncture"]').type('Verification Massage');
    cy.get('input[inputmode="numeric"]').clear().type('30');
    cy.contains('button', 'Create treatment').click();
    cy.contains('Verification Massage', { timeout: 10000 }).should('be.visible');
    cy.screenshot('04-created-row');

    // Edit reopens modal pre-filled — scope to the specific row, visible button only
    cy.contains('Verification Massage')
      .closest('[class*="rounded-md"]')
      .find('button:contains("Edit"):visible')
      .click();
    cy.get('input[placeholder="e.g. Acupuncture"]').should('have.value', 'Verification Massage');
    cy.screenshot('05-edit-modal-prefilled');

    // Close via the X icon button (aria-label)
    cy.get('button[aria-label="Close"]').click();
    cy.contains('h2', 'Edit Treatment', { timeout: 2000 }).should('not.exist');

    // Mobile viewport: desktop labelled button hidden, icon-only Add visible
    cy.viewport(375, 800);
    cy.contains('button', 'Add Treatment Type').should('not.be.visible');
    cy.get('button[aria-label="Add Treatment Type"]').should('be.visible');
    cy.screenshot('06-mobile-viewport');
    cy.get('button[aria-label="Add Treatment Type"]').click();
    cy.contains('h2', 'Add Treatment Type').should('be.visible');
    cy.screenshot('06b-mobile-add-modal');
    cy.get('body').type('{esc}');
    cy.contains('h2', 'Add Treatment Type').should('not.exist');

    // Back to desktop, Inactive filter with no inactive types shows the empty state
    cy.viewport(1280, 900);
    cy.contains('button', 'Inactive').click();
    cy.contains('No treatments here').should('be.visible');
    cy.screenshot('07-empty-state-via-filter');
  });
});
