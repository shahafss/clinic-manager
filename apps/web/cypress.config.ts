import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL ?? 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    fixturesFolder: 'cypress/fixtures',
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
