/// <reference types="cypress" />

import { createAttachment, createPatient, signupFreshClinic } from '../support/seedHelpers';

/**
 * The patients area in Plum & Crimson (017): list, new patient, and the patient page with
 * its side menu, quick actions and document delete, then the same page at phone width.
 *
 * `signupFreshClinic` resets the database, so each test starts clean and leaves nothing behind.
 * Texts are the English messages (`/en/...`); everything else is found by its hook.
 */

const PATIENT_NAME = 'Redesign Patient';
const PATIENT_PHONE = '054-100-2030';
const FILE_NAME = 'referral.pdf';
const SECTION_IDS = ['summary', 'appointments', 'notes', 'herbs', 'documents', 'receipts'];

function sectionLink(section: string): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy.get(`[data-cy="patient-section-link"][data-section="${section}"]`);
}

/** The menu badges appear once each list has loaded; later layout changes would clear a jump. */
function waitForMenuCounts(): void {
  sectionLink('appointments').should('contain.text', '0');
  sectionLink('notes').should('contain.text', '0');
  sectionLink('documents').should('contain.text', '0');
}

describe('Patients list and new patient (017)', () => {
  let accessToken: string;

  beforeEach(() => {
    signupFreshClinic('patients-list').then((session) => {
      accessToken = session.accessToken;
    });
  });

  it('shows the empty state for a clinic with no patients', () => {
    cy.visit('/en/patients');

    cy.get('[data-cy="patient-list-empty"]').should('be.visible');
    cy.get('[data-cy="patient-list-count"]').should('contain.text', '0 patients');
    cy.get('[data-cy="patient-row"]').should('not.exist');
  });

  it('shows the patient count, and "no patients found" for a search with no match', () => {
    createPatient(accessToken, 'First Patient', '054-100-0001');
    createPatient(accessToken, 'Second Patient', '054-100-0002');

    cy.visit('/en/patients');

    cy.get('[data-cy="patient-row"]').should('have.length', 2);
    cy.get('[data-cy="patient-list-count"]').should('contain.text', '2 patients');
    cy.get('[data-cy="patient-list-empty"]').should('not.exist');

    cy.get('[data-cy="patient-search"]').type('zzzz-no-such-patient');
    cy.get('[data-cy="patient-row"]').should('not.exist');
    cy.contains('No patients found').should('be.visible');
    // A search that finds nothing is not the empty-clinic state.
    cy.get('[data-cy="patient-list-empty"]').should('not.exist');
  });

  it('Cancel on the new-patient page returns to the list without saving', () => {
    cy.visit('/en/patients');
    cy.get('[data-cy="new-patient"]').click();
    cy.location('pathname').should('match', /\/patients\/new$/);

    cy.get('#fullName').type('Never Saved');
    cy.get('[data-cy="patient-form-cancel"]').click();

    cy.location('pathname').should('match', /\/patients$/);
    cy.get('[data-cy="patient-list-empty"]').should('be.visible');
    cy.get('[data-cy="patient-row"]').should('not.exist');
  });

  it('saving a new patient shows a toast and returns to the list with the patient in it', () => {
    cy.visit('/en/patients/new');

    cy.get('#fullName').type('Toast Patient');
    cy.get('#phone').type('054-100-3040');
    cy.get('[data-cy="patient-form-submit"]').click();

    cy.location('pathname').should('match', /\/patients$/);
    cy.get('[data-testid="toast"]').should('contain.text', 'Patient saved');
    cy.get('[data-cy="patient-row"]').should('contain.text', 'Toast Patient');
  });
});

describe('Patient page (017)', () => {
  let accessToken: string;
  let patientId: string;

  beforeEach(() => {
    signupFreshClinic('patient-page').then((session) => {
      accessToken = session.accessToken;
      createPatient(accessToken, PATIENT_NAME, PATIENT_PHONE).then((id) => {
        patientId = id;
      });
    });
  });

  function visitPatient(): void {
    cy.visit(`/en/patients/${patientId}`);
    cy.get('[data-cy="patient-profile"]').should('contain.text', PATIENT_NAME);
  }

  it('the side menu has six entries, and a jump scrolls to the section and marks it current', () => {
    visitPatient();

    cy.get('[data-cy="patient-section-nav"]').should('be.visible');
    cy.get('[data-cy="patient-section-link"]').should('have.length', SECTION_IDS.length);
    SECTION_IDS.forEach((section, index) => {
      cy.get('[data-cy="patient-section-link"]')
        .eq(index)
        .should('have.attr', 'data-section', section);
    });
    sectionLink('summary').should('have.attr', 'aria-current', 'location');
    waitForMenuCounts();

    // The links are on screen at scroll 0: no scroll-into-view before the click.
    sectionLink('documents').click({ scrollBehavior: false });

    sectionLink('documents').should('have.attr', 'aria-current', 'location');
    sectionLink('summary').should('not.have.attr', 'aria-current');
    cy.get('[data-cy="patient-section-link"][aria-current="location"]').should('have.length', 1);
    cy.get('#patient-section-documents').should(($section) => {
      const box = $section[0]?.getBoundingClientRect();
      expect(box, 'documents section box').to.not.equal(undefined);
      expect(
        box?.top ?? Number.POSITIVE_INFINITY,
        'section top is inside the viewport',
      ).to.be.lessThan(Cypress.config('viewportHeight'));
      expect(
        box?.bottom ?? Number.NEGATIVE_INFINITY,
        'section bottom is below the top',
      ).to.be.greaterThan(0);
    });
  });

  it('quick note opens the note form in the notes section with Subjective focused', () => {
    visitPatient();

    cy.get('[data-testid="soap-note-form"]').should('not.exist');
    waitForMenuCounts();
    cy.get('[data-cy="patient-quick-note"]').click({ scrollBehavior: false });

    cy.get('[data-testid="unlinked-notes-section"]')
      .find('[data-testid="soap-note-form"]')
      .should('be.visible');
    cy.get('[data-testid="soap-subjective"]').should('have.focus');
    sectionLink('notes').should('have.attr', 'aria-current', 'location');
  });

  it('quick appointment opens the appointment dialog with the patient already chosen', () => {
    visitPatient();

    cy.get('[data-cy="patient-quick-appointment"]').click();

    // The dialog is loaded lazily, so give it time to arrive.
    cy.get('[data-cy="appointment-modal"]', { timeout: 15_000 }).should('be.visible');
    cy.get('[data-cy="patient-picker-input"]').should('have.value', PATIENT_NAME);
  });

  it('document delete: Cancel keeps the file, Confirm removes the row and the count', () => {
    createAttachment(accessToken, patientId, {
      fileName: FILE_NAME,
      mimeType: 'application/pdf',
      sizeBytes: 4096,
    });
    visitPatient();

    cy.get('[data-cy="attachment-item"]', { timeout: 10_000 })
      .should('have.length', 1)
      .and('contain.text', FILE_NAME);
    // From 641px up the three actions are icon buttons on the row.
    cy.get('[data-cy="attachment-item"]').within(() => {
      cy.get('[data-cy="attachment-view"]').should('be.visible');
      cy.get('[data-cy="attachment-download"]').should('be.visible');
      cy.get('[data-cy="attachment-more"]').should('not.exist');
    });

    // Cancel: the dialog closes and nothing is deleted.
    cy.get('[data-cy="attachment-delete"]').click();
    cy.get('[data-cy="confirm-delete-attachment"]').should('be.visible');
    cy.contains('dialog[open] button', 'Cancel').click();
    cy.get('[data-cy="confirm-delete-attachment"]').should('not.exist');
    cy.get('[data-cy="attachment-item"]').should('have.length', 1);

    // Confirm: the row goes and both counts drop from 1 to 0.
    cy.get('#patient-section-documents-title').next().should('have.text', '1');
    sectionLink('documents').should('contain.text', '1');
    cy.get('[data-cy="attachment-delete"]').click();
    cy.get('[data-cy="confirm-delete-attachment"]').click();
    cy.get('[data-cy="confirm-delete-attachment"]').should('not.exist');
    cy.get('[data-cy="attachment-item"]').should('not.exist');
    cy.get('#patient-section-documents-title').next().should('have.text', '0');
    sectionLink('documents').should('contain.text', '0');
    cy.get('#patient-section-documents-title').should('have.focus');

    // The server agrees: the file stays gone after a reload.
    cy.reload();
    cy.get('[data-cy="patient-profile"]').should('contain.text', PATIENT_NAME);
    // Wait for the loaded state first, or the checks below would pass while the list loads.
    cy.get('#patient-section-documents-title').next().should('have.text', '0');
    cy.get('#patient-section-documents').should('not.contain.text', FILE_NAME);
    cy.get('[data-cy="attachment-item"]').should('not.exist');
  });
});

describe('Patient page at phone width (390px, 017)', () => {
  const VIEWPORT_WIDTH = 390;
  const VIEWPORT_HEIGHT = 844;

  let accessToken: string;
  let patientId: string;

  beforeEach(() => {
    cy.viewport(VIEWPORT_WIDTH, VIEWPORT_HEIGHT);
    signupFreshClinic('patient-phone').then((session) => {
      accessToken = session.accessToken;
      createPatient(accessToken, PATIENT_NAME, PATIENT_PHONE).then((id) => {
        patientId = id;
        createAttachment(accessToken, id, {
          fileName: FILE_NAME,
          mimeType: 'application/pdf',
          sizeBytes: 4096,
        });
      });
    });
  });

  function visitPatient(): void {
    cy.visit(`/en/patients/${patientId}`);
    cy.get('[data-cy="patient-profile"]').should('contain.text', PATIENT_NAME);
  }

  it('the side menu is a single row of tabs', () => {
    visitPatient();

    cy.get('[data-cy="patient-section-link"]').should('have.length', SECTION_IDS.length);
    cy.get('[data-cy="patient-section-link"]').should(($links) => {
      const tops = $links.toArray().map((link) => Math.round(link.getBoundingClientRect().top));
      expect(new Set(tops).size, 'every tab sits on one row').to.equal(1);
    });
    sectionLink('summary').should('have.attr', 'aria-current', 'location');
  });

  it('the header "more" menu holds Edit and Delete, and Edit opens the details form', () => {
    visitPatient();

    cy.get('[data-cy="patient-quick-note"]').should('be.visible');
    cy.get('[data-cy="patient-quick-appointment"]').should('be.visible');
    cy.get('[data-cy="edit-patient"]').should('not.exist');
    cy.get('[data-cy="delete-patient"]').should('not.exist');

    cy.get('[data-cy="patient-more"]').click();
    cy.get('[data-cy="edit-patient"]').should('be.visible');
    cy.get('[data-cy="delete-patient"]').should('be.visible');

    cy.get('[data-cy="edit-patient"]').click();
    cy.get('#profile-mainComplaint').should('be.visible');
    cy.get('[data-cy="save-patient-edit"]').should('be.visible');
  });

  it('each document has one "more" menu holding View, Download and Delete', () => {
    visitPatient();

    cy.get('[data-cy="attachment-item"]', { timeout: 10_000 }).should('have.length', 1);
    cy.get('[data-cy="attachment-view"]').should('not.exist');
    cy.get('[data-cy="attachment-download"]').should('not.exist');
    cy.get('[data-cy="attachment-delete"]').should('not.exist');
    cy.get('[data-cy="attachment-more"]').should('have.length', 1).click();

    cy.get('[data-cy="attachment-view"]').should('be.visible');
    cy.get('[data-cy="attachment-download"]').should('be.visible');
    cy.get('[data-cy="attachment-delete"]').should('be.visible').click();
    cy.get('[data-cy="confirm-delete-attachment"]').should('be.visible');
  });
});
