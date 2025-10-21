const logger = require('../config/logger');
const { captureException } = require('../config/sentry');

/**
 * Enhanced Error Handler Middleware
 * Integrates with Winston logging and Sentry error tracking
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // Generate unique error ID for tracking
  const errorId = `ERR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    error.message = message;
    error.statusCode = 404;
    error.name = 'NotFoundError';
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    const message = field 
      ? `Duplicate value for field: ${field}` 
      : 'Duplicate field value entered';
    error.message = message;
    error.statusCode = 400;
    error.name = 'DuplicateKeyError';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error.message = message;
    error.statusCode = 400;
    error.name = 'ValidationError';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.message = 'Invalid token. Please log in again.';
    error.statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    error.message = 'Your token has expired. Please log in again.';
    error.statusCode = 401;
  }

  // Multer file upload errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      error.message = 'File size too large. Maximum size is 10MB.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      error.message = 'Unexpected file field.';
    } else {
      error.message = 'File upload error.';
    }
    error.statusCode = 400;
  }

  // Create error log object
  const errorLog = {
    errorId,
    name: error.name || 'Error',
    message: error.message,
    statusCode: error.statusCode,
    path: req.path,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    userId: req.user?.id,
    participantId: req.user?.participantId,
    timestamp: new Date().toISOString(),
  };

  // Add stack trace for server errors
  if (error.statusCode >= 500) {
    errorLog.stack = err.stack;
  }

  // Log error based on severity
  if (error.statusCode >= 500) {
    // Server errors - log as error
    logger.error(`${error.name}: ${error.message}`, errorLog);
    
    // Send to Sentry for critical errors
    captureException(err, {
      tags: {
        errorId,
        statusCode: error.statusCode,
        path: req.path,
        method: req.method,
      },
      extra: errorLog,
      user: req.user ? {
        id: req.user.id,
        email: req.user.email,
        participantId: req.user.participantId,
      } : null,
    });
  } else if (error.statusCode >= 400) {
    // Client errors - log as warning
    logger.warn(`${error.name}: ${error.message}`, errorLog);
  }

  // Send response
  const response = {
    success: false,
    error: error.message || 'Server Error',
    errorId,
  };

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    response.details = errorLog;
  }

  res.status(error.statusCode).json(response);
};

/**
 * 404 Not Found Handler
 * Handles routes that don't exist
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  error.name = 'NotFoundError';
  
  logger.warn('404 Not Found', {
    path: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  
  next(error);
};

module.exports = { errorHandler, notFoundHandler };
