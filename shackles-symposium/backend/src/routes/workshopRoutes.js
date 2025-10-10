const express = require('express');
const router = express.Router();
const {
  getWorkshops,
  getWorkshop,
  createWorkshop,
  updateWorkshop,
  deleteWorkshop,
  getWorkshopRegistrations,
  registerWorkshop
} = require('../controllers/workshopController');
const { protect, authorize } = require('../middleware/auth');
const { cacheWorkshops, invalidateCache } = require('../middleware/cache');

// Public routes (with caching)
router.get('/', cacheWorkshops, getWorkshops);
router.get('/:id', getWorkshop);

// Protected user routes
router.post('/:id/register', protect, registerWorkshop);

// Protected admin routes (invalidate cache on write operations)
router.post('/', protect, authorize('admin'), invalidateCache('cache:workshops:*'), createWorkshop);
router.put('/:id', protect, authorize('admin'), invalidateCache('cache:workshops:*'), updateWorkshop);
router.delete('/:id', protect, authorize('admin'), invalidateCache('cache:workshops:*'), deleteWorkshop);
router.get('/:id/registrations', protect, authorize('admin'), getWorkshopRegistrations);

module.exports = router;
