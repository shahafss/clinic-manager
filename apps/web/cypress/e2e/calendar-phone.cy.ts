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
 * The calendar on a phone (390px, US5): the one view switch, the floating new-appointment
 * button, the full-screen appointment dialog with its top-bar Save, and the details sheet
 * with status chips.
 *
 * `signupFreshClinic` resets the database, so each test starts clean and leaves nothing behind.
 */
describe('Calendar — phone (390px)', () => {
  const VIEWPORT_WIDTH = 390;
  const VIEWPORT_HEIGHT = 844;

  let accessToken: string;
  let patientId: string;
  let treatmentTypeId: string;

  beforeEach(() => {
    cy.viewport(VIEWPORT_WIDTH, VIEWPORT_HEIGHT);
    signupFreshClinic('calendar-phone').then((session) => {
      accessToken = session.accessToken;
      createPatient(accessToken, 'Phone Patient', '054-100-2030').then((id) => {
        patientId = id;
      });
      firstTreatmentType(accessToken).then((treatmentType) => {
        treatmentTypeId = treatmentType.id;
      });
    });
  });

  function openCalendar(): void {
    cy.visit('/en/calendar');
    cy.get('[data-cy="calendar-container"]').should('be.visible');
    cy.get('[data-cy="calendar-toolbar-title"]').find('h1').should('not.be.empty');
  }

  it('the view switch has four options and each one marks itself pressed', () => {
    openCalendar();

    const options: readonly { hook: string; label: string }[] = [
      { hook: 'calendar-view-day', label: 'Day' },
      { hook: 'calendar-weekmode-columns', label: '3 days' },
      { hook: 'calendar-weekmode-agenda', label: 'Agenda' },
      { hook: 'calendar-view-month', label: 'Month' },
    ];

    options.forEach(({ hook, label }) => {
      cy.get(`[data-cy="${hook}"]`).should('be.visible').and('contain.text', label);
    });
    // No Week option on a phone: "3 days" and Agenda take its place.
    cy.get('[data-cy="calendar-view-week"]').should('not.exist');
    cy.get('[data-cy="calendar-view-day"]').should('have.attr', 'aria-pressed', 'true');

    options.forEach(({ hook }) => {
      cy.get(`[data-cy="${hook}"]`).click();
      cy.get(`[data-cy="${hook}"]`).should('have.attr', 'aria-pressed', 'true');
      options
        .filter((other) => other.hook !== hook)
        .forEach((other) => {
          cy.get(`[data-cy="${other.hook}"]`).should('have.attr', 'aria-pressed', 'false');
        });
    });
  });

  it('the floating button is the only new-appointment control and opens a full-screen dialog', () => {
    openCalendar();

    cy.get('[data-cy="open-create-appointment"]')
      .should('have.length', 1)
      .and('be.visible')
      .click();

    cy.get('[data-cy="appointment-modal"]')
      .should('be.visible')
      .then(($dialog) => {
        const rect = $dialog.get(0)?.getBoundingClientRect();
        if (!rect) throw new Error('appointment dialog not found');
        expect(rect.left, 'left edge').to.be.closeTo(0, 1);
        expect(rect.top, 'top edge').to.be.closeTo(0, 1);
        expect(rect.width, 'width').to.be.closeTo(VIEWPORT_WIDTH, 1);
        expect(rect.height, 'height').to.be.closeTo(VIEWPORT_HEIGHT, 1);
      });
    // The footer Cancel is gone on a phone: the top bar has Close and Save.
    cy.get('[data-cy="appointment-modal-cancel"]').should('not.exist');
    cy.get('[data-cy="appointment-modal-close"]').should('be.visible');
    cy.get('[data-cy="appointment-modal-close"]').click();
    cy.get('[data-cy="appointment-modal"]').should('not.exist');
  });

  it('saves a new appointment with the Save in the top bar', () => {
    const start = todayAt(10);
    openCalendar();

    cy.get('[data-cy="open-create-appointment"]').click();
    cy.get('[data-cy="appointment-modal"]').should('be.visible');

    cy.get('[data-cy="patient-picker-input"]').type('Phone');
    cy.get('[data-cy="patient-picker-option"]').first().click();
    cy.get('[data-cy="treatment-type-select"]').select(treatmentTypeId);
    cy.get('[data-cy="appointment-starts-at"]').clear().type(toDateInputValue(start));
    cy.get('[data-cy="appointment-start-time"]').clear().type(toTimeInputValue(start));

    // The Save is in the header, above the form, and submits the form by its id.
    cy.get('header [data-cy="appointment-modal-submit"]').should('be.visible').click();

    cy.get('[data-cy="appointment-modal"]').should('not.exist');
    // The phone opens on Day, which is today.
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 1);
  });

  it('opens the details as a bottom sheet and changes the status through the chips', () => {
    createAppointment(accessToken, { patientId, treatmentTypeId, startsAt: todayAt(10) });
    openCalendar();

    cy.get('[data-cy="calendar-event-block"]')
      .should('have.length', 1)
      .and('have.attr', 'data-status', 'SCHEDULED');
    cy.get('[data-cy="calendar-event-block"]').first().click();

    cy.get('[data-cy="appointment-details-modal"]')
      .should('be.visible')
      // Retrying: the sheet slides in over 200ms, so its edges settle after it becomes visible
      .should(($sheet) => {
        const rect = $sheet.get(0)?.getBoundingClientRect();
        if (!rect) throw new Error('details sheet not found');
        expect(rect.width, 'width').to.be.closeTo(VIEWPORT_WIDTH, 1);
        expect(rect.bottom, 'bottom edge').to.be.closeTo(VIEWPORT_HEIGHT, 1);
        expect(rect.top, 'top edge').to.be.greaterThan(0);
      });
    cy.get('[data-cy="appointment-details-modal"]').should('contain.text', 'Phone Patient');

    // Chips: the current status is pressed and disabled; choosing another one applies it.
    cy.get('[data-cy="appointment-status-control"]').should('be.visible');
    cy.get('[data-cy="status-btn-SCHEDULED"]')
      .should('have.attr', 'aria-pressed', 'true')
      .and('be.disabled');
    cy.get('[data-cy="status-btn-CONFIRMED"]').click();
    cy.get('[data-cy="status-btn-CONFIRMED"]')
      .should('have.attr', 'aria-pressed', 'true')
      .and('be.disabled');
    cy.get('[data-cy="status-btn-SCHEDULED"]').should('have.attr', 'aria-pressed', 'false');

    cy.get('[data-cy="appointment-details-close"]').click();
    cy.get('[data-cy="appointment-details-modal"]').should('not.exist');
    cy.get('[data-cy="calendar-event-block"]').should('have.attr', 'data-status', 'CONFIRMED');
  });
});
