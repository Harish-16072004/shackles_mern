const express = require('express');
const router = express.Router();
const {
  createAccommodation,
  getAllAccommodations,
  getAccommodationById,
  getMyAccommodations,
  updateAccommodation,
  deleteAccommodation,
  getAccommodationStats,
  confirmAccommodation,
  cancelAccommodation,
  checkInAccommodation,
  checkOutAccommodation
} = require('../controllers/accommodationController');

const { protect, authorize } = require('../middleware/auth');

// Public routes (none for accommodation)

// Protected routes
router.use(protect);

// User routes
router.post('/', createAccommodation);
router.get('/my-requests', getMyAccommodations);
router.get('/:id', getAccommodationById);
router.put('/:id/cancel', cancelAccommodation);

// Admin routes
router.get('/admin/all', authorize('admin'), getAllAccommodations);
router.get('/admin/stats', authorize('admin'), getAccommodationStats);
router.put('/:id', authorize('admin'), updateAccommodation);
router.put('/:id/confirm', authorize('admin'), confirmAccommodation);
router.put('/:id/checkin', authorize('admin'), checkInAccommodation);
router.put('/:id/checkout', authorize('admin'), checkOutAccommodation);
router.delete('/:id', authorize('admin'), deleteAccommodation);

module.exports = router;
