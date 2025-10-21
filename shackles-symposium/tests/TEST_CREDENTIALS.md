# 🔐 Test User Credentials

## Overview

This document contains all test user credentials for the SHACKLES Symposium application. These users are created by running the database seeding script.

---

## Creating Test Users

```bash
cd backend
node seed-db.js
```

This will create:
- ✅ 3 test users (HARISH + 2 others)
- ✅ 11 events (6 technical, 3 non-technical, 2 special)
- ✅ 4 workshops
- ✅ 11 event registrations (HARISH registered for ALL events)

---

## Test User Accounts

### 1. HARISH (Primary Test User - ✅ Verified Payment)

```json
{
  "name": "HARISH",
  "email": "harish.test@shackles.com",
  "password": "Test@123",
  "participantId": "SHGN456",
  "paymentStatus": "verified",
  "role": "user",
  "college": "Sri Sairam Engineering College",
  "department": "Mechanical Engineering",
  "year": "3",
  "phone": "9876543210",
  "registrationType": "both"
}
```

**Features:**
- ✅ Payment verified
- ✅ QR code generated
- ✅ Registered for ALL 11 events
- ✅ Can download QR code
- ✅ Can check-in at events

**Use Cases:**
- Testing verified user flows
- QR code download
- Event check-in functionality
- Profile with complete data
- Accommodation booking (if implemented)

---

### 2. TEST USER 1 (⏳ Pending Payment)

```json
{
  "name": "TEST USER 1",
  "email": "test1@example.com",
  "password": "Test@123",
  "participantId": "SHGN457",
  "paymentStatus": "pending",
  "role": "user",
  "college": "Anna University",
  "department": "Computer Science",
  "year": "2",
  "phone": "9876543211",
  "registrationType": "general"
}
```

**Features:**
- ⏳ Payment pending
- ❌ No QR code
- ❌ Cannot register for events (payment required)

**Use Cases:**
- Testing payment upload
- Testing pending payment state
- Testing admin payment verification
- Testing payment rejection workflow

---

### 3. TEST USER 2 (⏳ Pending Payment)

```json
{
  "name": "TEST USER 2",
  "email": "test2@example.com",
  "password": "Test@123",
  "participantId": "SHGN458",
  "paymentStatus": "pending",
  "role": "user",
  "college": "SRM Institute",
  "department": "Electronics",
  "year": "4",
  "phone": "9876543212",
  "registrationType": "general"
}
```

**Features:**
- ⏳ Payment pending
- ❌ No QR code
- ❌ Cannot register for events

**Use Cases:**
- Testing complete registration flow
- Testing payment scenarios
- Testing user profile updates
- Testing multiple pending users

---

### 4. ADMIN USER (👑 Administrator)

```json
{
  "name": "Admin User",
  "email": "admin@shackles.com",
  "password": "Admin@123",
  "role": "admin"
}
```

**Features:**
- 👑 Full admin access
- ✅ Can verify/reject payments
- ✅ Can manage all users
- ✅ Can generate QR codes
- ✅ Can view all statistics
- ✅ Can send bulk emails

**Use Cases:**
- Testing admin dashboard
- Testing payment verification
- Testing payment rejection with email
- Testing user management (CRUD)
- Testing QR code generation/regeneration
- Testing bulk email functionality
- Testing data export (CSV/Excel)

---

## Quick Reference Table

| Name | Email | Password | Status | Participant ID | Use For |
|------|-------|----------|--------|----------------|---------|
| HARISH | harish.test@shackles.com | Test@123 | ✅ Verified | SHGN456 | Verified flows, QR code, check-in |
| TEST USER 1 | test1@example.com | Test@123 | ⏳ Pending | SHGN457 | Payment upload, pending state |
| TEST USER 2 | test2@example.com | Test@123 | ⏳ Pending | SHGN458 | Registration, profile updates |
| ADMIN | admin@shackles.com | Admin@123 | 👑 Admin | N/A | Admin dashboard, verification |

---

## Using Test Credentials in Tests

### Integration Tests (Jest)

```javascript
// tests/integration/__tests__/your-test.test.js
const request = require('supertest');
const app = require('../../../backend/src/server');

describe('Test with real users', () => {
  it('should login as HARISH', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'harish.test@shackles.com',
        password: 'Test@123',
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
  });
});
```

### E2E Tests (Cypress)

```javascript
// tests/e2e/cypress/e2e/login.cy.js
describe('Login Flow', () => {
  it('should login as verified user (HARISH)', () => {
    cy.visit('/login');
    cy.get('[data-cy=email]').type('harish.test@shackles.com');
    cy.get('[data-cy=password]').type('Test@123');
    cy.get('[data-cy=login-btn]').click();
    cy.url().should('include', '/dashboard');
  });

  it('should login as admin', () => {
    cy.visit('/login');
    cy.get('[data-cy=email]').type('admin@shackles.com');
    cy.get('[data-cy=password]').type('Admin@123');
    cy.get('[data-cy=login-btn]').click();
    cy.url().should('include', '/admin');
  });
});
```

### Using in Cypress Config

```javascript
// tests/e2e/cypress.config.js
module.exports = defineConfig({
  e2e: {
    env: {
      // Verified user
      verifiedUserEmail: 'harish.test@shackles.com',
      verifiedUserPassword: 'Test@123',
      
      // Pending user
      pendingUserEmail: 'test1@example.com',
      pendingUserPassword: 'Test@123',
      
      // Admin
      adminEmail: 'admin@shackles.com',
      adminPassword: 'Admin@123',
    },
  },
});
```

Then in tests:
```javascript
cy.login(Cypress.env('verifiedUserEmail'), Cypress.env('verifiedUserPassword'));
```

---

## Environment Variables for Tests

Create `.env.test` in `backend/` directory:

```bash
# Test Environment
NODE_ENV=test
PORT=5001

# Test Database (separate from development)
MONGODB_URI=mongodb+srv://your-test-cluster.mongodb.net/shackles_test

# Test Users (for reference)
TEST_VERIFIED_USER_EMAIL=harish.test@shackles.com
TEST_VERIFIED_USER_PASSWORD=Test@123
TEST_PENDING_USER_EMAIL=test1@example.com
TEST_PENDING_USER_PASSWORD=Test@123
TEST_ADMIN_EMAIL=admin@shackles.com
TEST_ADMIN_PASSWORD=Admin@123

# JWT (same as development for consistency)
JWT_SECRET=test_jwt_secret_key_minimum_32_characters_long
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Email (can use mock in tests)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USERNAME=test@example.com
EMAIL_PASSWORD=test_password
EMAIL_FROM=test@example.com

# AWS (can use mock in tests)
AWS_ACCESS_KEY_ID=test_key
AWS_SECRET_ACCESS_KEY=test_secret
AWS_REGION=ap-south-1
AWS_S3_BUCKET_NAME=test-bucket
```

---

## Security Notes

### ⚠️ Important

1. **Never use these credentials in production**
2. **Always use separate test database**
3. **Change passwords after testing if using real email**
4. **Don't commit real AWS credentials**
5. **Use mock services for external APIs in tests**

### Test Data Isolation

- Integration tests use **MongoDB Memory Server** (isolated, auto-cleanup)
- E2E tests should use **separate test database**
- Seed script can be run multiple times (idempotent)

---

## Resetting Test Data

If test data gets corrupted or you need fresh data:

```bash
# Method 1: Re-run seed script (safe, idempotent)
cd backend
node seed-db.js

# Method 2: Drop test database and re-seed
mongo
use shackles_test
db.dropDatabase()
exit
node seed-db.js

# Method 3: Use separate test database
# Change MONGODB_URI in .env.test to point to clean database
# Then run seed-db.js with NODE_ENV=test
```

---

## Troubleshooting

### "User not found" Error

```bash
# Solution: Re-seed the database
cd backend
node seed-db.js
```

### "Invalid credentials" Error

**Check:**
1. Email is correct (case-sensitive)
2. Password is exactly `Test@123`
3. User exists in database:
   ```bash
   mongo
   use shackles_db
   db.users.find({ email: "harish.test@shackles.com" })
   ```

### "Payment already verified" Error

This is expected for HARISH. Use TEST USER 1 or TEST USER 2 for payment testing.

### "Cannot register for event - payment pending"

This is expected for TEST USER 1 and TEST USER 2. Use HARISH for event registration testing.

---

## Summary

✅ **4 Test Users Created**
- 1 Verified (HARISH - SHGN456)
- 2 Pending (TEST USER 1 - SHGN457, TEST USER 2 - SHGN458)
- 1 Admin (admin@shackles.com)

✅ **All Use Single Password**: `Test@123` (except admin: `Admin@123`)

✅ **Ready for Testing**:
- Authentication flows
- Payment workflows
- Event registration
- Admin operations
- E2E user journeys

---

**Document Created:** January 19, 2025  
**Last Updated:** January 19, 2025  
**Seed Script:** `backend/seed-db.js`  
**Status:** ✅ Ready for use
