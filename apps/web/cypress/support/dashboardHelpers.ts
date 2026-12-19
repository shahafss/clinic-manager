/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from './constants';

/**
 * Shared fixtures + helpers for the dashboard E2E specs.
 *
 * The M8 dashboard endpoints (`/dashboard/metrics|agenda|activity`) are not yet
 * served by the API, so every dashboard spec stubs them with `cy.intercept`.
 * This module centralises the mock payloads (which must satisfy the shared Zod
 * response schemas) and the auth + intercept setup.
 */

export interface AgendaItemMock {
  id: string;
  startsAt: string;
  endsAt: string;
  status: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  patient: { id: string; firstName: string; lastName: string };
  treatmentType: { name: string; color: string };
}

export interface ActionItemPatientMock {
  id: string;
  fullName: string;
}

export type ActionItemMock =
  | {
      type: 'unconfirmed_appointment' | 'reminder_failed';
      appointmentId: string;
      startsAt: string;
      patient: ActionItemPatientMock;
    }
  | {
      type: 'missing_soap_note';
      appointmentId: string;
      endedAt: string;
      patient: ActionItemPatientMock;
    };

export const DASHBOARD_METRICS = {
  activePatients: 312,
  appointmentsThisWeek: 47,
  appointmentsThisMonth: 198,
  soapNotesThisMonth: 24,
  treatmentMix: [],
};

export const AGENDA_ITEMS: AgendaItemMock[] = [
  {
    id: 'appt-1',
    startsAt: '2026-06-02T08:30:00.000Z',
    endsAt: '2026-06-02T09:15:00.000Z',
    status: 'CONFIRMED',
    patient: { id: 'p1', firstName: 'Maya', lastName: 'Patel' },
    treatmentType: { name: 'Acupuncture', color: '#c97b5a' },
  },
  {
    id: 'appt-2',
    startsAt: '2026-06-02T10:30:00.000Z',
    endsAt: '2026-06-02T11:30:00.000Z',
    status: 'SCHEDULED',
    patient: { id: 'p2', firstName: 'James', lastName: 'Cole' },
    treatmentType: { name: 'Deep Tissue Massage', color: '#7e8a6f' },
  },
];

export interface DashboardInterceptOptions {
  /** HTTP status for the metrics endpoint (default 200). */
  metricsStatus?: number;
  /** Artificial delay (ms) on the agenda response (default 0). */
  agendaDelayMs?: number;
  /** Override the agenda items (default AGENDA_ITEMS). */
  agendaItems?: AgendaItemMock[];
  /** Override the "needs attention" source items (default none). */
  actionItems?: ActionItemMock[];
}

/** Registers stubbed dashboard endpoints. Aliases: @metrics, @agenda, @activity, @actionItems, @followUps, @birthdays. */
export function interceptDashboard(options: DashboardInterceptOptions = {}): void {
  const {
    metricsStatus = 200,
    agendaDelayMs = 0,
    agendaItems = AGENDA_ITEMS,
    actionItems = [],
  } = options;

  cy.intercept('GET', '**/dashboard/metrics*', (req) => {
    if (metricsStatus !== 200) {
      req.reply({ statusCode: metricsStatus, body: { message: 'stubbed error' } });
    } else {
      req.reply({ statusCode: 200, body: DASHBOARD_METRICS });
    }
  }).as('metrics');

  cy.intercept('GET', '**/dashboard/agenda*', (req) => {
    req.reply({
      statusCode: 200,
      body: { date: '2026-06-02', items: agendaItems },
      delay: agendaDelayMs,
    });
  }).as('agenda');

  cy.intercept('GET', '**/dashboard/activity*', {
    statusCode: 200,
    body: { items: [] },
  }).as('activity');

  cy.intercept('GET', '**/dashboard/action-items*', {
    statusCode: 200,
    body: { items: actionItems },
  }).as('actionItems');

  cy.intercept('GET', '**/dashboard/follow-ups*', {
    statusCode: 200,
    body: { items: [] },
  }).as('followUps');

  cy.intercept('GET', '**/dashboard/birthdays*', {
    statusCode: 200,
    body: { items: [] },
  }).as('birthdays');
}

/** Resets the DB, signs up a fresh practitioner, and logs in. Returns the email. */
export function signupAndLogin(prefix: string): Cypress.Chainable<string> {
  cy.resetDb();
  const email = `${prefix}+${Date.now()}@example.com`;

  return cy
    .request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Dashboard Test Clinic',
        fullName: 'Dashboard Practitioner',
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale: 'he-IL',
      },
    })
    .then(() => {
      cy.loginAs(email, VALID_PASSWORD);
      return cy.wrap(email);
    });
}
