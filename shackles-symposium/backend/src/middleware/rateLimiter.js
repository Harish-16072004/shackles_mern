const rateLimit = require('express-rate-limit');

/**
 * Rate Limiting Middleware for API Security
 * Prevents abuse, brute force attacks, and spam
 */

// ===== GENERAL API RATE LIMITER =====
// Applied to all /api/ routes
// 100 requests per 15 minutes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true, // Return rate limit info in headers
  legacyHeaders: false,
  // Skip successful requests from count (optional)
  skipSuccessfulRequests: false,
  // Skip failed requests from count (optional)
  skipFailedRequests: false,
});

// ===== AUTHENTICATION RATE LIMITER =====
// Applied to login, register, password reset
// 5 attempts per 15 minutes (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts only
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  skipFailedRequests: false, // Count failed attempts to prevent brute force
});

// ===== REGISTRATION RATE LIMITER =====
// Applied to user registration endpoint
// 3 registrations per hour (prevent spam accounts)
const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 registrations per hour per IP
  message: {
    success: false,
    message: 'Too many registration attempts from this IP. Please try again after 1 hour.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ===== FILE UPLOAD RATE LIMITER =====
// Applied to payment screenshot uploads
// 10 uploads per hour (prevent abuse)
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 file uploads per hour
  message: {
    success: false,
    message: 'Too many file uploads from this IP. Please try again after 1 hour.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ===== PASSWORD RESET RATE LIMITER =====
// Applied to forgot password endpoint
// 3 requests per hour (prevent email spam)
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 password reset requests per hour
  message: {
    success: false,
    message: 'Too many password reset requests. Please try again after 1 hour.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ===== EMAIL SENDING RATE LIMITER =====
// Applied to contact form, bulk email endpoints
// 5 emails per hour (prevent spam)
const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 emails per hour
  message: {
    success: false,
    message: 'Too many email requests from this IP. Please try again after 1 hour.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ===== ADMIN RATE LIMITER =====
// Applied to admin endpoints
// 200 requests per 15 minutes (higher limit for admins)
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Higher limit for admin operations
  message: {
    success: false,
    message: 'Too many admin requests from this IP. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ===== DATA EXPORT RATE LIMITER =====
// Applied to export endpoints (Excel, CSV, Google Sheets)
// 10 exports per hour (prevent abuse of resource-intensive operations)
const exportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 exports per hour
  message: {
    success: false,
    message: 'Too many export requests. Please try again after 1 hour.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ===== QR CODE RATE LIMITER =====
// Applied to QR code generation/download endpoints
// 20 requests per 15 minutes
const qrLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 QR operations per 15 minutes
  message: {
    success: false,
    message: 'Too many QR code requests. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ===== STRICT RATE LIMITER =====
// For critical endpoints that need very strict limits
// 2 requests per 10 minutes
const strictLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 2, // Only 2 requests
  message: {
    success: false,
    message: 'Rate limit exceeded. Please try again after 10 minutes.',
    retryAfter: '10 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  apiLimiter,              // General API (100/15min)
  authLimiter,             // Login/Auth (5/15min)
  registrationLimiter,     // Registration (3/hour)
  uploadLimiter,           // File uploads (10/hour)
  passwordResetLimiter,    // Password reset (3/hour)
  emailLimiter,            // Email sending (5/hour)
  adminLimiter,            // Admin operations (200/15min)
  exportLimiter,           // Data export (10/hour)
  qrLimiter,               // QR operations (20/15min)
  strictLimiter            // Critical endpoints (2/10min)
};

