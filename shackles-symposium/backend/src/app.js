const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const compression = require('compression');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const logger = require('./config/logger');
const { initSentry, requestHandler, tracingHandler, errorHandler: sentryErrorHandler } = require('./config/sentry');

// Load env vars (but don't connect to DB yet)
dotenv.config();

const app = express();

// ==================== SENTRY ERROR TRACKING ====================
// Initialize Sentry - must be FIRST middleware
initSentry(app);

// Sentry request tracking - must be FIRST app middleware
app.use(requestHandler());

// Sentry tracing middleware - must be after requestHandler
app.use(tracingHandler());

// Trust proxy - Required when behind Nginx reverse proxy
app.set('trust proxy', 1);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// ==================== LOGGING (WINSTON + MORGAN) ====================
// HTTP request logging - logs to winston (http-%DATE%.log)
app.use(morgan('combined', { stream: logger.stream }));

// Log all requests with custom logger
app.use((req, res, next) => {
  logger.logRequest(req, `${req.method} ${req.path}`);
  next();
});

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Enable CORS with explicit configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:3003',
      'http://localhost:5173',
      process.env.FRONTEND_URL
    ].filter(Boolean);
    
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('❌ CORS blocked origin:', origin);
      callback(null, true); // Allow anyway for development
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['set-cookie'],
  preflightContinue: false,
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

// Handle preflight for all routes
app.options('*', cors(corsOptions));

// Sanitize data
app.use(mongoSanitize());

// Compress responses
app.use(compression());

// Apply rate limiting to API routes
app.use('/api/', apiLimiter);

// ==================== API DOCUMENTATION (SWAGGER UI) ====================
// Serve interactive API documentation at /api-docs
try {
  const { swaggerUi, swaggerDocument, options } = require('./config/swagger');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, options));
  console.log('✅ Swagger UI loaded at /api-docs');
} catch (err) {
  console.warn('⚠️  Swagger UI not loaded:', err.message);
}

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SHACKLES Backend API is running!',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// API Routes
// Note: Some routes may need controller implementation
try {
  app.use('/api/v1/auth', require('./routes/authRoutes'));
} catch (err) {
  console.warn('⚠️  Auth routes not loaded:', err.message);
}
try {
  app.use('/api/v1/users', require('./routes/userRoutes'));
} catch (err) {
  console.warn('⚠️  User routes not loaded:', err.message);
}
try {
  app.use('/api/v1/events', require('./routes/eventRoutes'));
} catch (err) {
  console.warn('⚠️  Event routes not loaded:', err.message);
}
try {
  app.use('/api/v1/event-registrations', require('./routes/eventRegistrationRoutes'));
} catch (err) {
  console.warn('⚠️  Event registration routes not loaded:', err.message);
}
try {
  app.use('/api/v1/workshops', require('./routes/workshopRoutes'));
} catch (err) {
  console.warn('⚠️  Workshop routes not loaded:', err.message);
}
try {
  app.use('/api/v1/registrations', require('./routes/registrationRoutes'));
} catch (err) {
  console.warn('⚠️  Registration routes not loaded:', err.message);
}
try {
  app.use('/api/v1/payments', require('./routes/paymentRoutes'));
} catch (err) {
  console.warn('⚠️  Payment routes not loaded:', err.message);
}
try {
  app.use('/api/v1/admin', require('./routes/adminRoutes'));
} catch (err) {
  console.warn('⚠️  Admin routes not loaded:', err.message);
}
try {
  app.use('/api/v1/attendance', require('./routes/attendanceRoutes'));
} catch (err) {
  console.warn('⚠️  Attendance routes not loaded:', err.message);
}
try {
  app.use('/api/v1/qr-scan', require('./routes/qrScanRoutes'));
} catch (err) {
  console.warn('⚠️  QR scan routes not loaded:', err.message);
}
try {
  app.use('/api/v1/accommodation', require('./routes/accommodationRoutes'));
} catch (err) {
  console.warn('⚠️  Accommodation routes not loaded:', err.message);
}
try {
  app.use('/api/v1/contact', require('./routes/contactRoutes'));
} catch (err) {
  console.warn('⚠️  Contact routes not loaded:', err.message);
}

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to SHACKLES 25-26 API',
    version: '2.0.0',
    documentation: {
      interactive: `${req.protocol}://${req.get('host')}/api-docs`,
      openapi: `${req.protocol}://${req.get('host')}/api-docs/openapi.yaml`
    },
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      events: '/api/v1/events',
      workshops: '/api/v1/workshops',
      registrations: '/api/v1/registrations',
      payments: '/api/v1/payments',
      admin: '/api/v1/admin',
      attendance: '/api/v1/attendance',
      qrScan: '/api/v1/qr-scan',
      accommodation: '/api/v1/accommodation',
      contact: '/api/v1/contact'
    }
  });
});

// ==================== ERROR HANDLING ====================
// Sentry error handler - must be BEFORE custom error handlers
app.use(sentryErrorHandler());

// 404 handler
app.use(notFoundHandler);

// Custom error handler (must be last middleware)
app.use(errorHandler);

// ✅ Export app WITHOUT starting server
module.exports = app;
