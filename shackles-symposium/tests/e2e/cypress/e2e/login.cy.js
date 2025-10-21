describe('Login Flow', () => {
  beforeEach(() => {
    cy.visit('/login');
  });

  it('should display login form', () => {
    cy.contains('Login').should('be.visible');
    cy.get('[data-cy=email-input]').should('be.visible');
    cy.get('[data-cy=password-input]').should('be.visible');
    cy.get('[data-cy=login-button]').should('be.visible');
  });

  it('should login as verified user (HARISH)', () => {
    cy.get('[data-cy=email-input]').type(Cypress.env('verifiedUserEmail'));
    cy.get('[data-cy=password-input]').type(Cypress.env('verifiedUserPassword'));
    cy.get('[data-cy=login-button]').click();
    
    // Should redirect to dashboard
    cy.url().should('not.include', '/login');
    cy.contains('Dashboard').should('be.visible');
  });

  it('should show error for invalid credentials', () => {
    cy.get('[data-cy=email-input]').type('invalid@example.com');
    cy.get('[data-cy=password-input]').type('WrongPassword');
    cy.get('[data-cy=login-button]').click();
    
    // Should show error message
    cy.contains('Invalid credentials').should('be.visible');
  });

  it('should require email and password', () => {
    cy.get('[data-cy=login-button]').click();
    
    // Should show validation errors
    cy.contains('Email is required').should('be.visible');
    cy.contains('Password is required').should('be.visible');
  });
});
