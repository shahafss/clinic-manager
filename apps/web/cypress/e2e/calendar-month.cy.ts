/// <reference types="cypress" />

import { dragCalendarEventTo } from '../support/calendarDrag';
import {
  addLocalDays,
  createAppointment,
  createPatient,
  firstTreatmentType,
  getAppointmentStartsAt,
  moveAppointment,
  signupFreshClinic,
  todayAt,
  toDateInputValue,
  toTimeInputValue,
} from '../support/seedHelpers';

/**
 * Month view (US3): computer chips with "+N more", the day number opening Day view, and a
 * drag that keeps the start time; and the phone's dots grid with a selected-day list.
 *
 * Every appointment is seeded relative to today, so it always lands in the month under test.
 * `signupFreshClinic` resets the database, so each test starts clean and leaves nothing behind.
 */

interface MoveBody {
  startsAt: string;
}

function isMoveBody(value: unknown): value is MoveBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    'startsAt' in value &&
    typeof value.startsAt === 'string'
  );
}

/** Books one 45-minute appointment per start hour today (back to back, so none overlap). */
function seedToday(hours: readonly number[], minute = 0): void {
  signupFreshClinic('month-view').then(({ accessToken }) => {
    createPatient(accessToken, 'Month Patient', '054-100-2020').then((patientId) => {
      firstTreatmentType(accessToken).then(({ id: treatmentTypeId }) => {
        hours.forEach((hour) => {
          createAppointment(accessToken, {
            patientId,
            treatmentTypeId,
            startsAt: todayAt(hour, minute),
            durationMin: 45,
          });
        });
      });
    });
  });
}

function openMonth(): void {
  cy.visit('/en/calendar');
  cy.get('[data-cy="calendar-container"]').should('be.visible');
  cy.get('[data-cy="calendar-view-month"]').click();
  cy.get('[data-cy="calendar-view-month"]').should('have.attr', 'aria-pressed', 'true');
}

describe('Calendar Month view — computer', () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
  });

  it('shows each appointment of today as a chip in its day cell', () => {
    seedToday([9, 11]);
    openMonth();

    cy.get('.fc-daygrid').should('be.visible');
    cy.get('.fc-day-today [data-cy="calendar-month-chip"]')
      .should('have.length', 2)
      .first()
      .should('contain.text', 'Month Patient');
    cy.get('.fc-day-today [data-cy="calendar-month-chip"]').each(($chip) => {
      expect($chip.attr('data-status')).to.eq('SCHEDULED');
    });
  });

  it('shows "+2 more" on a day with five appointments and opens that day in Day view', () => {
    seedToday([8, 9, 10, 11, 12]);
    openMonth();

    cy.get('.fc-day-today .fc-more-link').should('contain.text', '+2 more').click();
    cy.get('.fc-popover').should('not.exist');
    cy.get('[data-cy="calendar-view-day"]').should('have.attr', 'aria-pressed', 'true');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 5);
  });

  it('opens that day in Day view when "+2 more" is activated with Enter', () => {
    seedToday([8, 9, 10, 11, 12]);
    openMonth();

    cy.get('.fc-day-today .fc-more-link').should('contain.text', '+2 more').focus().type('{enter}');
    cy.get('.fc-popover').should('not.exist');
    cy.get('[data-cy="calendar-view-day"]').should('have.attr', 'aria-pressed', 'true');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 5);
  });

  it('opens that day in Day view when its number is clicked', () => {
    seedToday([10]);
    openMonth();

    cy.get('.fc-day-today .fc-daygrid-day-number').click();

    cy.get('[data-cy="calendar-view-day"]').should('have.attr', 'aria-pressed', 'true');
    cy.get('[data-cy="calendar-view-month"]').should('have.attr', 'aria-pressed', 'false');
    cy.get('[data-cy="calendar-day-glance"]').should('be.visible');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 1);
  });

  it('keeps the start time when a chip is dragged to another day', () => {
    seedToday([10], 30);
    openMonth();
    cy.get('.fc-day-today [data-cy="calendar-month-chip"]').should('have.length', 1);

    // Tomorrow, or yesterday when tomorrow is outside the month grid (last day of the grid).
    cy.get('body').then(($body) => {
      const tomorrow = addLocalDays(todayAt(10, 30), 1);
      const hasTomorrow =
        $body.find(`.fc-daygrid-day[data-date="${toDateInputValue(tomorrow)}"]`).length > 0;
      const target = hasTomorrow ? tomorrow : addLocalDays(todayAt(10, 30), -1);
      const targetCell = `.fc-daygrid-day[data-date="${toDateInputValue(target)}"]`;

      cy.intercept('PATCH', '**/appointments/*').as('moveAppointment');
      dragCalendarEventTo('.fc-day-today [data-cy="calendar-month-chip"]', targetCell);

      cy.wait('@moveAppointment')
        .its('request.body')
        .then((body: unknown) => {
          if (!isMoveBody(body)) throw new Error('the move request carried no startsAt');
          const moved = new Date(body.startsAt);
          expect(toDateInputValue(moved)).to.eq(toDateInputValue(target));
          expect(toTimeInputValue(moved)).to.eq('10:30');
        });

      cy.get(`${targetCell} [data-cy="calendar-month-chip"]`).should('have.length', 1);
    });
  });

  it('the server accepts a one-day move that keeps the start time (the drag, through the API)', () => {
    signupFreshClinic('month-move').then(({ accessToken }) => {
      createPatient(accessToken, 'Month Patient', '054-100-2020').then((patientId) => {
        firstTreatmentType(accessToken).then(({ id: treatmentTypeId }) => {
          createAppointment(accessToken, {
            patientId,
            treatmentTypeId,
            startsAt: todayAt(10, 30),
            durationMin: 45,
          }).then((appointmentId) => {
            const tomorrow = addLocalDays(todayAt(10, 30), 1);
            moveAppointment(accessToken, appointmentId, tomorrow)
              .then((result) => {
                expect(result.status).to.eq(200);
              })
              .then(() => getAppointmentStartsAt(accessToken, appointmentId))
              .then((stored) => {
                expect(stored.getTime(), 'stored start').to.eq(tomorrow.getTime());
                expect(toTimeInputValue(stored), 'stored time of day').to.eq('10:30');
              });
          });
        });
      });
    });
  });
});

describe('Calendar Month view — phone (390px)', () => {
  beforeEach(() => {
    cy.viewport(390, 844);
    seedToday([9, 11]);
    openMonth();
  });

  it('shows the dots grid with a dot per appointment and today selected', () => {
    cy.get('[data-cy="calendar-month-dots"]').should('be.visible');
    cy.get('[data-cy="calendar-month-day"]').should('have.length.gte', 28);

    const today = toDateInputValue(todayAt(10));
    cy.get(`[data-cy="calendar-month-day"][data-date="${today}"]`)
      .should('have.attr', 'aria-pressed', 'true')
      .find('i')
      .should('have.length', 2);
  });

  it('lists the selected day, and an empty day says so', () => {
    const today = toDateInputValue(todayAt(10));
    cy.get('[data-cy="calendar-month-day-event"]').should('have.length', 2);

    // Tomorrow, or yesterday when tomorrow is outside the grid.
    cy.get('body').then(($body) => {
      const tomorrow = toDateInputValue(addLocalDays(todayAt(10), 1));
      const hasTomorrow =
        $body.find(`[data-cy="calendar-month-day"][data-date="${tomorrow}"]`).length > 0;
      const other = hasTomorrow ? tomorrow : toDateInputValue(addLocalDays(todayAt(10), -1));

      cy.get(`[data-cy="calendar-month-day"][data-date="${other}"]`).click();
      cy.get(`[data-cy="calendar-month-day"][data-date="${other}"]`).should(
        'have.attr',
        'aria-pressed',
        'true',
      );
      cy.get(`[data-cy="calendar-month-day"][data-date="${today}"]`).should(
        'have.attr',
        'aria-pressed',
        'false',
      );
      cy.get('[data-cy="calendar-month-day-list"]').should('contain.text', 'No appointments');
      cy.get('[data-cy="calendar-month-day-event"]').should('not.exist');

      cy.get(`[data-cy="calendar-month-day"][data-date="${today}"]`).click();
      cy.get('[data-cy="calendar-month-day-event"]').should('have.length', 2);
    });
  });

  it('opens the details sheet from a day-list row', () => {
    cy.get('[data-cy="calendar-month-day-event"]').first().click();
    cy.get('[data-cy="appointment-details-modal"]').should('be.visible');
    cy.get('[data-cy="appointment-details-modal"]').should('contain.text', 'Month Patient');
  });

  it('hides the FullCalendar month grid and keeps it inert behind the dots', () => {
    // FullCalendar stays mounted only to drive the data window; it is hidden and inert, so
    // nothing in it can be grabbed or focused.
    cy.get('[data-cy="calendar-container"] .fc').closest('[inert]').should('exist');
    cy.get('[data-cy="calendar-container"] .fc').closest('[aria-hidden="true"]').should('exist');
  });
});
