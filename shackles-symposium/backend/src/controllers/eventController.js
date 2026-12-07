const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

/**
 * @desc    Get all events
 * @route   GET /api/v1/events
 * @access  Public
 */
exports.getAllEvents = asyncHandler(async (req, res, next) => {
  const { category, search } = req.query;

  let query = {};

  // Filter by category if provided
  if (category) {
    query.category = category;
  }

  // Search by name or description
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const events = await Event.find(query).sort({ date: 1, time: 1 });

  res.status(200).json({
    success: true,
    count: events.length,
    data: events
  });
});

/**
 * @desc    Get events by category
 * @route   GET /api/v1/events/category/:category
 * @access  Public
 */
exports.getEventsByCategory = asyncHandler(async (req, res, next) => {
  const { category } = req.params;

  const validCategories = ['technical', 'non-technical', 'workshop', 'cultural'];
  
  if (!validCategories.includes(category)) {
    return next(new ErrorResponse(`Invalid category. Must be one of: ${validCategories.join(', ')}`, 400));
  }

  const events = await Event.find({ category }).sort({ date: 1, time: 1 });

  res.status(200).json({
    success: true,
    count: events.length,
    data: events
  });
});

/**
 * @desc    Get single event
 * @route   GET /api/v1/events/:id
 * @access  Public
 */
exports.getSingleEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return next(new ErrorResponse(`Event not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    data: event
  });
});

/**
 * @desc    Create new event (Admin only)
 * @route   POST /api/v1/events
 * @access  Private/Admin
 */
exports.createEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.create(req.body);

  res.status(201).json({
    success: true,
    data: event
  });
});

/**
 * @desc    Update event (Admin only)
 * @route   PUT /api/v1/events/:id
 * @access  Private/Admin
 */
exports.updateEvent = asyncHandler(async (req, res, next) => {
  let event = await Event.findById(req.params.id);

  if (!event) {
    return next(new ErrorResponse(`Event not found with id of ${req.params.id}`, 404));
  }

  event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: event
  });
});

/**
 * @desc    Delete event (Admin only)
 * @route   DELETE /api/v1/events/:id
 * @access  Private/Admin
 */
exports.deleteEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return next(new ErrorResponse(`Event not found with id of ${req.params.id}`, 404));
  }

  await event.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
    message: 'Event deleted successfully'
  });
});

/**
 * @desc    Get event categories
 * @route   GET /api/v1/events/categories/list
 * @access  Public
 */
exports.getEventCategories = asyncHandler(async (req, res, next) => {
  const categories = await Event.distinct('category');

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories
  });
});

/**
 * @desc    Get upcoming events
 * @route   GET /api/v1/events/upcoming/list
 * @access  Public
 */
exports.getUpcomingEvents = asyncHandler(async (req, res, next) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const events = await Event.find({ 
    date: { $gte: today } 
  }).sort({ date: 1, time: 1 }).limit(10);

  res.status(200).json({
    success: true,
    count: events.length,
    data: events
  });
});

/**
 * @desc    Get event registrations (Admin)
 * @route   GET /api/v1/events/:id/registrations
 * @access  Private/Admin
 */
exports.getEventRegistrations = asyncHandler(async (req, res, next) => {
  const registrations = await EventRegistration.find({ event: req.params.id })
    .populate('user', 'name email college');

  res.status(200).json({
    success: true,
    count: registrations.length,
    data: registrations
  });
});

