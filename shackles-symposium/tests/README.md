# 🧪 Test Coverage - SHACKLES Symposium

## ⚠️ Important Notice

**Integration tests are currently MOCK-BASED** due to backend architecture limitations.

- ✅ **E2E tests** - Work fully (require backend + frontend running)
- ⚠️ **Integration tests** - Use mocks (don't test real backend code)
- 🔧 **Solution** - Backend refactoring required (see `BACKEND_REFACTOR_GUIDE.md`)

**See:** 
- `INTEGRATION_TESTS_STATUS.md` - Detailed explanation
- `BACKEND_REFACTOR_GUIDE.md` - Step-by-step refactoring guide (~2-4 hours)

---

## Overview

This directory contains all automated tests for the SHACKLES Symposium application.

## Test Structure

```
tests/
├── README.md                          # This file
├── integration/                       # Backend API integration tests
│   ├── package.json
│   ├── jest.config.js
│   ├── setup.js
│   ├── helpers.js
│   └── __tests__/
│       ├── auth.test.js              # Authentication tests
│       ├── payment.test.js           # Payment workflow tests
│       └── events.test.js            # Event registration tests
├── e2e/                              # Frontend end-to-end tests
│   ├── package.json
│   ├── cypress.config.js
│   └── cypress/
│       ├── e2e/
│       │   ├── login.cy.js           # Login flow
│       │   ├── registration.cy.js    # User registration
│       │   └── payment.cy.js         # Payment upload
│       └── support/
│           ├── commands.js           # Custom commands
│           └── e2e.js                # Support file
└── TEST_CREDENTIALS.md               # Test user credentials
```

## Test User Credentials

All test users are created by running `backend/seed-db.js`:

### HARISH (Verified User - For Testing Verified Flows)
- **Email:** `harish.test@shackles.com`
- **Password:** `Test@123`
- **Participant ID:** `SHGN456`
- **Payment Status:** ✅ Verified
- **Registered Events:** ALL 11 events
- **Use For:** QR code download, event check-in, verified user features

### TEST USER 1 (Pending Payment)
- **Email:** `test1@example.com`
- **Password:** `Test@123`
- **Participant ID:** `SHGN457`
- **Payment Status:** ⏳ Pending
- **Use For:** Payment upload, pending state testing

### TEST USER 2 (Pending Payment)
- **Email:** `test2@example.com`
- **Password:** `Test@123`
- **Participant ID:** `SHGN458`
- **Payment Status:** ⏳ Pending
- **Use For:** Registration flow, event registration

### ADMIN USER
- **Email:** `admin@shackles.com`
- **Password:** `Admin@123`
- **Role:** Admin
- **Use For:** Admin dashboard, payment verification, user management

## Quick Start

### 1. Seed Test Data
```bash
cd backend
node seed-db.js
```

### 2. Run Integration Tests
```bash
cd tests/integration
npm install
npm test
```

### 3. Run E2E Tests

**Prerequisites:**
- Backend server running on `http://localhost:5000`
- Frontend server running on `http://localhost:5173`

```bash
# Start backend (Terminal 1)
cd backend
npm run dev

# Start frontend (Terminal 2)
cd frontend
npm run dev

# Run E2E tests (Terminal 3)
cd tests/e2e
npm install
npx cypress open    # Interactive mode
# OR
npx cypress run     # Headless mode
```

## Integration Tests (Jest + Supertest)

### What's Tested
- ✅ User authentication (register, login, logout)
- ✅ Payment upload and verification
- ✅ Event registration and management
- ✅ Admin operations (payment approval/rejection)
- ✅ Authorization checks (admin-only routes)

### Run Commands
```bash
cd tests/integration

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test auth.test.js

# Watch mode
npm test -- --watch

# Verbose output
npm test -- --verbose
```

### Coverage Goals
- **Statements:** 80%+
- **Branches:** 75%+
- **Functions:** 80%+
- **Lines:** 80%+

## E2E Tests (Cypress)

### What's Tested
- ✅ Complete user registration flow
- ✅ Login/logout functionality
- ✅ Payment screenshot upload
- ✅ Event browsing and registration
- ✅ Admin dashboard operations

### Run Commands
```bash
cd tests/e2e

# Interactive mode (recommended for development)
npx cypress open

# Headless mode (for CI/CD)
npx cypress run

# Specific browser
npx cypress run --browser chrome
npx cypress run --browser edge

# Specific test file
npx cypress run --spec "cypress/e2e/login.cy.js"

# With video recording
npx cypress run --record --key <your-key>
```

## Environment Variables

Integration tests use in-memory MongoDB (no .env needed).

E2E tests require:
```bash
# Backend must be running with these settings
MONGODB_URI=<your-test-database>
FRONTEND_URL=http://localhost:5173
```

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  integration:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd tests/integration && npm install
      - run: cd tests/integration && npm test

  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - name: Start backend
        run: cd backend && npm install && npm run dev &
      - name: Start frontend
        run: cd frontend && npm install && npm run dev &
      - name: Run Cypress
        run: cd tests/e2e && npm install && npx cypress run
```

## Writing New Tests

### Integration Test Template
```javascript
const request = require('supertest');
const app = require('../../../backend/src/server');
const { createUserWithToken } = require('../helpers');

describe('Your Feature', () => {
  let userToken;

  beforeEach(async () => {
    const { token } = await createUserWithToken();
    userToken = token;
  });

  it('should do something', async () => {
    const response = await request(app)
      .get('/api/your-endpoint')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(response.body.success).toBe(true);
  });
});
```

### E2E Test Template
```javascript
describe('Your Feature', () => {
  beforeEach(() => {
    cy.visit('/your-page');
  });

  it('should do something', () => {
    cy.get('[data-cy=button]').click();
    cy.url().should('include', '/success');
  });
});
```

## Troubleshooting

### "Cannot connect to test database"
```bash
# Install dependencies
cd tests/integration
npm install mongodb-memory-server --save-dev
```

### "Cypress cannot find Chrome"
```bash
# List available browsers
npx cypress info

# Use different browser
npx cypress run --browser electron
```

### "Test user not found"
```bash
# Re-seed the database
cd backend
node seed-db.js
```

### "Port already in use"
```bash
# Kill process on port 5000 (backend)
npx kill-port 5000

# Kill process on port 5173 (frontend)
npx kill-port 5173
```

## Best Practices

1. **Always seed data before testing**
   ```bash
   cd backend && node seed-db.js
   ```

2. **Use test-specific data**
   - Don't use production data in tests
   - Use the seeded test users (HARISH, test1@example.com, etc.)

3. **Clean up after tests**
   - Integration tests auto-cleanup (MongoDB Memory Server)
   - E2E tests should reset state between runs

4. **Mock external services**
   - Email sending (use test mode)
   - AWS S3 uploads (use mocks in tests)
   - Payment gateways (N/A - manual UPI)

5. **Write descriptive test names**
   ```javascript
   // Good
   it('should reject payment when screenshot is missing', () => {});
   
   // Bad
   it('test payment', () => {});
   ```

## Test Coverage Report

After running integration tests with coverage:

```bash
cd tests/integration
npm run test:coverage

# View HTML report
start coverage/lcov-report/index.html  # Windows
open coverage/lcov-report/index.html   # Mac/Linux
```

## Next Steps

1. ✅ Seed test data: `cd backend && node seed-db.js`
2. ✅ Install integration test dependencies: `cd tests/integration && npm install`
3. ✅ Run integration tests: `npm test`
4. ✅ Start servers (backend + frontend)
5. ✅ Install E2E test dependencies: `cd tests/e2e && npm install`
6. ✅ Run E2E tests: `npx cypress open`

---

**Status:** ✅ Test infrastructure ready  
**Last Updated:** January 19, 2025  
**Test Users:** 4 (HARISH + 3 test users)  
**Integration Tests:** 3 files (auth, payment, events)  
**E2E Tests:** 3 files (login, registration, payment)
