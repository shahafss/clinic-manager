/// <reference types="cypress" />

const API_URL = (Cypress.env('API_URL') as string) ?? 'http://localhost:4000';

/**
 * Programmatically log in as a specific user and store the access token in
 * window.__ACCESS_TOKEN__ so test code can attach it to API calls without
 * going through the UI.  The refresh_token httpOnly cookie is set by the
 * server and picked up automatically by the browser session.
 */
Cypress.Commands.add('loginAs', (email: string, password: string) => {
  cy.request({
    method: 'POST',
    url: `${API_URL}/auth/login`,
    body: { email, password },
    failOnStatusCode: true,
  }).then((res) => {
    const { accessToken } = res.body as { accessToken: string };
    cy.window().then((win) => {
      (win as any).__ACCESS_TOKEN__ = accessToken;
    });
  });
});

/**
 * POST /test/reset-and-seed via a Cypress task so the DB is clean between
 * specs when running against the full stack.
 */
Cypress.Commands.add('resetDb', () => {
  cy.request({
    method: 'POST',
    url: `${API_URL}/test/reset-and-seed`,
    failOnStatusCode: true,
  });
});

declare global {
  namespace Cypress {
    interface Chainable {
      loginAs(email: string, password: string): Chainable<void>;
      resetDb(): Chainable<void>;
    }
  }
}
