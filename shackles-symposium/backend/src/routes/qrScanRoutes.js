/**
 * QR Scan Routes
 * Routes for QR code scanning, attendance, and kit distribution
 */

const express = require('express');
const router = express.Router();
const {
  scanQRCode,
  checkInParticipant,
  issueKit,
  scanAndCheckIn,
  getKitStatus,
  getAttendanceHistory,
  getKitStats
} = require('../controllers/qrScanController');
const { protect, authorize } = require('../middleware/auth');
const { qrLimiter } = require('../middleware/rateLimiter');

// All routes require authentication
router.use(protect);

// QR Scanning and Validation (with rate limiting - 20/15min)
router.post('/scan-qr', authorize('admin', 'coordinator'), qrLimiter, scanQRCode);

// Check-in after QR validation
router.post('/check-in', authorize('admin', 'coordinator'), checkInParticipant);

// Kit distribution
router.post('/issue-kit', authorize('admin', 'coordinator'), issueKit);

// Combined: Scan + Check-in (+ optional Kit)
router.post('/scan-and-checkin', authorize('admin', 'coordinator'), scanAndCheckIn);

// Get kit distribution status
router.get('/kit-status/:participantId', authorize('admin', 'coordinator'), getKitStatus);

// Get kit distribution statistics
router.get('/kit-stats', authorize('admin', 'coordinator'), getKitStats);

// Get attendance history
router.get('/history/:participantId', authorize('admin', 'coordinator'), getAttendanceHistory);

module.exports = router;
