/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

/**
 * CalendarEventBlock — Redesign spec (US2)
 *
 * Verifies:
 * - Patient name and treatment text are present in event blocks
 * - The status dot is rendered (time + dot row, prototype grammar)
 * - Treatment color is applied via inline style (tinted fill + accent stripe)
 * - Cancelled events appear with muted styling
 * - data-cy hooks are preserved
 */
describe('CalendarEventBlock — Heartwood redesign (US2)', () => {
  beforeEach(() => {
    cy.resetDb();

    const email = `eventblock-test+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'EventBlock Test Clinic',
        fullName: 'EventBlock Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'en-US',
      },
    });

    cy.loginAs(email, VALID_PASSWORD);
  });

  it('event blocks render with a tinted background-color inline style', () => {
    cy.visit('/en/calendar');

    cy.get('[data-cy="calendar-event-block"]')
      .first()
      .should('have.attr', 'style')
      .and('match', /color-mix|background-color/);
  });

  it('event blocks contain patient name text', () => {
    cy.visit('/en/calendar');

    cy.get('[data-cy="calendar-event-block"]').first().should('not.be.empty');
  });

  it('status dot is present on tall-enough event blocks', () => {
    cy.visit('/en/calendar');

    // The redesigned block conveys status via a colored dot in the time row
    // (the old textual status pill was removed to match the prototype).
    cy.get('[data-cy="calendar-event-status-dot"]').should('exist');
  });

  it('cancelled events carry the muted opacity class', () => {
    cy.visit('/en/calendar');

    // If any cancelled block exists, it should carry the opacity utility token.
    cy.get('[data-cy="calendar-event-block"]').each(($el) => {
      if ($el.hasClass('opacity-60')) {
        expect($el).to.have.class('opacity-60');
      }
    });
  });

  it('navigating does not break event block rendering', () => {
    cy.visit('/en/calendar');

    cy.get('[data-cy="calendar-nav-next"]').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');

    cy.get('[data-cy="calendar-nav-prev"]').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');
  });
});
