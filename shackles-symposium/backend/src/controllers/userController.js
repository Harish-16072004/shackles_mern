const User = require('../models/User');
const EventRegistration = require('../models/EventRegistration');
const Payment = require('../models/Payment');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const QRCode = require('qrcode');

/**
 * @desc    Get user profile
 * @route   GET /api/v1/users/profile
 * @access  Private
 */
exports.getUserProfile = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id)
    .select('-password')
    .populate('workshopPreferences', 'name category');

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

/**
 * @desc    Update user profile
 * @route   PUT /api/v1/users/profile
 * @access  Private
 */
exports.updateUserProfile = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    phone: req.body.phone,
    college: req.body.college,
    department: req.body.department,
    year: req.body.year
  };

  // Remove undefined fields
  Object.keys(fieldsToUpdate).forEach(key => 
    fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
  );

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true
  }).select('-password');

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

/**
 * @desc    Get user QR code
 * @route   GET /api/v1/users/qr-code
 * @access  Private
 */
exports.getQRCode = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  if (!user.qrCodeUrl) {
    return next(new ErrorResponse('QR code not generated yet. Please wait for payment verification.', 404));
  }

  // Generate QR code data URL
  const qrData = {
    participantId: user.participantId,
    name: user.name,
    email: user.email,
    registrationType: user.registrationType
  };

  try {
    const qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 2
    });

    res.status(200).json({
      success: true,
      data: {
        qrCodeUrl: user.qrCodeUrl,
        qrCodeDataUrl,
        participantId: user.participantId
      }
    });
  } catch (err) {
    return next(new ErrorResponse('Error generating QR code', 500));
  }
});

/**
 * @desc    Download user QR code as image
 * @route   GET /api/v1/users/qr-code/download
 * @access  Private
 */
exports.downloadQRCode = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  if (!user.qrCodeUrl) {
    return next(new ErrorResponse('QR code not generated yet. Please wait for payment verification.', 404));
  }

  const qrData = {
    participantId: user.participantId,
    name: user.name,
    email: user.email,
    registrationType: user.registrationType
  };

  try {
    const qrCodeBuffer = await QRCode.toBuffer(JSON.stringify(qrData), {
      errorCorrectionLevel: 'H',
      type: 'png',
      width: 600,
      margin: 2
    });

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="${user.participantId}-qrcode.png"`);
    res.send(qrCodeBuffer);
  } catch (err) {
    return next(new ErrorResponse('Error generating QR code', 500));
  }
});

/**
 * @desc    Get user's event registrations
 * @route   GET /api/v1/users/event-registrations
 * @access  Private
 */
exports.getUserEventRegistrations = asyncHandler(async (req, res, next) => {
  const eventRegistrations = await EventRegistration.find({ user: req.user.id })
    .populate('event', 'name category date time venue')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: eventRegistrations.length,
    data: eventRegistrations
  });
});

/**
 * @desc    Get user's payment status
 * @route   GET /api/v1/users/payment-status
 * @access  Private
 */
exports.getPaymentStatus = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('paymentStatus paymentScreenshot participantId qrCodeUrl');

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  res.status(200).json({
    success: true,
    data: {
      paymentStatus: user.paymentStatus,
      hasPaymentScreenshot: !!user.paymentScreenshot,
      participantId: user.participantId,
      hasQRCode: !!user.qrCodeUrl
    }
  });
});

/**
 * @desc    Get user statistics
 * @route   GET /api/v1/users/stats
 * @access  Private
 */
exports.getUserStats = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  
  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  const eventRegistrations = await EventRegistration.countDocuments({ user: req.user.id });
  const attendedEvents = await EventRegistration.countDocuments({ 
    user: req.user.id, 
    attended: true 
  });

  res.status(200).json({
    success: true,
    data: {
      registrationType: user.registrationType,
      paymentStatus: user.paymentStatus,
      totalEventsRegistered: eventRegistrations,
      eventsAttended: attendedEvents,
      workshopsSelected: user.workshopPreferences?.length || 0,
      participantId: user.participantId
    }
  });
});

/**
 * @desc    Get all users (Admin)
 * @route   GET /api/v1/users
 * @access  Private/Admin
 */
exports.getUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find().select('-password');
  res.status(200).json({ success: true, count: users.length, data: users });
});

/**
 * @desc    Get single user (Admin)
 * @route   GET /api/v1/users/:id
 * @access  Private/Admin
 */
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, data: user });
});

/**
 * @desc    Update user (Admin)
 * @route   PUT /api/v1/users/:id
 * @access  Private/Admin
 */
exports.updateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).select('-password');
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, data: user });
});

/**
 * @desc    Delete user (Admin)
 * @route   DELETE /api/v1/users/:id
 * @access  Private/Admin
 */
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorResponse('User not found', 404));
  await user.deleteOne();
  res.status(200).json({ success: true, data: {} });
});

/**
 * @desc    Get user registrations (Admin)
 * @route   GET /api/v1/users/:id/registrations
 * @access  Private/Admin
 */
exports.getUserRegistrations = asyncHandler(async (req, res, next) => {
  const registrations = await EventRegistration.find({ user: req.params.id })
    .populate('event', 'name category');
  res.status(200).json({ success: true, count: registrations.length, data: registrations });
});

/**
 * @desc    Get user payments (Admin)
 * @route   GET /api/v1/users/:id/payments
 * @access  Private/Admin
 */
exports.getUserPayments = asyncHandler(async (req, res, next) => {
  const payments = await Payment.find({ user: req.params.id });
  res.status(200).json({ success: true, count: payments.length, data: payments });
});

