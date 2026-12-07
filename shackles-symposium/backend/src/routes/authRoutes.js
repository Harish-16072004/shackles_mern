const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  updatePassword,
  updateProfile
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const {
  authLimiter,
  registrationLimiter,
  passwordResetLimiter
} = require('../middleware/rateLimiter');
const { uploadSingle } = require('../middleware/upload');

// Public routes with rate limiting
router.post('/register', registrationLimiter, uploadSingle('paymentScreenshot'), register); // 3 registrations/hour
router.post('/login', authLimiter, login); // 5 login attempts/15min
router.post('/forgot-password', passwordResetLimiter, forgotPassword); // 3 requests/hour
router.put('/reset-password/:resetToken', authLimiter, resetPassword); // 5 attempts/15min

// Protected routes
router.use(protect); // All routes below this are protected
router.get('/me', getMe);
router.post('/logout', logout);
router.put('/update-password', updatePassword);
router.put('/update-profile', updateProfile);

module.exports = router;
