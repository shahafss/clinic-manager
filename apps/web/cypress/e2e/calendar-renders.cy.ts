/// <reference types="cypress" />

import {
  createAppointment,
  createPatient,
  firstTreatmentType,
  signupFreshClinic,
  todayAt,
} from '../support/seedHelpers';

/**
 * Seeds one appointment for today. The original M4 spec relied on hard-coded
 * mock events in CalendarView; M5 replaced those with real API data.
 */
describe('M4 Calendar Foundation — color-coded blocks render at correct local times', () => {
  let treatmentTypeName: string;

  beforeEach(() => {
    signupFreshClinic('cal-practitioner', 'he-IL').then(({ accessToken }) => {
      createPatient(accessToken, 'Calendar Patient', '054-100-2002').then((patientId) => {
        firstTreatmentType(accessToken).then((treatmentType) => {
          treatmentTypeName = treatmentType.name;
          createAppointment(accessToken, {
            patientId,
            treatmentTypeId: treatmentType.id,
            startsAt: todayAt(10),
          });
        });
      });
    });
  });

  it('renders the weekly calendar view with color-coded event blocks', () => {
    cy.visit('/calendar');

    // The FullCalendar container must be present
    cy.get('[data-cy="calendar-container"]').should('exist');

    // The week view toggle button exists (toolbar redesign — no view-label span)
    cy.get('[data-cy="calendar-view-week"]').should('exist');

    cy.get('[data-cy="calendar-event-block"]').should('have.length', 1);
  });

  it('renders event blocks tinted from the treatment type colour', () => {
    cy.visit('/calendar');

    // The block's one inline style carries the tint custom properties.
    cy.get('[data-cy="calendar-event-block"]')
      .first()
      .should('have.attr', 'style')
      .and('include', '--tint-bg');
  });

  it('switches from weekly to daily view and keeps blocks visible', () => {
    cy.visit('/calendar');

    cy.get('[data-cy="calendar-view-day"]').click();

    cy.get('[data-cy="calendar-container"]').should('be.visible');
    cy.get('[data-cy="calendar-view-day"]').should('have.attr', 'aria-pressed', 'true');
    // Today's appointment is still on screen in Day view
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 1);
  });

  it('event blocks display the treatment type name', () => {
    cy.visit('/calendar');

    cy.get('[data-cy="calendar-event-block"]')
      .first()
      .should('contain.text', 'Calendar Patient')
      .and('contain.text', treatmentTypeName);
  });

  it('navigates to the next week without breaking the calendar layout', () => {
    cy.visit('/calendar');

    cy.get('[data-cy="calendar-nav-next"]').click();
    // Only assert the grid is still intact — no events exist in the next week
    cy.get('[data-cy="calendar-container"]').should('be.visible');
    cy.get('[data-cy="calendar-view-week"]').should('exist');
  });

  it('has no horizontal overflow on the calendar grid (timeframes render within bounds)', () => {
    cy.visit('/calendar');

    cy.get('[data-cy="calendar-container"]').then(($el) => {
      const el = $el[0];
      if (!el) throw new Error('calendar container element not found');
      expect(el.scrollWidth).to.be.lte(el.clientWidth + 2); // 2px tolerance
    });
  });
});
