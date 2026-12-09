/// <reference types="cypress" />

import { dragCalendarEventBy } from '../support/calendarDrag';
import {
  addLocalDays,
  createAppointment,
  createPatient,
  firstTreatmentType,
  listAppointmentIds,
  moveAppointment,
  signupFreshClinic,
  todayAt,
  toDateInputValue,
  toTimeInputValue,
} from '../support/seedHelpers';

/**
 * Overlap refusals (US2): a refused single save and a refused weekly series keep the dialog
 * open with their entries and say why; a refused drag snaps the block back and shows a toast.
 *
 * Overlaps are real: the API refuses them with 409. Only the drag test stubs the response,
 * because FullCalendar's drop cannot be steered onto a particular clash reliably; the same
 * move is also asserted through the API call the drop makes (research R16).
 *
 * `signupFreshClinic` resets the database, so each test starts clean and leaves nothing behind.
 */
describe('Appointment overlap refusals', () => {
  const OVERLAP_TEXT = 'There is an overlapping appointment at this time.';

  let accessToken: string;
  let patientId: string;
  let treatmentTypeId: string;

  beforeEach(() => {
    cy.viewport(1280, 800);
    signupFreshClinic('overlap').then((session) => {
      accessToken = session.accessToken;
      createPatient(accessToken, 'Overlap Patient', '054-100-2040').then((id) => {
        patientId = id;
      });
      firstTreatmentType(accessToken).then((treatmentType) => {
        treatmentTypeId = treatmentType.id;
      });
    });
  });

  function openCreateDialog(): void {
    cy.visit('/en/calendar');
    cy.get('[data-cy="calendar-container"]').should('be.visible');
    cy.get('[data-cy="open-create-appointment"]').click();
    cy.get('[data-cy="appointment-modal"]').should('be.visible');
  }

  function fillAppointment(start: Date, durationMin: number): void {
    cy.get('[data-cy="patient-picker-input"]').type('Overlap');
    cy.get('[data-cy="patient-picker-option"]').first().click();
    // Choosing the treatment sets its default duration, so the duration comes after it.
    cy.get('[data-cy="treatment-type-select"]').select(treatmentTypeId);
    cy.get('[data-cy="appointment-starts-at"]').clear().type(toDateInputValue(start));
    cy.get('[data-cy="appointment-start-time"]').clear().type(toTimeInputValue(start));
    cy.get('[data-cy="appointment-duration"]').clear().type(String(durationMin));
  }

  it('refuses a single overlapping save inside the dialog and keeps the entries', () => {
    createAppointment(accessToken, {
      patientId,
      treatmentTypeId,
      startsAt: todayAt(10),
      durationMin: 60,
    });
    openCreateDialog();

    fillAppointment(todayAt(10, 30), 30);
    cy.get('[data-cy="appointment-notes"]').type('Keep these notes');
    cy.get('[data-cy="appointment-modal-submit"]').click();

    cy.get('[data-cy="appointment-save-error"]')
      .should('be.visible')
      .and('contain.text', OVERLAP_TEXT);
    // The dialog stays open with everything the user entered
    cy.get('[data-cy="appointment-modal"]').should('be.visible');
    cy.get('[data-cy="patient-picker-input"]').should('have.value', 'Overlap Patient');
    cy.get('[data-cy="appointment-starts-at"]').should('have.value', toDateInputValue(todayAt(10)));
    cy.get('[data-cy="appointment-start-time"]').should('have.value', '10:30');
    cy.get('[data-cy="appointment-duration"]').should('have.value', '30');
    cy.get('[data-cy="appointment-notes"]').should('have.value', 'Keep these notes');
    cy.get('[data-cy="appointment-modal-submit"]').should('not.be.disabled');

    // Changing a field clears the message; a free time then saves
    cy.get('[data-cy="appointment-start-time"]').clear().type('11:00');
    cy.get('[data-cy="appointment-save-error"]').should('not.exist');
    cy.get('[data-cy="appointment-modal-submit"]').click();

    cy.get('[data-cy="appointment-modal"]').should('not.exist');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 2);
  });

  it('refuses a weekly series that clashes weeks ahead and names the clash date', () => {
    const start = todayAt(10);
    const clashStart = addLocalDays(start, 14);
    // Starts an hour early and runs three hours, so a one-hour daylight-saving shift in the
    // series still lands inside it.
    createAppointment(accessToken, {
      patientId,
      treatmentTypeId,
      startsAt: addLocalDays(todayAt(9), 14),
      durationMin: 180,
    });
    openCreateDialog();

    fillAppointment(start, 60);
    cy.get('[data-cy="appointment-recurring"]').check();
    cy.get('[data-cy="appointment-modal-submit"]').click();

    const clashDate = new Intl.DateTimeFormat('en', { dateStyle: 'full' }).format(clashStart);
    cy.get('[data-cy="appointment-save-error"]')
      .should('be.visible')
      .invoke('text')
      .should('include', `There is an overlapping appointment on ${clashDate} at `)
      .and('match', /at \d{2}:\d{2}\.$/);

    cy.get('[data-cy="appointment-modal"]').should('be.visible');
    cy.get('[data-cy="appointment-recurring"]').should('be.checked');
    cy.get('[data-cy="patient-picker-input"]').should('have.value', 'Overlap Patient');

    // The refused series created nothing: only the seeded appointment exists
    listAppointmentIds(accessToken, addLocalDays(start, -1), addLocalDays(start, 120)).should(
      'have.length',
      1,
    );
  });

  it('snaps a refused drag back and shows an error toast', () => {
    createAppointment(accessToken, {
      patientId,
      treatmentTypeId,
      startsAt: todayAt(10),
      durationMin: 60,
    });
    cy.intercept('PATCH', '**/appointments/*', {
      statusCode: 409,
      body: {
        statusCode: 409,
        error: 'Conflict',
        message: 'This time slot overlaps an existing appointment',
      },
    }).as('refusedMove');

    cy.visit('/en/calendar');
    cy.get('[data-cy="calendar-event-block"]').should('have.length', 1);

    // The block's place inside today's column (unaffected by how far the grid has scrolled)
    const offsetInColumn = (): Cypress.Chainable<number> =>
      cy.get('.fc-timegrid-col.fc-day-today').then(($column) =>
        cy.get('[data-cy="calendar-event-block"]').then(($block) => {
          const column = $column.get(0);
          const block = $block.get(0);
          if (!column || !block) throw new Error('column or block not found');
          return block.getBoundingClientRect().top - column.getBoundingClientRect().top;
        }),
      );

    offsetInColumn().then((before) => {
      cy.get('.fc-timegrid-slot-lane')
        .first()
        .then(($slot) => {
          const slotHeight = $slot.outerHeight() ?? 40;
          dragCalendarEventBy('[data-cy="calendar-event-block"]', 0, slotHeight);
        });

      cy.wait('@refusedMove');
      // The toast is raised right after the revert
      cy.get('[data-testid="toast"]')
        .should('be.visible')
        .and('have.attr', 'data-kind', 'error')
        .and('contain.text', OVERLAP_TEXT);
      // Retries until the revert and the re-render that follows it have landed
      cy.get('.fc-timegrid-col.fc-day-today').should(($column) => {
        const block = Cypress.$('[data-cy="calendar-event-block"]').get(0);
        const column = $column.get(0);
        if (!column || !block) throw new Error('column or block not found');
        const after = block.getBoundingClientRect().top - column.getBoundingClientRect().top;
        expect(after, 'block snapped back to where it started').to.be.closeTo(before, 2);
      });
    });
  });

  it('the server refuses the move a drop makes onto another appointment', () => {
    createAppointment(accessToken, {
      patientId,
      treatmentTypeId,
      startsAt: todayAt(10),
      durationMin: 60,
    });
    createAppointment(accessToken, {
      patientId,
      treatmentTypeId,
      startsAt: todayAt(13),
      durationMin: 60,
    }).then((movingId) => {
      moveAppointment(accessToken, movingId, todayAt(10, 30)).then((result) => {
        expect(result.status).to.eq(409);
        expect(result.message).to.contain('overlaps an existing appointment');
      });
      // A free slot is accepted
      moveAppointment(accessToken, movingId, todayAt(15)).its('status').should('eq', 200);
    });
  });
});
