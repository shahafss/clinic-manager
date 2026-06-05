/// <reference types="cypress" />

import { interceptDashboard, signupAndLogin } from '../support/dashboardHelpers';

/**
 * T048 [US3] — RTL mirroring, Hebrew localization, and reduced-motion behaviour.
 *
 * Cypress cannot emulate the CSS `prefers-reduced-motion` media feature, so the
 * reduced-motion assertions stub `window.matchMedia` (the JS signal the charts +
 * useCountUp read) and verify the JS-driven animations resolve to their final
 * state immediately. CSS-level suppression is covered by the global + dashboard
 * `@media (prefers-reduced-motion)` blocks (verified statically in T052).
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

  it('cm-rise entrance animation resolves to a fully visible state (not opacity:0)', () => {
    cy.visit('/he/dashboard');
    cy.wait('@agenda');

    // The hero carries `.cm-rise`; after the entrance animation it must settle visible.
    cy.get('[data-testid="dashboard-hero"]').should('have.css', 'opacity', '1');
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

    // useCountUp short-circuits to the formatted target under reduced motion.
    cy.get('[data-testid="kpi-tile-activePatients"]').should('contain.text', '312');
    cy.get('[data-testid="dashboard-hero"]').should('be.visible');
  });
});
