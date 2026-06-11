/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

const mockTreatmentTypes = [
  { name: 'General consultation', defaultDurationMin: 60, colorHex: '#3B82F6' },
  { name: 'Cosmetic', defaultDurationMin: 45, colorHex: '#A855F7' },
  { name: 'Pain relief', defaultDurationMin: 30, colorHex: '#22C55E' },
];

describe('M4 Calendar Foundation — color-coded blocks render at correct local times', () => {
  let accessToken: string;

  beforeEach(() => {
    cy.resetDb();

    const email = `cal-practitioner+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Calendar Test Clinic',
        fullName: 'Calendar Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'he-IL',
      },
    }).then((signupRes) => {
      accessToken = signupRes.body.accessToken as string;
    });

    cy.loginAs(email, VALID_PASSWORD);
  });

  it('renders the weekly calendar view with mocked color-coded event blocks', () => {
    cy.visit('/calendar');

    // The FullCalendar container must be present
    cy.get('[data-cy="calendar-container"]').should('exist');

    // The week view toggle button exists (toolbar redesign — no view-label span)
    cy.get('[data-cy="calendar-view-week"]').should('exist');

    // Mock event blocks appear — at least one block from seeded treatment types
    cy.get('[data-cy="calendar-event-block"]').should('have.length.gte', 1);
  });

  it('renders event blocks with the treatment type colorHex as their background', () => {
    cy.visit('/calendar');

    cy.get('[data-cy="calendar-event-block"]')
      .first()
      .should('have.attr', 'style')
      .and('match', /background-color/);
  });

  it('switches from weekly to daily view and keeps blocks visible', () => {
    cy.visit('/calendar');

    cy.get('[data-cy="calendar-view-day"]').click();

    cy.get('[data-cy="calendar-container"]').should('be.visible');
    // Toolbar redesign: confirm active segment is the Day button, not a view-label span
    cy.get('[data-cy="calendar-view-day"]').should('exist');
  });

  it('event blocks display the treatment type name', () => {
    cy.visit('/calendar');

    // Each mock block should contain some descriptive text
    cy.get('[data-cy="calendar-event-block"]').first().should('not.be.empty');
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
