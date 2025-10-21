const Attendance = require('../models/Attendance');
const EventRegistration = require('../models/EventRegistration');
const User = require('../models/User');
const Event = require('../models/Event');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

/**
 * @desc    Check-in participant for an event
 * @route   POST /api/v1/attendance/check-in
 * @access  Private/Admin
 */
exports.checkInParticipant = asyncHandler(async (req, res, next) => {
  const { participantId, eventId } = req.body;

  // Find user by participant ID
  const user = await User.findOne({ participantId });
  if (!user) {
    return next(new ErrorResponse('Participant not found', 404));
  }

  // Find event
  const event = await Event.findById(eventId);
  if (!event) {
    return next(new ErrorResponse('Event not found', 404));
  }

  // Check if user is registered for this event
  const registration = await EventRegistration.findOne({
    user: user._id,
    event: eventId
  });

  if (!registration) {
    return next(new ErrorResponse('Participant not registered for this event', 400));
  }

  // Check if already checked in
  const existingAttendance = await Attendance.findOne({
    user: user._id,
    event: eventId
  });

  if (existingAttendance) {
    return next(new ErrorResponse('Participant already checked in for this event', 400));
  }

  // Create attendance record
  const attendance = await Attendance.create({
    user: user._id,
    event: eventId,
    checkInTime: new Date()
  });

  // Update event registration
  registration.attended = true;
  await registration.save();

  await attendance.populate('user', 'name email participantId');
  await attendance.populate('event', 'name category date time venue');

  res.status(201).json({
    success: true,
    data: attendance
  });
});

/**
 * @desc    Get attendance for an event
 * @route   GET /api/v1/attendance/event/:eventId
 * @access  Private/Admin
 */
exports.getEventAttendance = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.eventId);
  
  if (!event) {
    return next(new ErrorResponse('Event not found', 404));
  }

  const attendance = await Attendance.find({ event: req.params.eventId })
    .populate('user', 'name email phone participantId college')
    .sort({ checkInTime: -1 });

  res.status(200).json({
    success: true,
    count: attendance.length,
    eventName: event.name,
    data: attendance
  });
});

/**
 * @desc    Get user's attendance history
 * @route   GET /api/v1/attendance/my
 * @access  Private
 */
exports.getUserAttendance = asyncHandler(async (req, res, next) => {
  const attendance = await Attendance.find({ user: req.user.id })
    .populate('event', 'name category date time venue')
    .sort({ checkInTime: -1 });

  res.status(200).json({
    success: true,
    count: attendance.length,
    data: attendance
  });
});

/**
 * @desc    Get attendance statistics
 * @route   GET /api/v1/attendance/stats
 * @access  Private/Admin
 */
exports.getAttendanceStats = asyncHandler(async (req, res, next) => {
  const totalAttendance = await Attendance.countDocuments();
  const uniqueParticipants = await Attendance.distinct('user');
  const totalEvents = await Attendance.distinct('event');

  const stats = {
    totalCheckIns: totalAttendance,
    uniqueParticipants: uniqueParticipants.length,
    eventsWithAttendance: totalEvents.length
  };

  res.status(200).json({
    success: true,
    data: stats
  });
});
