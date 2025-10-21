const express = require('express');
const router = express.Router();
const {
  submitContactMessage,
  getAllContactMessages,
  getContactMessage,
  markAsRead,
  replyToMessage,
  updateStatus,
  deleteContactMessage,
  getContactStats
} = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/auth');
const { emailLimiter } = require('../middleware/rateLimiter');

// Public routes (with rate limiting to prevent spam)
router.post('/', emailLimiter, submitContactMessage); // 5 messages/hour

// Protected admin routes
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getContactStats);
router.get('/', getAllContactMessages);
router.get('/:id', getContactMessage);
router.put('/:id/mark-read', markAsRead);
router.put('/:id/reply', replyToMessage);
router.put('/:id/status', updateStatus);
router.delete('/:id', deleteContactMessage);

module.exports = router;
