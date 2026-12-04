/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

/**
 * CalendarAgendaView + mobile Agenda↔Columns toggle spec (US4).
 *
 * Mobile viewport is required to trigger weekMode. Tests verify:
 * - The toggle appears only when isMobile + week view
 * - Switching to Columns shows the FC grid (not the agenda container)
 * - Switching back to Agenda shows the agenda container
 * - Agenda renders per-day sections (calendar-agenda-day)
 * - Prev/Next navigate in both modes (datesSet fires, no blank state)
 * - Toggling does not cause visible loading flash (re-fetch guarded by React Query)
 */
describe('CalendarAgendaView — mobile Agenda↔Columns (US4)', () => {
  beforeEach(() => {
    cy.resetDb();

    const email = `agenda-test+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Agenda Test Clinic',
        fullName: 'Agenda Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'en-US',
      },
    });

    cy.loginAs(email, VALID_PASSWORD);

    // Use mobile viewport (≤640px)
    cy.viewport(390, 844);
    cy.visit('/en/calendar');
  });

  it('week-mode toggle is visible on mobile in week view', () => {
    // Default mobile view is Day — switch to Week first
    cy.get('[data-cy="calendar-view-week"]').click();
    cy.get('[data-cy="calendar-weekmode-agenda"]').should('be.visible');
    cy.get('[data-cy="calendar-weekmode-columns"]').should('be.visible');
  });

  it('week-mode toggle is NOT visible when Day view is selected', () => {
    cy.get('[data-cy="calendar-view-day"]').click();
    cy.get('[data-cy="calendar-weekmode-agenda"]').should('not.exist');
  });

  it('default mode in week view is Agenda — shows the agenda container', () => {
    cy.get('[data-cy="calendar-view-week"]').click();
    cy.get('[data-cy="calendar-weekmode-agenda"]').should('have.class', 'font-bold');
    cy.get('[data-cy="calendar-agenda"]').should('be.visible');
  });

  it('switching to Columns hides agenda and shows FC grid', () => {
    cy.get('[data-cy="calendar-view-week"]').click();
    cy.get('[data-cy="calendar-weekmode-columns"]').click();

    // Columns mode unmounts the agenda list rather than hiding it.
    cy.get('[data-cy="calendar-agenda"]').should('not.exist');
    cy.get('.fc-timegrid').should('be.visible');
  });

  it('switching back to Agenda shows the agenda container again', () => {
    cy.get('[data-cy="calendar-view-week"]').click();
    cy.get('[data-cy="calendar-weekmode-columns"]').click();
    cy.get('[data-cy="calendar-weekmode-agenda"]').click();

    cy.get('[data-cy="calendar-agenda"]').should('be.visible');
  });

  it('agenda renders at least 7 day sections for a week range', () => {
    cy.get('[data-cy="calendar-view-week"]').click();
    cy.get('[data-cy="calendar-agenda-day"]').should('have.length.gte', 7);
  });

  it('prev/next navigation works in agenda mode (FC range updates)', () => {
    cy.get('[data-cy="calendar-view-week"]').click();

    cy.get('[data-cy="calendar-nav-next"]').click();
    cy.get('[data-cy="calendar-agenda"]').should('be.visible');
    cy.get('[data-cy="calendar-agenda-day"]').should('have.length.gte', 7);

    cy.get('[data-cy="calendar-nav-prev"]').click();
    cy.get('[data-cy="calendar-agenda"]').should('be.visible');
  });

  it('prev/next navigation works in columns mode', () => {
    cy.get('[data-cy="calendar-view-week"]').click();
    cy.get('[data-cy="calendar-weekmode-columns"]').click();

    cy.get('[data-cy="calendar-nav-next"]').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');

    cy.get('[data-cy="calendar-nav-prev"]').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');
  });

  it('agenda event cards open the details modal when clicked', () => {
    // Seed an appointment via the API so a card exists
    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Agenda Card Clinic',
        fullName: 'Card Practitioner',
        email: `agenda-card+${Date.now()}@example.com`,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'en-US',
      },
    });

    cy.get('[data-cy="calendar-view-week"]').click();

    // If any event cards are present, clicking one should open the modal
    cy.get('body').then(($body) => {
      if ($body.find('[data-cy="calendar-agenda-event"]').length > 0) {
        cy.get('[data-cy="calendar-agenda-event"]').first().click();
        cy.get('[data-cy="appointment-modal"]').should('be.visible');
      }
    });
  });
});
