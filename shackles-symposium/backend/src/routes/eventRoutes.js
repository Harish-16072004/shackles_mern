const express = require('express');
const router = express.Router();
const {
  getAllEvents: getEvents,
  getSingleEvent: getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventsByCategory,
  getEventRegistrations
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');
const { cacheEvents, invalidateCache } = require('../middleware/cache');

// Public routes (with caching)
router.get('/', cacheEvents, getEvents);
router.get('/category/:category', cacheEvents, getEventsByCategory);
router.get('/:id', getEvent);

// Protected admin routes (invalidate cache on write operations)
router.post('/', protect, authorize('admin'), invalidateCache('cache:events:*'), createEvent);
router.put('/:id', protect, authorize('admin'), invalidateCache('cache:events:*'), updateEvent);
router.delete('/:id', protect, authorize('admin'), invalidateCache('cache:events:*'), deleteEvent);
router.get('/:id/registrations', protect, authorize('admin'), getEventRegistrations);

module.exports = router;
