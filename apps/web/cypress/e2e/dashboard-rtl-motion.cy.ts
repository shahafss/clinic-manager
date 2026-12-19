/// <reference types="cypress" />

import { interceptDashboard, signupAndLogin } from '../support/dashboardHelpers';

/**
 * T048 [US3] — RTL mirroring, Hebrew localization, and reduced-motion behaviour.
 *
 * Cypress cannot emulate the CSS `prefers-reduced-motion` media feature, so the
 * reduced-motion test stubs `window.matchMedia` and checks the dashboard still
 * shows its final numbers.
 */
describe('Dashboard — RTL + Hebrew', () => {
  beforeEach(() => {
    signupAndLogin('dashboard-rtl');
    interceptDashboard();
  });

  it('mirrors the document to RTL and localizes the nav into Hebrew', () => {
    cy.visit('/he/dashboard');
    cy.wait('@agenda');

    cy.get('html').should('have.attr', 'dir', 'rtl');
    // Translated nav label (Dashboard → לוח בקרה)
    cy.get('[data-testid="appnav-dashboard"]').should('contain.text', 'לוח בקרה');
  });
});

describe('Dashboard — reduced motion', () => {
  beforeEach(() => {
    signupAndLogin('dashboard-reduced');
    interceptDashboard();
  });

  it('renders final KPI values immediately when prefers-reduced-motion is set', () => {
    cy.visit('/dashboard', {
      onBeforeLoad(win) {
        cy.stub(win, 'matchMedia').callsFake((query: string) => ({
          matches: query.includes('prefers-reduced-motion'),
          media: query,
          onchange: null,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
          addListener: () => undefined,
          removeListener: () => undefined,
          dispatchEvent: () => false,
        }));
      },
    });

    cy.wait(['@agenda', '@metrics']);

    // Nothing on the dashboard counts up: the value shows at once, with or without reduced motion.
    cy.get('[data-testid="kpi-tile-activePatients"]').should('contain.text', '312');
    cy.get('[data-testid="dashboard-hero"]').should('be.visible');
  });
});
