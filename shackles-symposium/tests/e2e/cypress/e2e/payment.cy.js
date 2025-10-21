describe('Payment Upload Flow', () => {
  beforeEach(() => {
    // Login as pending user
    cy.login(Cypress.env('pendingUserEmail'), Cypress.env('pendingUserPassword'));
  });

  it('should display payment upload section', () => {
    cy.visit('/profile');
    cy.contains('Payment Status').should('be.visible');
    cy.contains('Pending').should('be.visible');
    cy.get('[data-cy=upload-payment-button]').should('be.visible');
  });

  it('should upload payment screenshot', () => {
    cy.visit('/profile');
    
    // Upload file
    cy.get('[data-cy=payment-file-input]').attachFile('payment-screenshot.jpg');
    cy.get('[data-cy=upload-payment-button]').click();

    // Should show success message
    cy.contains('Payment screenshot uploaded').should('be.visible');
    cy.contains('Awaiting verification').should('be.visible');
  });

  it('should show payment pending status', () => {
    cy.visit('/profile');
    
    cy.get('[data-cy=payment-status]').should('contain', 'Pending');
    cy.get('[data-cy=qr-code-section]').should('not.exist');
  });

  it('should validate file type', () => {
    cy.visit('/profile');
    
    // Try to upload non-image file
    cy.get('[data-cy=payment-file-input]').attachFile('document.pdf');
    cy.get('[data-cy=upload-payment-button]').click();

    cy.contains('Only image files are allowed').should('be.visible');
  });

  it('should validate file size', () => {
    cy.visit('/profile');
    
    // Try to upload large file (>5MB)
    cy.get('[data-cy=payment-file-input]').attachFile('large-image.jpg');
    cy.get('[data-cy=upload-payment-button]').click();

    cy.contains('File size must be less than 5MB').should('be.visible');
  });
});

describe('Payment Verification Flow (Verified User)', () => {
  beforeEach(() => {
    // Login as verified user (HARISH)
    cy.loginAsVerifiedUser();
  });

  it('should show verified payment status', () => {
    cy.visit('/profile');
    
    cy.get('[data-cy=payment-status]').should('contain', 'Verified');
    cy.get('[data-cy=qr-code-section]').should('be.visible');
  });

  it('should allow QR code download', () => {
    cy.visit('/profile');
    
    cy.get('[data-cy=download-qr-button]').should('be.visible');
    cy.get('[data-cy=download-qr-button]').click();

    // Should trigger download
    cy.readFile('cypress/downloads/qr-code-SHGN456.png').should('exist');
  });

  it('should display participant ID', () => {
    cy.visit('/profile');
    
    cy.get('[data-cy=participant-id]').should('contain', 'SHGN456');
  });
});

describe('Admin Payment Verification', () => {
  beforeEach(() => {
    cy.loginAsAdmin();
  });

  it('should display pending payments', () => {
    cy.visit('/admin/payments');
    
    cy.contains('Pending Payments').should('be.visible');
    cy.get('[data-cy=pending-payments-list]').should('be.visible');
  });

  it('should verify payment', () => {
    cy.visit('/admin/payments');
    
    // Find first pending payment
    cy.get('[data-cy=pending-payment-item]').first().within(() => {
      cy.get('[data-cy=verify-button]').click();
    });

    // Should show confirmation
    cy.get('[data-cy=confirm-verify-modal]').should('be.visible');
    cy.get('[data-cy=confirm-verify-button]').click();

    // Should show success message
    cy.contains('Payment verified successfully').should('be.visible');
  });

  it('should reject payment with reason', () => {
    cy.visit('/admin/payments');
    
    // Find first pending payment
    cy.get('[data-cy=pending-payment-item]').first().within(() => {
      cy.get('[data-cy=reject-button]').click();
    });

    // Should show rejection modal
    cy.get('[data-cy=reject-modal]').should('be.visible');
    cy.get('[data-cy=rejection-reason-input]').type('Payment screenshot is unclear');
    cy.get('[data-cy=confirm-reject-button]').click();

    // Should show success message
    cy.contains('Payment rejected').should('be.visible');
  });

  it('should view payment screenshot', () => {
    cy.visit('/admin/payments');
    
    cy.get('[data-cy=pending-payment-item]').first().within(() => {
      cy.get('[data-cy=view-screenshot-button]').click();
    });

    // Should open screenshot in modal
    cy.get('[data-cy=screenshot-modal]').should('be.visible');
    cy.get('[data-cy=screenshot-image]').should('be.visible');
  });
});
