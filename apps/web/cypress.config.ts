import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL ?? 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    fixturesFolder: 'cypress/fixtures',
    // Below 1280px the header navigation is in the drawer; the specs that click header links need the full row.
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    screenshotOnRunFailure: true,
    // Public values specs read synchronously with Cypress.expose(). Cypress 16
    // removed Cypress.env(); secrets are read with the async cy.env() instead.
    expose: {
      API_URL: process.env.CYPRESS_API_URL,
    },
    setupNodeEvents(_on, _config) {
      // Hooks for resetAndSeed task + provider stub introspection (M0+).
    },
  },
});
