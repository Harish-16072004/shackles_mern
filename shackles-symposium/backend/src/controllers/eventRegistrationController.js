const EventRegistration = require('../models/EventRegistration');
const Event = require('../models/Event');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

/**
 * @desc    Register for an event
 * @route   POST /api/v1/event-registrations
 * @access  Private
 */
exports.registerForEvent = asyncHandler(async (req, res, next) => {
  const { eventId } = req.body;

  // Check if event exists
  const event = await Event.findById(eventId);
  if (!event) {
    return next(new ErrorResponse('Event not found', 404));
  }

  // Check if user's payment is verified
  const user = await User.findById(req.user.id);
  if (user.paymentStatus !== 'verified') {
    return next(new ErrorResponse('Payment must be verified before registering for events', 403));
  }

  // Check if user already registered for this event
  const existingRegistration = await EventRegistration.findOne({
    user: req.user.id,
    event: eventId
  });

  if (existingRegistration) {
    return next(new ErrorResponse('You are already registered for this event', 400));
  }

  // Check event capacity
  const currentRegistrations = await EventRegistration.countDocuments({ event: eventId });
  if (event.maxParticipants && currentRegistrations >= event.maxParticipants) {
    return next(new ErrorResponse('Event is full', 400));
  }

  // Create registration
  const registration = await EventRegistration.create({
    user: req.user.id,
    event: eventId
  });

  // Populate event details
  await registration.populate('event', 'name category date time venue');

  res.status(201).json({
    success: true,
    data: registration
  });
});

/**
 * @desc    Get user's event registrations
 * @route   GET /api/v1/event-registrations/my
 * @access  Private
 */
exports.getUserRegistrations = asyncHandler(async (req, res, next) => {
  const registrations = await EventRegistration.find({ user: req.user.id })
    .populate('event', 'name category date time venue description')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: registrations.length,
    data: registrations
  });
});

/**
 * @desc    Get single event registration
 * @route   GET /api/v1/event-registrations/:id
 * @access  Private
 */
exports.getSingleRegistration = asyncHandler(async (req, res, next) => {
  const registration = await EventRegistration.findById(req.params.id)
    .populate('user', 'name email participantId')
    .populate('event', 'name category date time venue');

  if (!registration) {
    return next(new ErrorResponse(`Registration not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is authorized to view this registration
  if (registration.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to access this registration', 403));
  }

  res.status(200).json({
    success: true,
    data: registration
  });
});

/**
 * @desc    Cancel event registration
 * @route   DELETE /api/v1/event-registrations/:id
 * @access  Private
 */
exports.cancelRegistration = asyncHandler(async (req, res, next) => {
  const registration = await EventRegistration.findById(req.params.id);

  if (!registration) {
    return next(new ErrorResponse(`Registration not found with id of ${req.params.id}`, 404));
  }

  // Make sure user owns this registration
  if (registration.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to cancel this registration', 403));
  }

  // Check if event has already occurred
  const event = await Event.findById(registration.event);
  if (event && new Date(event.date) < new Date()) {
    return next(new ErrorResponse('Cannot cancel registration for past events', 400));
  }

  await registration.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
    message: 'Registration cancelled successfully'
  });
});

/**
 * @desc    Get all registrations for an event (Admin only)
 * @route   GET /api/v1/event-registrations/event/:eventId
 * @access  Private/Admin
 */
exports.getEventParticipants = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.eventId);
  
  if (!event) {
    return next(new ErrorResponse('Event not found', 404));
  }

  const registrations = await EventRegistration.find({ event: req.params.eventId })
    .populate('user', 'name email phone participantId college department year')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: registrations.length,
    eventName: event.name,
    data: registrations
  });
});

/**
 * @desc    Get registration statistics for an event (Admin only)
 * @route   GET /api/v1/event-registrations/event/:eventId/stats
 * @access  Private/Admin
 */
exports.getEventRegistrationStats = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.eventId);
  
  if (!event) {
    return next(new ErrorResponse('Event not found', 404));
  }

  const totalRegistrations = await EventRegistration.countDocuments({ event: req.params.eventId });
  const attendedCount = await EventRegistration.countDocuments({ 
    event: req.params.eventId, 
    attended: true 
  });

  res.status(200).json({
    success: true,
    data: {
      eventName: event.name,
      totalRegistrations,
      attended: attendedCount,
      notAttended: totalRegistrations - attendedCount,
      capacity: event.maxParticipants,
      availableSlots: event.maxParticipants ? event.maxParticipants - totalRegistrations : 'Unlimited'
    }
  });
});
