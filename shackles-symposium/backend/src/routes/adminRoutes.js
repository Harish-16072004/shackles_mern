const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  getAllRegistrations,
  getAllPayments,
  verifyPaymentManually,
  exportDataToExcel,
  exportDataToGoogleSheets,
  sendBulkEmail,
  getAnalytics,
  getPendingVerifications,
  getPendingPayments,
  verifyPayment,
  rejectPayment,
  getVerifiedPayments,
  getPaymentStats,
  getParticipantById,
  regenerateQRCode,
  getKitStats,
  sendBulkEmails,
  getEventStats,
  generateUserParticipantId
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const {
  cacheDashboardStats,
  cacheAnalytics,
  cachePaymentStats,
  cacheEventStats,
  cacheKitStats,
  cacheUserList,
  invalidateCache,
  getCacheStats,
  clearAllCache
} = require('../middleware/cache');
const {
  adminLimiter,
  exportLimiter,
  emailLimiter,
  qrLimiter
} = require('../middleware/rateLimiter');

// All routes require admin authorization
router.use(protect);
router.use(authorize('admin'));
router.use(adminLimiter); // Apply admin rate limiting (200 requests/15min)

// Cache management (admin only)
router.get('/cache/stats', getCacheStats);
router.delete('/cache/clear', clearAllCache);

// Dashboard (with caching - 2 min TTL)
router.get('/dashboard', cacheDashboardStats, getDashboardStats);
router.get('/analytics', cacheAnalytics, getAnalytics);

// User management (with caching - 2 min TTL)
router.get('/users', cacheUserList, getAllUsers);

// Registration management
router.get('/registrations', getAllRegistrations);

// Payment Verification (NEW - Direct Registration Model)
router.get('/payments/pending', getPendingPayments);
router.get('/payments/verified', getVerifiedPayments);
router.get('/payments/stats', cachePaymentStats, getPaymentStats);
router.put('/payments/:userId/verify', invalidateCache('cache:*'), verifyPayment);
router.put('/payments/:userId/reject', invalidateCache('cache:*'), rejectPayment);

// Payment Verification (OLD - Event Registration Model)
router.get('/registrations/pending-verification', getPendingVerifications);
router.put('/registrations/:id/verify', verifyPaymentManually);

// Payment management
router.get('/payments', getAllPayments);
router.post('/payments/:id/verify', verifyPaymentManually);

// Data export (with stricter rate limiting - 10/hour)
router.post('/export/excel', exportLimiter, exportDataToExcel);
router.post('/export/google-sheets', exportLimiter, exportDataToGoogleSheets);

// Communications (with email rate limiting - 5/hour)
router.post('/send-bulk-email', emailLimiter, sendBulkEmail);
router.post('/bulk-email', emailLimiter, sendBulkEmails);

// Participant management (with QR rate limiting - 20/15min)
router.get('/participant/:participantId', getParticipantById);
router.post('/participant/:participantId/regenerate-qr', qrLimiter, regenerateQRCode);

// Kit distribution stats (with caching - 3 min TTL)
router.get('/kit-stats', cacheKitStats, getKitStats);

// Event statistics (with caching - 3 min TTL)
router.get('/event-stats', cacheEventStats, getEventStats);

// Generate participant ID
router.post('/generate-participant-id/:userId', generateUserParticipantId);

module.exports = router;
