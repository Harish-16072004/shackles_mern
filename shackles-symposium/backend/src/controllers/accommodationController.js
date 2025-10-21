/**
 * Accommodation Controller
 * Handles all accommodation-related operations
 */

const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');
const Accommodation = require('../models/Accommodation');
const User = require('../models/User');

/**
 * @desc    Create new accommodation request
 * @route   POST /api/v1/accommodation
 * @access  Private (User)
 */
exports.createAccommodation = asyncHandler(async (req, res, next) => {
  const {
    checkInDate,
    checkOutDate,
    requestedDates,
    gender,
    specialRequirements,
    medicalConditions,
    emergencyContact
  } = req.body;

  // Check if user already has an active accommodation request
  const existingRequest = await Accommodation.findOne({
    user: req.user._id,
    status: { $in: ['requested', 'confirmed', 'checked-in'] }
  });

  if (existingRequest) {
    return next(new ErrorResponse('You already have an active accommodation request', 400));
  }

  // Get user details
  const user = await User.findById(req.user._id);

  // Create accommodation request
  const accommodation = await Accommodation.create({
    user: req.user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    college: user.college,
    participantId: user.participantId,
    checkInDate,
    checkOutDate,
    requestedDates: requestedDates || [],
    gender: gender || user.gender,
    specialRequirements,
    medicalConditions,
    emergencyContact
  });

  res.status(201).json({
    success: true,
    message: 'Accommodation request submitted successfully',
    data: accommodation
  });
});

/**
 * @desc    Get all accommodation requests (Admin)
 * @route   GET /api/v1/accommodation/admin/all
 * @access  Private (Admin)
 */
exports.getAllAccommodations = asyncHandler(async (req, res, next) => {
  const { status, gender, limit = 100, page = 1 } = req.query;

  // Build query
  const query = {};
  if (status) query.status = status;
  if (gender) query.gender = gender;

  const skip = (page - 1) * limit;

  const accommodations = await Accommodation.find(query)
    .populate('user', 'name email phone college participantId')
    .populate('confirmedBy', 'name email')
    .sort('-createdAt')
    .limit(parseInt(limit))
    .skip(skip);

  const total = await Accommodation.countDocuments(query);

  res.status(200).json({
    success: true,
    count: accommodations.length,
    total,
    data: accommodations
  });
});

/**
 * @desc    Get single accommodation request
 * @route   GET /api/v1/accommodation/:id
 * @access  Private (User/Admin)
 */
exports.getAccommodationById = asyncHandler(async (req, res, next) => {
  const accommodation = await Accommodation.findById(req.params.id)
    .populate('user', 'name email phone college participantId')
    .populate('confirmedBy', 'name email');

  if (!accommodation) {
    return next(new ErrorResponse('Accommodation request not found', 404));
  }

  // Make sure user is authorized (owner or admin)
  if (accommodation.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to access this accommodation request', 403));
  }

  res.status(200).json({
    success: true,
    data: accommodation
  });
});

/**
 * @desc    Get my accommodation requests
 * @route   GET /api/v1/accommodation/my-requests
 * @access  Private (User)
 */
exports.getMyAccommodations = asyncHandler(async (req, res, next) => {
  const accommodations = await Accommodation.find({ user: req.user._id })
    .populate('confirmedBy', 'name email')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: accommodations.length,
    data: accommodations
  });
});

/**
 * @desc    Update accommodation request
 * @route   PUT /api/v1/accommodation/:id
 * @access  Private (Admin)
 */
exports.updateAccommodation = asyncHandler(async (req, res, next) => {
  let accommodation = await Accommodation.findById(req.params.id);

  if (!accommodation) {
    return next(new ErrorResponse('Accommodation request not found', 404));
  }

  // Fields that can be updated
  const {
    roomNumber,
    roomType,
    bedNumber,
    status,
    specialRequirements,
    medicalConditions,
    adminNotes,
    accommodationFee,
    paymentStatus
  } = req.body;

  const updateFields = {};
  if (roomNumber !== undefined) updateFields.roomNumber = roomNumber;
  if (roomType !== undefined) updateFields.roomType = roomType;
  if (bedNumber !== undefined) updateFields.bedNumber = bedNumber;
  if (status !== undefined) updateFields.status = status;
  if (specialRequirements !== undefined) updateFields.specialRequirements = specialRequirements;
  if (medicalConditions !== undefined) updateFields.medicalConditions = medicalConditions;
  if (adminNotes !== undefined) updateFields.adminNotes = adminNotes;
  if (accommodationFee !== undefined) updateFields.accommodationFee = accommodationFee;
  if (paymentStatus !== undefined) updateFields.paymentStatus = paymentStatus;

  accommodation = await Accommodation.findByIdAndUpdate(
    req.params.id,
    updateFields,
    { new: true, runValidators: true }
  ).populate('user', 'name email phone college participantId')
   .populate('confirmedBy', 'name email');

  res.status(200).json({
    success: true,
    message: 'Accommodation request updated successfully',
    data: accommodation
  });
});

/**
 * @desc    Delete accommodation request
 * @route   DELETE /api/v1/accommodation/:id
 * @access  Private (Admin)
 */
exports.deleteAccommodation = asyncHandler(async (req, res, next) => {
  const accommodation = await Accommodation.findById(req.params.id);

  if (!accommodation) {
    return next(new ErrorResponse('Accommodation request not found', 404));
  }

  await accommodation.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Accommodation request deleted successfully',
    data: {}
  });
});

/**
 * @desc    Get accommodation statistics
 * @route   GET /api/v1/accommodation/admin/stats
 * @access  Private (Admin)
 */
exports.getAccommodationStats = asyncHandler(async (req, res, next) => {
  const stats = await Accommodation.getStats();

  // Additional calculations
  const occupancyRate = stats.confirmed > 0 ? 
    Math.round((stats.confirmed / stats.total) * 100) : 0;

  res.status(200).json({
    success: true,
    data: {
      ...stats,
      occupancyRate
    }
  });
});

/**
 * @desc    Confirm accommodation request
 * @route   PUT /api/v1/accommodation/:id/confirm
 * @access  Private (Admin)
 */
exports.confirmAccommodation = asyncHandler(async (req, res, next) => {
  const { roomNumber, confirmationNotes } = req.body;

  if (!roomNumber) {
    return next(new ErrorResponse('Room number is required', 400));
  }

  let accommodation = await Accommodation.findById(req.params.id);

  if (!accommodation) {
    return next(new ErrorResponse('Accommodation request not found', 404));
  }

  if (accommodation.status !== 'requested') {
    return next(new ErrorResponse('Can only confirm requests with "requested" status', 400));
  }

  // Use the model's confirm method
  accommodation = await accommodation.confirm(roomNumber, req.user._id, confirmationNotes);

  // Populate references for response
  await accommodation.populate('user', 'name email phone college participantId');
  await accommodation.populate('confirmedBy', 'name email');

  res.status(200).json({
    success: true,
    message: 'Accommodation request confirmed successfully',
    data: accommodation
  });
});

/**
 * @desc    Cancel accommodation request
 * @route   PUT /api/v1/accommodation/:id/cancel
 * @access  Private (User/Admin)
 */
exports.cancelAccommodation = asyncHandler(async (req, res, next) => {
  const { cancellationReason } = req.body;

  let accommodation = await Accommodation.findById(req.params.id);

  if (!accommodation) {
    return next(new ErrorResponse('Accommodation request not found', 404));
  }

  // Check authorization (user can cancel their own, admin can cancel any)
  if (accommodation.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to cancel this accommodation request', 403));
  }

  if (accommodation.status === 'cancelled') {
    return next(new ErrorResponse('Accommodation request is already cancelled', 400));
  }

  if (accommodation.status === 'checked-in' || accommodation.status === 'checked-out') {
    return next(new ErrorResponse('Cannot cancel accommodation that is checked-in or checked-out', 400));
  }

  // Use the model's cancel method
  accommodation = await accommodation.cancel(cancellationReason);

  // Populate references for response
  await accommodation.populate('user', 'name email phone college participantId');
  await accommodation.populate('confirmedBy', 'name email');

  res.status(200).json({
    success: true,
    message: 'Accommodation request cancelled successfully',
    data: accommodation
  });
});

/**
 * @desc    Check-in participant
 * @route   PUT /api/v1/accommodation/:id/checkin
 * @access  Private (Admin)
 */
exports.checkInAccommodation = asyncHandler(async (req, res, next) => {
  let accommodation = await Accommodation.findById(req.params.id);

  if (!accommodation) {
    return next(new ErrorResponse('Accommodation request not found', 404));
  }

  try {
    accommodation = await accommodation.checkIn();
    
    await accommodation.populate('user', 'name email phone college participantId');
    await accommodation.populate('confirmedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Participant checked-in successfully',
      data: accommodation
    });
  } catch (error) {
    return next(new ErrorResponse(error.message, 400));
  }
});

/**
 * @desc    Check-out participant
 * @route   PUT /api/v1/accommodation/:id/checkout
 * @access  Private (Admin)
 */
exports.checkOutAccommodation = asyncHandler(async (req, res, next) => {
  let accommodation = await Accommodation.findById(req.params.id);

  if (!accommodation) {
    return next(new ErrorResponse('Accommodation request not found', 404));
  }

  try {
    accommodation = await accommodation.checkOut();
    
    await accommodation.populate('user', 'name email phone college participantId');
    await accommodation.populate('confirmedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Participant checked-out successfully',
      data: accommodation
    });
  } catch (error) {
    return next(new ErrorResponse(error.message, 400));
  }
});
