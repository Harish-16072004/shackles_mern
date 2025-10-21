// Custom Cypress commands

Cypress.Commands.add('login', (email, password) => {
  cy.visit('/login');
  cy.get('[data-cy=email-input]').type(email);
  cy.get('[data-cy=password-input]').type(password);
  cy.get('[data-cy=login-button]').click();
});

Cypress.Commands.add('loginAsVerifiedUser', () => {
  cy.login(Cypress.env('verifiedUserEmail'), Cypress.env('verifiedUserPassword'));
});

Cypress.Commands.add('loginAsAdmin', () => {
  cy.login(Cypress.env('adminEmail'), Cypress.env('adminPassword'));
});

Cypress.Commands.add('logout', () => {
  cy.get('[data-cy=logout-button]').click();
});
