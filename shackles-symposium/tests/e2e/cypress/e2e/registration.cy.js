describe('User Registration Flow', () => {
  beforeEach(() => {
    cy.visit('/register');
  });

  it('should display registration form', () => {
    cy.contains('Register').should('be.visible');
    cy.get('[data-cy=name-input]').should('be.visible');
    cy.get('[data-cy=email-input]').should('be.visible');
    cy.get('[data-cy=password-input]').should('be.visible');
    cy.get('[data-cy=phone-input]').should('be.visible');
    cy.get('[data-cy=college-input]').should('be.visible');
  });

  it('should register new user successfully', () => {
    const timestamp = Date.now();
    const testUser = {
      name: 'Test User',
      email: `testuser${timestamp}@example.com`,
      password: 'Test@123',
      phone: '9876543210',
      college: 'Test College',
      year: '3',
      department: 'Computer Science',
    };

    cy.get('[data-cy=name-input]').type(testUser.name);
    cy.get('[data-cy=email-input]').type(testUser.email);
    cy.get('[data-cy=password-input]').type(testUser.password);
    cy.get('[data-cy=phone-input]').type(testUser.phone);
    cy.get('[data-cy=college-input]').type(testUser.college);
    cy.get('[data-cy=year-select]').select(testUser.year);
    cy.get('[data-cy=department-input]').type(testUser.department);
    cy.get('[data-cy=register-button]').click();

    // Should redirect to dashboard or login
    cy.url().should('not.include', '/register');
    cy.contains('Registration successful').should('be.visible');
  });

  it('should show validation errors for empty fields', () => {
    cy.get('[data-cy=register-button]').click();

    // Should show validation messages
    cy.contains('Name is required').should('be.visible');
    cy.contains('Email is required').should('be.visible');
    cy.contains('Password is required').should('be.visible');
  });

  it('should validate email format', () => {
    cy.get('[data-cy=email-input]').type('invalid-email');
    cy.get('[data-cy=register-button]').click();

    cy.contains('Invalid email format').should('be.visible');
  });

  it('should validate password strength', () => {
    cy.get('[data-cy=password-input]').type('weak');
    cy.get('[data-cy=register-button]').click();

    cy.contains('Password must be at least 8 characters').should('be.visible');
  });

  it('should show error for duplicate email', () => {
    // Try to register with existing email (HARISH)
    cy.get('[data-cy=email-input]').type(Cypress.env('verifiedUserEmail'));
    cy.get('[data-cy=password-input]').type('Test@123');
    cy.get('[data-cy=name-input]').type('Duplicate User');
    cy.get('[data-cy=phone-input]').type('9876543210');
    cy.get('[data-cy=college-input]').type('Test College');
    cy.get('[data-cy=year-select]').select('3');
    cy.get('[data-cy=department-input]').type('Computer Science');
    cy.get('[data-cy=register-button]').click();

    cy.contains('Email already registered').should('be.visible');
  });
});
