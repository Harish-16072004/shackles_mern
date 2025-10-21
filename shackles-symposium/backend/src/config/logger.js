/**
 * Winston Logger Configuration
 * Structured logging with multiple transports and log levels
 */

const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path = require('path');

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each level
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
};

// Tell winston about the colors
winston.addColors(colors);

// Determine the log level based on environment
const level = () => {
  const env = process.env.NODE_ENV || 'development';
  const isDevelopment = env === 'development';
  return isDevelopment ? 'debug' : 'info';
};

// Define log format
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Console format for development (colored and pretty)
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf((info) => {
    const { timestamp, level, message, ...meta } = info;
    
    // Handle error objects
    if (info.stack) {
      return `${timestamp} [${level}]: ${message}\n${info.stack}`;
    }
    
    // Handle metadata
    const metaStr = Object.keys(meta).length > 0 ? `\n${JSON.stringify(meta, null, 2)}` : '';
    return `${timestamp} [${level}]: ${message}${metaStr}`;
  })
);

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../../logs');
const fs = require('fs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define transports
const transports = [
  // Console transport (development)
  new winston.transports.Console({
    format: consoleFormat,
    level: level(),
  }),

  // Error log file (all errors)
  new DailyRotateFile({
    filename: path.join(logsDir, 'error-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    level: 'error',
    format: format,
    maxSize: '20m',
    maxFiles: '14d', // Keep logs for 14 days
    zippedArchive: true,
  }),

  // Combined log file (all levels)
  new DailyRotateFile({
    filename: path.join(logsDir, 'combined-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    format: format,
    maxSize: '20m',
    maxFiles: '14d',
    zippedArchive: true,
  }),

  // HTTP requests log
  new DailyRotateFile({
    filename: path.join(logsDir, 'http-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    level: 'http',
    format: format,
    maxSize: '20m',
    maxFiles: '7d', // Keep HTTP logs for 7 days
    zippedArchive: true,
  }),
];

// Create the logger
const logger = winston.createLogger({
  level: level(),
  levels,
  format,
  transports,
  // Don't exit on handled exceptions
  exitOnError: false,
  // Handle uncaught exceptions
  exceptionHandlers: [
    new DailyRotateFile({
      filename: path.join(logsDir, 'exceptions-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '14d',
      zippedArchive: true,
    }),
  ],
  // Handle unhandled promise rejections
  rejectionHandlers: [
    new DailyRotateFile({
      filename: path.join(logsDir, 'rejections-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '14d',
      zippedArchive: true,
    }),
  ],
});

// Create a stream object for Morgan HTTP logger
logger.stream = {
  write: (message) => {
    // Remove trailing newline
    logger.http(message.trim());
  },
};

// Add helpful methods
logger.logRequest = (req, message = 'Incoming request') => {
  logger.http(message, {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
};

logger.logError = (error, req = null) => {
  const errorLog = {
    message: error.message,
    stack: error.stack,
    name: error.name,
  };

  if (req) {
    errorLog.request = {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: req.user?.id,
    };
  }

  logger.error('Error occurred', errorLog);
};

logger.logDatabaseQuery = (query, duration) => {
  logger.debug('Database query', {
    query,
    duration: `${duration}ms`,
  });
};

logger.logPaymentVerification = (userId, participantId, action) => {
  logger.info('Payment verification', {
    userId,
    participantId,
    action,
    timestamp: new Date().toISOString(),
  });
};

logger.logEmailSent = (to, subject, status) => {
  logger.info('Email sent', {
    to,
    subject,
    status,
    timestamp: new Date().toISOString(),
  });
};

logger.logAuth = (action, userId, email, success) => {
  logger.info('Authentication event', {
    action,
    userId,
    email,
    success,
    timestamp: new Date().toISOString(),
  });
};

logger.logCacheOperation = (operation, key, hit) => {
  logger.debug('Cache operation', {
    operation,
    key,
    hit,
    timestamp: new Date().toISOString(),
  });
};

// Log when logger is initialized
logger.info('Winston logger initialized', {
  environment: process.env.NODE_ENV,
  logLevel: level(),
  logsDirectory: logsDir,
});

module.exports = logger;
