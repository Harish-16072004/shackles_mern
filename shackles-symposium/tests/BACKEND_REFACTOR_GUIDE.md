# Backend Refactoring Guide for Integration Tests

## Quick Summary

**Time Required:** 2-4 hours  
**Difficulty:** Medium  
**Files to Modify:** 2-3 files  
**Benefit:** Enable true integration testing with real backend code

---

## Step-by-Step Refactoring

### Step 1: Create `backend/src/app.js` (Extract App from Server)

**Create new file:** `backend/src/app.js`

```javascript
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const compression = require('compression');
const { errorHandler } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

// Load env vars (but don't connect to DB yet)
dotenv.config();

const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      'http://localhost:5173',
      'http://localhost:3000',
      'http://127.0.0.1:5173'
    ];
    
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));

// Sanitize data
app.use(mongoSanitize());

// Compression
app.use(compression());

// Rate limiting
app.use('/api/', apiLimiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Mount routers
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/accommodations', require('./routes/accommodationRoutes'));

// Error handler
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// ✅ Export app WITHOUT starting server
module.exports = app;
```

---

### Step 2: Simplify `backend/src/server.js` (Just Start Server)

**Replace entire file:**

```javascript
const dotenv = require('dotenv');
const colors = require('colors');
const connectDB = require('./config/database');
const { connectRedis } = require('./config/redis');
const app = require('./app');  // ✅ Import app from app.js

// Load env vars
dotenv.config();

// ✅ Only connect to DB when starting server (not when importing)
if (process.env.NODE_ENV !== 'test') {
  connectDB();
  connectRedis().catch(err => {
    console.warn('⚠️  Redis not available - running without cache:', err.message);
  });
}

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log('\n' + '═'.repeat(70).cyan);
  console.log('  🚀 SHACKLES 25-26 BACKEND SERVER'.green.bold);
  console.log('  Department of Mechanical Engineering, ACGCET'.gray);
  console.log('═'.repeat(70).cyan + '\n');
  console.log(`  ⚡ Server:      ${`http://localhost:${PORT}`.green}`);
  console.log(`  🌍 Environment: ${process.env.NODE_ENV.yellow}`);
  console.log(`  📊 Database:    ${process.env.MONGODB_URI ? 'Connected'.green : 'Not Connected'.red}`);
  console.log(`  🔒 CORS:        ${process.env.FRONTEND_URL.cyan}`);
  console.log('\n' + '═'.repeat(70).cyan + '\n');
  console.log('  ✨ Ready to accept requests!'.cyan.bold + '\n');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`❌ Error: ${err.message}`.red);
  server.close(() => process.exit(1));
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Process terminated');
  });
});
```

---

### Step 3: Update Integration Tests (Use Real Backend)

**Update `tests/integration/__tests__/auth.test.js`:**

```javascript
const request = require('supertest');
const app = require('../../../backend/src/app');  // ✅ Import app.js
const User = require('../../../backend/src/models/User');

describe('Authentication API Tests', () => {
  
  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Test@123',
        phone: '9876543210',
        college: 'Test College',
        year: '3',
        department: 'Computer Science',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
      expect(response.body.user.email).toBe(userData.email);
      
      // ✅ Verify user was created in database
      const user = await User.findOne({ email: userData.email });
      expect(user).toBeDefined();
      expect(user.name).toBe(userData.name);
    });

    it('should not register duplicate email', async () => {
      // Create user first
      await User.create({
        name: 'Existing User',
        email: 'duplicate@example.com',
        password: 'Test@123',
        phone: '9876543210',
        college: 'Test College',
      });

      // Try to register again
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'New User',
          email: 'duplicate@example.com',
          password: 'Test@123',
          phone: '9876543210',
          college: 'Test College',
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already exists');
    });
  });

  // ... rest of tests
});
```

---

### Step 4: Verify Everything Works

**Test Commands:**

```bash
# 1. Start backend normally (should work as before)
cd backend
npm start

# 2. Run integration tests (should now test real backend)
cd tests/integration
npm test

# 3. Check coverage
npm run test:coverage
```

**Expected Output:**

```
PASS  __tests__/auth.test.js
  Authentication API Tests
    POST /api/auth/register
      ✓ should register a new user successfully (285ms)
      ✓ should not register duplicate email (156ms)
    POST /api/auth/login
      ✓ should login with valid credentials (234ms)
      ✓ should not login with invalid password (123ms)
    GET /api/auth/me
      ✓ should get current user with valid token (87ms)
      ✓ should not get user without token (45ms)

Test Suites: 1 passed, 1 total
Tests:       6 passed, 6 total
Time:        1.234 s
```

---

## Benefits After Refactoring

### Before (Current)
- ❌ Tests use mocks, don't test real code
- ❌ Can't import backend without starting server
- ❌ No database testing
- ❌ No middleware/validator testing

### After (Refactored)
- ✅ Tests use real backend code
- ✅ App can be imported without starting server
- ✅ Tests use real database (in-memory)
- ✅ Tests middleware, validators, controllers
- ✅ Catches real bugs in business logic
- ✅ True integration testing

---

## Checklist

- [ ] Create `backend/src/app.js` (extract app from server.js)
- [ ] Update `backend/src/server.js` (just start server, import app)
- [ ] Update `tests/integration/__tests__/auth.test.js` (import real app)
- [ ] Update `tests/integration/__tests__/payment.test.js` (import real app)
- [ ] Update `tests/integration/__tests__/events.test.js` (import real app)
- [ ] Test: `cd backend && npm start` (should work normally)
- [ ] Test: `cd tests/integration && npm test` (should pass)
- [ ] Update documentation to reflect real integration tests

---

## Troubleshooting

### "Cannot find module './app'"
- Make sure you created `backend/src/app.js`
- Check `server.js` has `require('./app')` not `require('./server')`

### "Database connection failed in tests"
- Make sure `setup.js` runs before tests
- Check MongoDB Memory Server is installed
- Verify `NODE_ENV=test` in test environment

### "Tests hang forever"
- Make sure you're importing `app.js` not `server.js` in tests
- Check server doesn't call `app.listen()` when imported

---

## Alternative: Keep Mock Tests

If you don't want to refactor now:

**Pros of keeping mocks:**
- ✅ No backend changes needed
- ✅ Tests run fast
- ✅ Good for catching API contract changes

**Cons:**
- ⚠️ Don't test real business logic
- ⚠️ Won't catch database issues
- ⚠️ Won't catch middleware bugs

**Recommendation:** Refactor for production, but mocks are fine for development.
