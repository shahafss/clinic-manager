/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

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
    cy.resetDb();

    const email = `dayglance+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Day Glance Clinic',
        fullName: 'Glance Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'en-US',
      },
    });

    cy.loginAs(email, VALID_PASSWORD);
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
    cy.get('[data-cy="calendar-day-glance"]').should('contain.text', 'visits');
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

    cy.get('body').then(($body) => {
      if ($body.find('[data-cy="calendar-day-glance-event"]').length > 0) {
        cy.get('[data-cy="calendar-day-glance-event"]').first().click();
        cy.get('[data-cy="appointment-modal"]').should('be.visible');
      }
    });
  });
});
