/// <reference types="cypress" />

import {
  createAppointment,
  createPatient,
  firstTreatmentType,
  signupFreshClinic,
  todayAt,
} from '../support/seedHelpers';

/**
 * CalendarAgendaView + the phone's one view switch (US4).
 *
 * A phone viewport (≤640px) shows one switch with four options: Day, 3 days,
 * List and Month. There is no second "week mode" step: the List and "3 days"
 * options are chosen directly. Tests verify:
 * - The switch offers the four phone options and marks the active one (aria-pressed)
 * - Choosing List shows the agenda container; choosing 3 days shows the FC grid
 * - Agenda renders per-day sections (calendar-agenda-day)
 * - Prev/Next navigate in both modes (datesSet fires, no blank state)
 * - An agenda row opens the details dialog (a sheet on a phone)
 */
describe('CalendarAgendaView — phone view switch (US4)', () => {
  beforeEach(() => {
    signupFreshClinic('agenda-test').then(({ accessToken }) => {
      createPatient(accessToken, 'Agenda Patient', '054-100-2010').then((patientId) => {
        firstTreatmentType(accessToken).then(({ id: treatmentTypeId }) => {
          createAppointment(accessToken, { patientId, treatmentTypeId, startsAt: todayAt(10) });
        });
      });
    });

    // Phone viewport (≤640px)
    cy.viewport(390, 844);
    cy.visit('/en/calendar');
    cy.get('[data-cy="calendar-container"]').should('be.visible');
  });

  it('the view switch shows its four phone options, with Day active by default', () => {
    cy.get('[data-cy="calendar-view-day"]').should('be.visible');
    cy.get('[data-cy="calendar-weekmode-columns"]').should('be.visible');
    cy.get('[data-cy="calendar-weekmode-agenda"]').should('be.visible');
    cy.get('[data-cy="calendar-view-month"]').should('be.visible');
    // No Week option on a phone: the List and "3 days" options replace it
    cy.get('[data-cy="calendar-view-week"]').should('not.exist');

    cy.get('[data-cy="calendar-view-day"]').should('have.attr', 'aria-pressed', 'true');
    cy.get('[data-cy="calendar-weekmode-agenda"]').should('have.attr', 'aria-pressed', 'false');
  });

  it('the switch stays visible when Day view is selected', () => {
    cy.get('[data-cy="calendar-view-day"]').click();
    cy.get('[data-cy="calendar-weekmode-agenda"]').should('be.visible');
    cy.get('[data-cy="calendar-agenda"]').should('not.exist');
  });

  it('choosing List in one step shows the agenda container and marks it pressed', () => {
    cy.get('[data-cy="calendar-weekmode-agenda"]').click();
    cy.get('[data-cy="calendar-weekmode-agenda"]').should('have.attr', 'aria-pressed', 'true');
    cy.get('[data-cy="calendar-view-day"]').should('have.attr', 'aria-pressed', 'false');
    cy.get('[data-cy="calendar-agenda"]').should('be.visible');
  });

  it('choosing 3 days hides the agenda and shows the FC grid', () => {
    cy.get('[data-cy="calendar-weekmode-agenda"]').click();
    cy.get('[data-cy="calendar-agenda"]').should('be.visible');

    cy.get('[data-cy="calendar-weekmode-columns"]').click();
    cy.get('[data-cy="calendar-weekmode-columns"]').should('have.attr', 'aria-pressed', 'true');

    // The List unmounts rather than hiding.
    cy.get('[data-cy="calendar-agenda"]').should('not.exist');
    cy.get('.fc-timegrid').should('be.visible');
    cy.get('.fc-col-header-cell').should('have.length', 3);
  });

  it('choosing List again shows the agenda container again', () => {
    cy.get('[data-cy="calendar-weekmode-columns"]').click();
    cy.get('[data-cy="calendar-weekmode-agenda"]').click();

    cy.get('[data-cy="calendar-agenda"]').should('be.visible');
  });

  it('agenda renders at least 7 day sections for a week range', () => {
    cy.get('[data-cy="calendar-weekmode-agenda"]').click();
    cy.get('[data-cy="calendar-agenda-day"]').should('have.length.gte', 7);
  });

  it('prev/next navigation works in agenda mode (FC range updates)', () => {
    cy.get('[data-cy="calendar-weekmode-agenda"]').click();

    cy.get('[data-cy="calendar-nav-next"]').click();
    cy.get('[data-cy="calendar-agenda"]').should('be.visible');
    cy.get('[data-cy="calendar-agenda-day"]').should('have.length.gte', 7);

    cy.get('[data-cy="calendar-nav-prev"]').click();
    cy.get('[data-cy="calendar-agenda"]').should('be.visible');
    cy.get('[data-cy="calendar-agenda-day"]').should('have.length.gte', 7);
  });

  it('prev/next navigation works in 3 days mode', () => {
    cy.get('[data-cy="calendar-weekmode-columns"]').click();

    cy.get('[data-cy="calendar-nav-next"]').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');
    cy.get('.fc-timegrid').should('be.visible');

    cy.get('[data-cy="calendar-nav-prev"]').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');
    cy.get('.fc-timegrid').should('be.visible');
  });

  it('agenda rows open the details dialog when clicked', () => {
    cy.get('[data-cy="calendar-weekmode-agenda"]').click();

    cy.get('[data-cy="calendar-agenda-event"]').should('have.length', 1).first().click();
    cy.get('[data-cy="appointment-details-modal"]').should('be.visible');
    cy.get('[data-cy="appointment-details-modal"]').should('contain.text', 'Agenda Patient');
  });
});
