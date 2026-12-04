/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

/**
 * CalendarViewToolbar — Redesign spec (US1)
 *
 * Verifies:
 * - Title/subtitle block renders after FC initialises
 * - Today pill active state (terra-soft) reflects the current week
 * - Day/Week segmented toggle switches view and marks the active segment
 * - Prev/Next nav callbacks fire (toolbar buttons are present and clickable)
 * - `+` button fires the create-appointment flow
 * - All legacy data-cy hooks still resolve
 */
describe('CalendarViewToolbar — Heartwood redesign (US1)', () => {
  let email: string;

  beforeEach(() => {
    cy.resetDb();

    email = `toolbar-test+${Date.now()}@example.com`;

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Toolbar Test Clinic',
        fullName: 'Toolbar Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'en-US',
      },
    });

    cy.loginAs(email, VALID_PASSWORD);
    cy.visit('/en/calendar');

    // Wait until the calendar is interactive before any test clicks the toolbar:
    // - The page streams in behind the calendar loading.tsx boundary, and React 19
    //   reveals streamed content in batches. Until that runs, a hidden server copy of
    //   the toolbar (inside `<div hidden id="S:0">`) can sit next to the live one, so
    //   `cy.get` matches two elements.
    // - The toolbar buttons drive FullCalendar through a ref, and FullCalendar mounts
    //   only after hydration. A click before that is a no-op. The title is set from
    //   FullCalendar's datesSet, so a non-empty title means the buttons are wired up.
    cy.get('[data-cy="calendar-toolbar-title"]')
      .should('have.length', 1)
      .invoke('text')
      .should('not.be.empty');
  });

  it('renders the toolbar with a title after FC initialises', () => {
    cy.get('[data-cy="calendar-toolbar-title"]').should('be.visible');
    // FC sets view.title after datesSet fires — wait for non-empty content
    cy.get('[data-cy="calendar-toolbar-title"]').invoke('text').should('not.be.empty');
  });

  it('shows the Today pill as active when viewing the current week', () => {
    // Today is in the default week view → isToday=true → terra-soft classes applied
    cy.get('[data-cy="calendar-today"]').should('be.visible');
    cy.get('[data-cy="calendar-today"]').should('have.class', 'bg-terra-soft');
  });

  it('Today pill loses active state when navigating away', () => {
    cy.get('[data-cy="calendar-nav-next"]').click();
    cy.get('[data-cy="calendar-today"]').should('not.have.class', 'bg-terra-soft');
  });

  it('Today pill becomes active again after clicking Today', () => {
    cy.get('[data-cy="calendar-nav-next"]').click();
    cy.get('[data-cy="calendar-today"]').click();
    cy.get('[data-cy="calendar-today"]').should('have.class', 'bg-terra-soft');
  });

  it('Day/Week toggle switches view — Week segment has bold class when active', () => {
    // Default is week → week button should carry the active font-bold class
    cy.get('[data-cy="calendar-view-week"]').should('have.class', 'font-bold');
    cy.get('[data-cy="calendar-view-day"]').should('not.have.class', 'font-bold');

    cy.get('[data-cy="calendar-view-day"]').click();
    cy.get('[data-cy="calendar-view-day"]').should('have.class', 'font-bold');
    cy.get('[data-cy="calendar-view-week"]').should('not.have.class', 'font-bold');
  });

  it('prev/next nav buttons are present and clickable', () => {
    cy.get('[data-cy="calendar-nav-prev"]').should('be.visible').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');

    cy.get('[data-cy="calendar-nav-next"]').should('be.visible').click();
    cy.get('[data-cy="calendar-container"]').should('be.visible');
  });

  it('+ button is present and opens the create-appointment modal', () => {
    cy.get('[data-cy="open-create-appointment"]').should('be.visible').click();
    cy.get('[data-cy="appointment-modal"]').should('be.visible');
  });
});
