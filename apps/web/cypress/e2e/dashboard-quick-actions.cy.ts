/// <reference types="cypress" />

import { interceptDashboard, signupAndLogin } from '../support/dashboardHelpers';

/**
 * T047 [US2] — Navigation + quick actions from the dashboard.
 * Each nav item and quick action routes to (or opens) the expected destination.
 */
describe('Dashboard — navigation & quick actions', () => {
  beforeEach(() => {
    signupAndLogin('dashboard-qa');
    interceptDashboard();
    cy.visit('/dashboard');
    cy.wait('@agenda');
  });

  it('marks the current route with the active nav indicator (aria-current)', () => {
    cy.get('[data-testid="appnav-dashboard"]').should('have.attr', 'aria-current', 'page');
    cy.get('[data-testid="appnav-calendar"]').should('not.have.attr', 'aria-current');
  });

  it('navigates to Calendar from the top nav', () => {
    cy.get('[data-testid="appnav-calendar"]').click();
    cy.url().should('include', '/calendar');
  });

  it('navigates to Patients from the top nav', () => {
    cy.get('[data-testid="appnav-patients"]').click();
    cy.url().should('include', '/patients');
  });

  it('navigates to Treatment Types from the top nav', () => {
    cy.get('[data-testid="appnav-treatment-types"]').click();
    cy.url().should('include', '/treatment-types');
  });

  it('"Add Patient" quick action navigates to the new-patient route', () => {
    cy.get('[data-testid="qa-add-patient"]').click();
    cy.url().should('include', '/patients/new');
  });

  it('"New Appointment" quick action opens the Create Appointment modal in-place (no navigation)', () => {
    cy.url().should('include', '/dashboard');
    cy.get('[data-testid="qa-new-appointment"]').click();

    // The exact same modal used on the Calendar page
    cy.get('[data-cy="appointment-modal"]').should('be.visible');

    // Still on the dashboard — the action did not navigate away
    cy.url().should('include', '/dashboard');
  });
});
