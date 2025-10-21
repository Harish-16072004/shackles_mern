const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    setupNodeEvents(on, config) {
      return config;
    },
  },
  env: {
    // Test user credentials (from seed-db.js)
    verifiedUserEmail: 'harish.test@shackles.com',
    verifiedUserPassword: 'Test@123',
    pendingUserEmail: 'test1@example.com',
    pendingUserPassword: 'Test@123',
    adminEmail: 'admin@shackles.com',
    adminPassword: 'Admin@123',
    apiUrl: 'http://localhost:5000/api',
  },
  video: true,
  screenshotOnRunFailure: true,
  viewportWidth: 1280,
  viewportHeight: 720,
  defaultCommandTimeout: 10000,
});
