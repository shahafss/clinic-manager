/// <reference types="cypress" />

import { interceptDashboard, signupAndLogin } from '../support/dashboardHelpers';

/**
 * Extended coverage (Phases 4.3 / 4.4) — the global navigation progress bar
 * (`NavigationProgress` → nextjs-toploader) and the route-level `loading.tsx`
 * Suspense boundaries. Both are asserted to become visible during deliberately
 * delayed client-side navigations (cy.intercept with a delay on the RSC payload).
 */
describe('Dashboard — navigation progress bar', () => {
  beforeEach(() => {
    signupAndLogin('dashboard-nav-progress');
    interceptDashboard();
  });

  it('mounts the global progress bar and shows it during a delayed navigation', () => {
    cy.visit('/dashboard');
    cy.wait('@agenda');

    // Delay the RSC payload for the Patients route so the top-loader bar lingers.
    cy.intercept({ method: 'GET', url: /\/patients(\?_rsc=|\?).*/ }, (req) => {
      req.on('response', (res) => {
        res.setDelay(1200);
      });
    }).as('patientsRsc');

    cy.get('[data-testid="appnav-patients"]').click();

    // nextjs-toploader injects #nprogress while the transition is in flight.
    cy.get('#nprogress', { timeout: 6000 }).should('exist');

    cy.url().should('include', '/patients');
  });
});

describe('Dashboard — loading.tsx Suspense boundary', () => {
  beforeEach(() => {
    signupAndLogin('dashboard-nav-loading');
    interceptDashboard();
  });

  it('renders the dashboard loading skeleton while the route segment is loading', () => {
    // The router shows loading.tsx instantly only once it has prefetched the dashboard
    // segment; a click before that waits for the full navigation response instead. Next 16
    // sends two prefetches for the route: the route tree (header `next-router-segment-prefetch`)
    // and the loading boundary (header `next-router-prefetch` alone). Only the second one is
    // aliased and waited for; the tree request passes untouched. Only the navigation fetch (no
    // prefetch header) is delayed, so the loading boundary is observable.
    cy.intercept({ method: 'GET', url: /\/dashboard\?_rsc=/ }, (req) => {
      if (req.headers['next-router-segment-prefetch']) return;
      if (req.headers['next-router-prefetch']) {
        req.alias = 'dashboardPrefetch';
        return;
      }
      req.alias = 'dashboardRsc';
      req.on('response', (res) => {
        res.setDelay(1200);
      });
    });

    // Start on another authenticated route.
    cy.visit('/calendar');
    cy.wait('@dashboardPrefetch');

    cy.get('[data-testid="appnav-dashboard"]').click();

    // loading.tsx is the status region `dashboard-loading`.
    cy.get('[data-testid="dashboard-loading"]', { timeout: 6000 }).should('be.visible');

    // After the segment resolves, the live dashboard grid renders.
    cy.get('[data-testid="dashboard-grid"]', { timeout: 10000 }).should('be.visible');
  });
});
