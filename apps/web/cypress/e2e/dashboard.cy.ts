/// <reference types="cypress" />

import { interceptDashboard, signupAndLogin, DASHBOARD_METRICS } from '../support/dashboardHelpers';

/**
 * T046 [US1] — Dashboard render, per-widget skeleton / error / empty states,
 * and a lightweight accessibility sanity pass.
 *
 * The M8 dashboard endpoints are stubbed via cy.intercept (they are not yet
 * served by the API). cypress-axe is not a project dependency, so the a11y
 * checks here assert landmark roles, accessible names, and real interactive
 * elements rather than running a full axe scan.
 */
describe('Dashboard — render & per-widget states', () => {
  beforeEach(() => {
    signupAndLogin('dashboard-render');
  });

  it('renders the bento layout: header, hero, grid, agenda, and KPI tiles', () => {
    interceptDashboard();
    cy.visit('/dashboard');

    cy.get('[data-testid="site-header"]').should('be.visible');
    cy.get('[data-testid="dashboard-hero"]').should('be.visible');
    cy.get('[data-testid="dashboard-grid"]').should('be.visible');

    cy.wait(['@agenda', '@metrics']);

    cy.get('[data-testid="agenda-tile"]').should('be.visible');
    cy.get('[data-testid="kpi-tile-treatments"]').should('be.visible');
    cy.get('[data-testid="kpi-tile-activePatients"]').should('be.visible');

    // Agenda rows shaped from the stubbed items
    cy.get('[data-testid="agenda-tile"]').contains('Maya Patel').should('be.visible');
  });

  it('shows the agenda skeleton during a slow agenda response, then the list', () => {
    interceptDashboard({ agendaDelayMs: 1000 });
    cy.visit('/dashboard');

    // Skeleton visible while the agenda request is in flight
    cy.get('[data-testid="agenda-skeleton"]').should('be.visible');

    // After the delayed response resolves, the real tile + rows render
    cy.wait('@agenda');
    cy.get('[data-testid="agenda-tile"]', { timeout: 8000 }).should('be.visible');
    cy.get('[data-testid="agenda-skeleton"]').should('not.exist');
    cy.get('[data-testid="agenda-tile"]').contains('Maya Patel').should('be.visible');
  });

  it('isolates a KPI failure: only the KPI tile shows error+retry; agenda still renders', () => {
    interceptDashboard({ metricsStatus: 500 });
    cy.visit('/dashboard');

    cy.wait(['@metrics', '@agenda']);

    // KPI tiles surface their own inline error + retry button
    cy.get('[data-testid="kpi-error-treatments"]').should('be.visible');
    cy.get('[data-testid="kpi-retry-treatments"]').should('be.visible').and('match', 'button');

    // Sibling widget is unaffected (FR-104)
    cy.get('[data-testid="agenda-tile"]').should('be.visible');
    cy.get('[data-testid="agenda-error"]').should('not.exist');
  });

  it('renders a calm empty state (no error) when the agenda has no items', () => {
    interceptDashboard({ agendaItems: [] });
    cy.visit('/dashboard');

    cy.wait('@agenda');
    cy.get('[data-testid="agenda-empty"]').should('be.visible');
    cy.get('[data-testid="agenda-error"]').should('not.exist');
  });

  it('retry on the KPI tile refetches and recovers when the endpoint is healthy again', () => {
    // The global React Query default is `retry: 1`, so the initial load makes
    // two attempts. Fail both so the tile reaches its error state, then let the
    // manual retry (a third request) succeed.
    let calls = 0;
    cy.intercept('GET', '**/dashboard/metrics*', (req) => {
      calls += 1;
      req.reply(
        calls <= 2
          ? { statusCode: 500, body: { message: 'boom' } }
          : {
              statusCode: 200,
              body: {
                activePatients: 5,
                appointmentsThisWeek: 3,
                appointmentsThisMonth: 9,
                soapNotesThisMonth: 1,
                treatmentMix: [],
              },
            },
      );
    }).as('metricsRetry');
    cy.intercept('GET', '**/dashboard/agenda*', {
      statusCode: 200,
      body: { date: '2026-06-02', items: [] },
    });
    cy.intercept('GET', '**/dashboard/activity*', { statusCode: 200, body: { items: [] } });
    cy.intercept('GET', '**/dashboard/action-items*', { statusCode: 200, body: { items: [] } });
    cy.intercept('GET', '**/dashboard/follow-ups*', { statusCode: 200, body: { items: [] } });
    cy.intercept('GET', '**/dashboard/birthdays*', { statusCode: 200, body: { items: [] } });

    cy.visit('/dashboard');
    cy.get('[data-testid="kpi-retry-treatments"]').should('be.visible').click();
    cy.get('[data-testid="kpi-tile-treatments"]', { timeout: 8000 }).should('be.visible');
    cy.get('[data-testid="kpi-error-treatments"]').should('not.exist');
  });

  it('accessibility: header landmark, named tiles, and real <button> retry controls', () => {
    interceptDashboard({ metricsStatus: 500 });
    cy.visit('/dashboard');
    cy.wait(['@agenda', '@metrics']);

    // Landmark / banner
    cy.get('header[data-testid="site-header"]').should('exist');
    // Agenda tile exposes an accessible name
    cy.get('[data-testid="agenda-tile"]').should('have.attr', 'aria-label');
    // Error region is announced
    cy.get('[role="alert"]').should('exist');
    // Retry is a real, keyboard-focusable button
    cy.get('[data-testid="kpi-retry-treatments"]').should('match', 'button').focus();
    cy.focused().should('have.attr', 'data-testid', 'kpi-retry-treatments');
  });
});

describe('Dashboard — Action Items, Follow-ups, Birthdays widgets', () => {
  beforeEach(() => {
    signupAndLogin('dashboard-new-widgets');
    interceptDashboard();
  });

  it('action-items tile mounts and shows empty state when no items', () => {
    cy.visit('/dashboard');
    cy.wait('@actionItems');
    cy.get('[data-testid="action-items-tile"]').should('be.visible');
    cy.get('[data-testid="action-items-empty"]').should('be.visible');
  });

  it('action-items tile renders unconfirmed and missing-soap groups when populated', () => {
    cy.intercept('GET', '**/dashboard/action-items*', {
      statusCode: 200,
      body: {
        items: [
          {
            type: 'unconfirmed_appointment',
            appointmentId: 'a1',
            startsAt: '2026-06-15T09:00:00.000Z',
            patient: { id: 'p1', fullName: 'John Smith' },
          },
          {
            type: 'missing_soap_note',
            appointmentId: 'a2',
            endedAt: '2026-06-13T10:00:00.000Z',
            patient: { id: 'p2', fullName: 'Jane Doe' },
          },
        ],
      },
    }).as('actionItemsPopulated');
    cy.visit('/dashboard');
    cy.wait('@actionItemsPopulated');
    cy.get('[data-testid="action-items-tile"]').contains('John Smith').should('be.visible');
    cy.get('[data-testid="action-items-tile"]').contains('Jane Doe').should('be.visible');
  });

  it('follow-ups tile mounts and shows empty state when no items', () => {
    cy.visit('/dashboard');
    cy.wait('@followUps');
    cy.get('[data-testid="followups-tile"]').should('be.visible');
    cy.get('[data-testid="followups-empty"]').should('be.visible');
  });

  it('follow-ups tile renders patient rows when populated', () => {
    cy.intercept('GET', '**/dashboard/follow-ups*', {
      statusCode: 200,
      body: {
        items: [
          {
            patient: { id: 'p1', fullName: 'Grace Miller', phoneE164: '+972501234567' },
            lastVisitAt: '2026-03-01T12:00:00.000Z',
            weeksSinceLastVisit: 15,
          },
        ],
      },
    }).as('followUpsPopulated');
    cy.visit('/dashboard');
    cy.wait('@followUpsPopulated');
    cy.get('[data-testid="followups-tile"]').contains('Grace Miller').should('be.visible');
    cy.get('[data-testid="followups-tile"]').contains('15').should('be.visible');
  });

  it('birthdays tile mounts and shows empty state when no items', () => {
    cy.visit('/dashboard');
    cy.wait('@birthdays');
    cy.get('[data-testid="birthdays-tile"]').should('be.visible');
    cy.get('[data-testid="birthdays-empty"]').should('be.visible');
  });

  it('birthdays tile renders patient rows when populated', () => {
    cy.intercept('GET', '**/dashboard/birthdays*', {
      statusCode: 200,
      body: {
        items: [
          {
            patient: { id: 'p1', fullName: 'Maya Patel' },
            dateOfBirth: '1990-06-14',
            nextBirthday: '2026-06-14',
            turningAge: 36,
          },
        ],
      },
    }).as('birthdaysPopulated');
    cy.visit('/dashboard');
    cy.wait('@birthdaysPopulated');
    cy.get('[data-testid="birthdays-tile"]').contains('Maya Patel').should('be.visible');
    cy.get('[data-testid="birthdays-tile"]').contains('36').should('be.visible');
  });

  it('all six dashboard data requests fire with no uncaught console errors', () => {
    const consoleErrors: string[] = [];
    cy.on('uncaught:exception', (err) => {
      consoleErrors.push(err.message);
      return false;
    });
    cy.visit('/dashboard');
    cy.wait(['@metrics', '@agenda', '@activity', '@actionItems', '@followUps', '@birthdays']);
    cy.get('[data-testid="dashboard-grid"]').should('be.visible');
    cy.wrap(consoleErrors).should('have.length', 0);
  });

  void DASHBOARD_METRICS;
});
