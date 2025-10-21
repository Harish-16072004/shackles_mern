const Registration = require('../models/Registration');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

/**
 * @desc    Create registration
 * @route   POST /api/v1/registrations
 * @access  Private
 */
exports.createRegistration = asyncHandler(async (req, res, next) => {
  // Check if user already has a registration
  const existingRegistration = await Registration.findOne({ user: req.user.id });
  
  if (existingRegistration) {
    return next(new ErrorResponse('You have already registered', 400));
  }

  const registration = await Registration.create({
    user: req.user.id,
    ...req.body
  });

  res.status(201).json({
    success: true,
    data: registration
  });
});

/**
 * @desc    Get user's registration
 * @route   GET /api/v1/registrations/my
 * @access  Private
 */
exports.getMyRegistration = asyncHandler(async (req, res, next) => {
  const registration = await Registration.findOne({ user: req.user.id })
    .populate('user', 'name email phone participantId paymentStatus qrCodeUrl');

  if (!registration) {
    return next(new ErrorResponse('No registration found', 404));
  }

  res.status(200).json({
    success: true,
    data: registration
  });
});

/**
 * @desc    Update registration
 * @route   PUT /api/v1/registrations/:id
 * @access  Private
 */
exports.updateRegistration = asyncHandler(async (req, res, next) => {
  let registration = await Registration.findById(req.params.id);

  if (!registration) {
    return next(new ErrorResponse('Registration not found', 404));
  }

  // Make sure user owns this registration
  if (registration.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to update this registration', 403));
  }

  registration = await Registration.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: registration
  });
});

/**
 * @desc    Upload payment proof
 * @route   POST /api/v1/registrations/payment-proof
 * @access  Private
 */
exports.uploadPaymentProof = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  if (!req.file) {
    return next(new ErrorResponse('Please upload a payment screenshot', 400));
  }

  // Update user's payment screenshot URL
  user.paymentScreenshot = req.file.location; // S3 URL from multer-s3
  user.paymentStatus = 'pending';
  await user.save();

  res.status(200).json({
    success: true,
    data: {
      paymentScreenshot: user.paymentScreenshot,
      paymentStatus: user.paymentStatus
    }
  });
});
