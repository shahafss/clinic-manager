/// <reference types="cypress" />

import {
  createAppointment,
  createPatient,
  firstTreatmentType,
  signupFreshClinic,
  todayAt,
} from '../support/seedHelpers';

/**
 * CalendarDayGlance — desktop Day-view summary rail.
 *
 * Verifies:
 * - The rail is hidden in Week view, shown in Day view (desktop)
 * - It renders the "Day at a glance" kicker + a visit count
 * - It is NOT shown on a mobile viewport (rail is desktop-only)
 * - Clicking a rail card opens the appointment details modal
 */
describe('CalendarDayGlance — desktop Day-view rail', () => {
  beforeEach(() => {
    // One appointment today, so the rail has a card to open.
    signupFreshClinic('dayglance').then(({ accessToken }) => {
      createPatient(accessToken, 'Glance Patient', '054-100-2011').then((patientId) => {
        firstTreatmentType(accessToken).then(({ id: treatmentTypeId }) => {
          createAppointment(accessToken, { patientId, treatmentTypeId, startsAt: todayAt(10) });
        });
      });
    });
  });

  it('is hidden in Week view and shown in Day view (desktop)', () => {
    cy.viewport(1280, 800);
    cy.visit('/en/calendar');

    cy.get('[data-cy="calendar-view-week"]').click();
    cy.get('[data-cy="calendar-day-glance"]').should('not.exist');

    cy.get('[data-cy="calendar-view-day"]').click();
    cy.get('[data-cy="calendar-day-glance"]').should('be.visible');
  });

  it('renders the kicker and a visits count', () => {
    cy.viewport(1280, 800);
    cy.visit('/en/calendar');
    cy.get('[data-cy="calendar-view-day"]').click();

    cy.get('[data-cy="calendar-day-glance"]').should('contain.text', 'Day at a glance');
    // One appointment is seeded, so the singular form reads "One visit" (owner decision O4).
    cy.get('[data-cy="calendar-day-glance-count"]').should('have.text', 'One visit');
  });

  it('is NOT rendered on a mobile viewport', () => {
    cy.viewport(390, 844);
    cy.visit('/en/calendar');
    // Mobile default is Day view, but the rail is desktop-only.
    cy.get('[data-cy="calendar-day-glance"]').should('not.exist');
  });

  it('clicking a rail card opens the details modal', () => {
    cy.viewport(1280, 800);
    cy.visit('/en/calendar');
    cy.get('[data-cy="calendar-view-day"]').click();

    // A rail card opens the read-only details dialog, not the edit dialog.
    cy.get('[data-cy="calendar-day-glance-event"]').should('have.length', 1).first().click();
    cy.get('[data-cy="appointment-details-modal"]').should('be.visible');
    cy.get('[data-cy="appointment-details-modal"]').should('contain.text', 'Glance Patient');
    cy.get('[data-cy="appointment-modal"]').should('not.exist');
  });
});
