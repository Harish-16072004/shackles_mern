const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  submitContactForm,
  getAllContactMessages,
  getContactMessage,
  updateContactMessage,
  deleteContactMessage,
  getContactStats,
} = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/auth');

// Validation middleware
const contactValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[+]?[\d\s-()]+$/)
    .withMessage('Please provide a valid phone number'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Subject must be between 5 and 200 characters'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters'),
];

// Public route - Submit contact form
router.post('/', contactValidation, submitContactForm);

// Admin routes - Protected
router.get('/stats', protect, authorize('admin'), getContactStats);
router.get('/', protect, authorize('admin'), getAllContactMessages);
router.get('/:id', protect, authorize('admin'), getContactMessage);
router.put('/:id', protect, authorize('admin'), updateContactMessage);
router.delete('/:id', protect, authorize('admin'), deleteContactMessage);

module.exports = router;
