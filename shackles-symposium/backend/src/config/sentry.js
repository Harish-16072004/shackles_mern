/**
 * Sentry Error Tracking Configuration
 * Captures and reports errors to Sentry for monitoring
 */

const Sentry = require('@sentry/node');
const { ProfilingIntegration } = require('@sentry/profiling-node');

/**
 * Initialize Sentry
 * @param {Object} app - Express app instance
 */
const initSentry = (app) => {
  // Only initialize if DSN is provided
  if (!process.env.SENTRY_DSN) {
    console.warn('⚠️  Sentry DSN not configured - Error tracking disabled');
    console.warn('   Set SENTRY_DSN environment variable to enable Sentry');
    return null;
  }

  const sentryConfig = {
    dsn: process.env.SENTRY_DSN,
    
    // Set environment (production, development, staging)
    environment: process.env.NODE_ENV || 'development',
    
    // Release version (use git commit hash or package version)
    release: process.env.npm_package_version || '2.0.0',
    
    // Sample rate for transactions (0.0 to 1.0)
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    
    // Sample rate for profiling (0.0 to 1.0)
    profilesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    
    // Integrations
    integrations: [
      // Enable HTTP integration
      new Sentry.Integrations.Http({ tracing: true }),
      
      // Enable Express integration
      new Sentry.Integrations.Express({ app }),
      
      // Enable Profiling
      new ProfilingIntegration(),
    ],
    
    // Ignore specific errors
    ignoreErrors: [
      // Network errors
      'ECONNRESET',
      'ENOTFOUND',
      'ECONNREFUSED',
      'ETIMEDOUT',
      
      // Rate limiting
      'Too Many Requests',
      
      // Validation errors (these are expected user errors)
      'ValidationError',
      
      // JWT errors (expected auth failures)
      'JsonWebTokenError',
      'TokenExpiredError',
    ],
    
    // Filter sensitive data
    beforeSend(event, hint) {
      // Don't send errors in development (optional)
      if (process.env.NODE_ENV === 'development' && process.env.SENTRY_DEV !== 'true') {
        return null;
      }
      
      // Remove sensitive data from request body
      if (event.request && event.request.data) {
        const sensitiveFields = ['password', 'token', 'secret', 'apiKey', 'creditCard'];
        sensitiveFields.forEach(field => {
          if (event.request.data[field]) {
            event.request.data[field] = '[Filtered]';
          }
        });
      }
      
      // Remove sensitive headers
      if (event.request && event.request.headers) {
        const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key'];
        sensitiveHeaders.forEach(header => {
          if (event.request.headers[header]) {
            event.request.headers[header] = '[Filtered]';
          }
        });
      }
      
      return event;
    },
    
    // Add user context
    beforeBreadcrumb(breadcrumb, hint) {
      // Filter out sensitive breadcrumbs
      if (breadcrumb.category === 'console' && breadcrumb.message) {
        const sensitivePatterns = /password|token|secret|key/i;
        if (sensitivePatterns.test(breadcrumb.message)) {
          return null;
        }
      }
      
      return breadcrumb;
    },
  };

  // Initialize Sentry
  Sentry.init(sentryConfig);

  console.log('✅ Sentry initialized successfully');
  console.log(`   Environment: ${sentryConfig.environment}`);
  console.log(`   Release: ${sentryConfig.release}`);
  console.log(`   Traces Sample Rate: ${sentryConfig.tracesSampleRate * 100}%`);

  return Sentry;
};

/**
 * Request handler middleware
 * Must be the first middleware
 */
const requestHandler = () => {
  if (!process.env.SENTRY_DSN) {
    return (req, res, next) => next();
  }
  return Sentry.Handlers.requestHandler();
};

/**
 * Tracing middleware
 * Adds transaction tracing
 */
const tracingHandler = () => {
  if (!process.env.SENTRY_DSN) {
    return (req, res, next) => next();
  }
  return Sentry.Handlers.tracingHandler();
};

/**
 * Error handler middleware
 * Must be after all controllers and before other error handlers
 */
const errorHandler = () => {
  if (!process.env.SENTRY_DSN) {
    return (err, req, res, next) => next(err);
  }
  return Sentry.Handlers.errorHandler({
    shouldHandleError(error) {
      // Capture all errors with status code >= 500
      if (error.statusCode >= 500) {
        return true;
      }
      
      // Capture specific error types
      const captureTypes = ['DatabaseError', 'MongoError', 'CastError'];
      if (captureTypes.includes(error.name)) {
        return true;
      }
      
      return false;
    },
  });
};

/**
 * Capture exception manually
 * @param {Error} error - Error object
 * @param {Object} context - Additional context
 */
const captureException = (error, context = {}) => {
  if (!process.env.SENTRY_DSN) {
    return;
  }
  
  Sentry.captureException(error, {
    tags: context.tags || {},
    extra: context.extra || {},
    user: context.user || null,
    level: context.level || 'error',
  });
};

/**
 * Capture message manually
 * @param {String} message - Message to capture
 * @param {String} level - Severity level
 * @param {Object} context - Additional context
 */
const captureMessage = (message, level = 'info', context = {}) => {
  if (!process.env.SENTRY_DSN) {
    return;
  }
  
  Sentry.captureMessage(message, {
    level,
    tags: context.tags || {},
    extra: context.extra || {},
    user: context.user || null,
  });
};

/**
 * Set user context
 * @param {Object} user - User object
 */
const setUser = (user) => {
  if (!process.env.SENTRY_DSN || !user) {
    return;
  }
  
  Sentry.setUser({
    id: user._id || user.id,
    email: user.email,
    username: user.name,
    participantId: user.participantId,
  });
};

/**
 * Add breadcrumb
 * @param {Object} breadcrumb - Breadcrumb data
 */
const addBreadcrumb = (breadcrumb) => {
  if (!process.env.SENTRY_DSN) {
    return;
  }
  
  Sentry.addBreadcrumb(breadcrumb);
};

/**
 * Start transaction
 * @param {Object} context - Transaction context
 * @returns {Transaction} Transaction object
 */
const startTransaction = (context) => {
  if (!process.env.SENTRY_DSN) {
    return {
      finish: () => {},
      setStatus: () => {},
      setData: () => {},
    };
  }
  
  return Sentry.startTransaction(context);
};

module.exports = {
  initSentry,
  requestHandler,
  tracingHandler,
  errorHandler,
  captureException,
  captureMessage,
  setUser,
  addBreadcrumb,
  startTransaction,
  Sentry,
};
