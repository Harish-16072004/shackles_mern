const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

// ============================================================================
// NOTE: This application uses MANUAL UPI PAYMENT VERIFICATION ONLY
// ============================================================================
// All payment verification is handled through Admin routes:
// - /api/v1/admin/payments/pending (get pending payments)
// - /api/v1/admin/payments/:userId/verify (verify payment)
// - /api/v1/admin/payments/:userId/reject (reject payment)
//
// Payment Flow:
// 1. User registers and pays via UPI by scanning QR code
// 2. User uploads payment screenshot and transaction ID
// 3. Admin manually verifies the payment through admin dashboard
// 4. Upon verification, user receives QR code for event entry
//
// No payment gateway integration (Razorpay, Stripe, etc.) is used
// ============================================================================

module.exports = router;

