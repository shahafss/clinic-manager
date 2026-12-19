/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

/**
 * Grid chrome assertions (US3) — verifies that FullCalendar's internal DOM
 * carries the Plum & Crimson token-driven styles applied via fullcalendar.css.
 *
 * We assert on className markers and data-* attributes that FC reliably sets,
 * not on exact computed colors (which vary by OS/browser colour-profile).
 */
describe('Calendar grid chrome — Plum & Crimson redesign (US3)', () => {
  beforeEach(() => {
    cy.resetDb();

    const email = `gridchrome+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Grid Chrome Clinic',
        fullName: 'Grid Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'en-US',
      },
    });

    cy.loginAs(email, VALID_PASSWORD);
    cy.visit('/en/calendar');
  });

  it('renders the column header row', () => {
    cy.get('.fc-col-header').should('be.visible');
    cy.get('.fc-col-header-cell').should('have.length.gte', 1);
  });

  it('today column header carries the fc-day-today class', () => {
    cy.get('.fc-col-header-cell.fc-day-today').should('exist');
  });

  it('now-indicator is visible (fc-timegrid-now-indicator-line)', () => {
    cy.get('.fc-timegrid-now-indicator-line').should('exist');
  });

  it('now-indicator dot element is present (fc-timegrid-now-indicator-arrow)', () => {
    cy.get('.fc-timegrid-now-indicator-arrow').should('exist');
  });

  it('slot rows are rendered (grid lines present)', () => {
    cy.get('.fc-timegrid-slot').should('have.length.gte', 1);
  });

  it('RTL (he locale): calendar renders in RTL direction', () => {
    cy.visit('/he/calendar');
    cy.get('[data-cy="calendar-container"]').should('be.visible');
    // FullCalendar 6 marks direction with a class on its root (no dir attribute);
    // the document itself carries dir="rtl" from the locale layout.
    cy.get('.fc').should('have.class', 'fc-direction-rtl');
    cy.get('html').should('have.attr', 'dir', 'rtl');
  });

  it('LTR (en locale): calendar container does not leak rtl direction', () => {
    cy.visit('/en/calendar');
    cy.get('.fc').should('have.class', 'fc-direction-ltr');
    cy.get('.fc').should('not.have.class', 'fc-direction-rtl');
  });
});
