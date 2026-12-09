/// <reference types="cypress" />

import {
  createAppointment,
  createPatient,
  firstTreatmentType,
  setAppointmentStatus,
  signupFreshClinic,
  todayAt,
} from '../support/seedHelpers';

/**
 * CalendarEventBlock — Redesign spec (US2)
 *
 * Verifies:
 * - Patient name and treatment text are present in event blocks
 * - The status dot is rendered (time + dot row, prototype grammar)
 * - Treatment colour reaches the block through its `--tint-bg` inline style
 * - Cancelled events carry `data-status="CANCELLED"`
 * - data-cy hooks are preserved
 *
 * Seeds one scheduled and one cancelled appointment for today so both appear
 * in the default (current) week.
 */
describe('CalendarEventBlock — Plum & Crimson (US2)', () => {
  beforeEach(() => {
    signupFreshClinic('eventblock').then(({ accessToken }) => {
      createPatient(accessToken, 'Block Patient', '054-100-2001').then((patientId) => {
        firstTreatmentType(accessToken).then(({ id: treatmentTypeId }) => {
          createAppointment(accessToken, {
            patientId,
            treatmentTypeId,
            startsAt: todayAt(10),
          });
          createAppointment(accessToken, {
            patientId,
            treatmentTypeId,
            startsAt: todayAt(13),
          }).then((cancelledId) => {
            setAppointmentStatus(accessToken, cancelledId, 'CANCELLED');
          });
        });
      });
    });
  });

  it('event blocks render with the tint custom properties in their inline style', () => {
    cy.visit('/en/calendar');

    cy.get('[data-cy="calendar-event-block"]')
      .not('[data-status="CANCELLED"]')
      .first()
      .should('have.attr', 'style')
      .and('include', '--tint-bg');
  });

  it('event blocks contain patient name text', () => {
    cy.visit('/en/calendar');

    cy.get('[data-cy="calendar-event-block"]').first().should('contain.text', 'Block Patient');
  });

  it('status dot is present on tall-enough event blocks', () => {
    cy.visit('/en/calendar');

    // The redesigned block conveys status via a colored dot in the time row
    // (the old textual status pill was removed to match the prototype).
    cy.get('[data-cy="calendar-event-status-dot"]')
      .should('exist')
      .and('have.attr', 'aria-label', 'Status: Scheduled');
  });

  it('cancelled events carry data-status CANCELLED', () => {
    cy.visit('/en/calendar');

    cy.get('[data-cy="calendar-event-block"]').should('have.length', 2);
    cy.get('[data-cy="calendar-event-block"][data-status="CANCELLED"]').should('have.length', 1);
    cy.get('[data-cy="calendar-event-block"][data-status="SCHEDULED"]').should('have.length', 1);
  });

  it('navigating does not break event block rendering', () => {
    cy.visit('/en/calendar');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 2);

    cy.get('[data-cy="calendar-nav-next"]').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');

    cy.get('[data-cy="calendar-nav-prev"]').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 2);
  });
});
