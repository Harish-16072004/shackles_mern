/**
 * QR Scan Controller
 * Handles QR code scanning, validation, check-in, and kit distribution
 */

const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');
const { validateQRScan } = require('../utils/qrScanner');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

/**
 * @desc    Scan and validate QR code
 * @route   POST /api/v1/qr-scan/scan-qr
 * @access  Private (Admin/Coordinator)
 */
exports.scanQRCode = asyncHandler(async (req, res, next) => {
  const { qrData, eventId, eventType = 'event' } = req.body;

  if (!qrData) {
    return next(new ErrorResponse('QR code data is required', 400));
  }

  if (!eventId) {
    return next(new ErrorResponse('Event ID is required', 400));
  }

  // Validate QR code
  const validation = await validateQRScan(qrData, eventId, eventType);

  // If validation fails, return error details
  if (!validation.success) {
    return res.status(200).json({
      success: false,
      ...validation
    });
  }

  // Check if already checked in
  const existingAttendance = await Attendance.findOne({
    user: validation.participant.id,
    event: eventId,
    eventType: eventType
  });

  if (existingAttendance) {
    return res.status(200).json({
      success: true,
      alreadyCheckedIn: true,
      message: 'Participant already checked in',
      participant: validation.participant,
      attendance: {
        checkInTime: existingAttendance.checkInTime,
        participant: validation.participant
      }
    });
  }

  res.status(200).json({
    success: true,
    message: 'QR code validated successfully',
    ...validation
  });
});

/**
 * @desc    Check in participant after QR validation
 * @route   POST /api/v1/qr-scan/check-in
 * @access  Private (Admin/Coordinator)
 */
exports.checkInParticipant = asyncHandler(async (req, res, next) => {
  const { participantId, eventId, eventType = 'event', deviceInfo } = req.body;

  if (!participantId || !eventId) {
    return next(new ErrorResponse('Participant ID and Event ID are required', 400));
  }

  // Get user by participant ID
  const user = await User.findOne({ participantId });
  
  if (!user) {
    return next(new ErrorResponse('Participant not found', 404));
  }

  // Check if already checked in
  const existingAttendance = await Attendance.findOne({
    user: user._id,
    event: eventId,
    eventType: eventType
  });

  if (existingAttendance) {
    return res.status(200).json({
      success: true,
      alreadyCheckedIn: true,
      message: 'Already checked in',
      attendance: existingAttendance
    });
  }

  // Create attendance record
  const attendance = await Attendance.create({
    user: user._id,
    event: eventId,
    eventType: eventType,
    checkInTime: Date.now(),
    checkInBy: req.user._id,
    deviceInfo: deviceInfo || {},
    notes: 'Checked in via QR scan'
  });

  await attendance.populate('user', 'participantId name email phone college department');

  res.status(200).json({
    success: true,
    message: 'Check-in successful',
    attendance: {
      id: attendance._id,
      checkInTime: attendance.checkInTime,
      participant: {
        id: user.participantId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        college: user.college,
        department: user.department
      }
    }
  });
});

/**
 * @desc    Issue kit to participant
 * @route   POST /api/v1/qr-scan/issue-kit
 * @access  Private (Admin/Coordinator)
 */
exports.issueKit = asyncHandler(async (req, res, next) => {
  const { participantId, collectionPoint = 'main-desk' } = req.body;

  if (!participantId) {
    return next(new ErrorResponse('Participant ID is required', 400));
  }

  // Get user by participant ID
  const user = await User.findOne({ participantId });
  
  if (!user) {
    return next(new ErrorResponse('Participant not found', 404));
  }

  // Check if payment is verified
  if (user.paymentStatus !== 'verified') {
    return res.status(200).json({
      success: false,
      error: 'PAYMENT_NOT_VERIFIED',
      message: 'Payment not verified. Cannot issue kit.',
      participant: {
        id: user.participantId,
        name: user.name,
        email: user.email,
        paymentStatus: user.paymentStatus
      }
    });
  }

  // Check if kit already issued
  if (user.kitIssued) {
    // Generate ID card number (consistent format)
    const idCardNumber = `SHAC-${user.participantId}-${new Date(user.kitIssuedAt).getTime().toString().slice(-6)}`;
    
    // Kit contents
    const kitContents = [
      { item: 'ID Card', quantity: 1 },
      { item: 'Event Schedule', quantity: 1 },
      { item: 'Folder', quantity: 1 },
      { item: 'Notepad', quantity: 1 },
      { item: 'Pen', quantity: 1 }
    ];

    // Get issuer details
    const issuedBy = await User.findById(user.kitIssuedBy).select('name email');

    return res.status(200).json({
      success: true,
      alreadyIssued: true,
      message: 'Kit has already been issued to this participant',
      kit: {
        idCardNumber,
        contents: kitContents,
        issuedAt: user.kitIssuedAt,
        collectionPoint: user.kitCollectionPoint,
        issuanceMethod: user.kitIssuanceMethod,
        participant: {
          id: user.participantId,
          name: user.name,
          email: user.email,
          college: user.college,
          registrationType: user.registrationType
        },
        issuedBy: issuedBy ? {
          name: issuedBy.name,
          email: issuedBy.email
        } : null
      },
      participant: {
        id: user.participantId,
        name: user.name,
        email: user.email,
        college: user.college,
        registrationType: user.registrationType
      }
    });
  }

  // Define standard kit contents
  const kitContents = [
    { item: 'ID Card', quantity: 1 },
    { item: 'Event Schedule', quantity: 1 },
    { item: 'Folder', quantity: 1 },
    { item: 'Notepad', quantity: 1 },
    { item: 'Pen', quantity: 1 }
  ];

  // Generate ID card number
  const idCardNumber = `SHAC-${user.participantId}-${Date.now().toString().slice(-6)}`;

  // Determine issuance method from request
  const issuanceMethod = req.body.issuanceMethod || 'qr-scan';

  // Issue kit
  user.kitIssued = true;
  user.kitIssuedAt = Date.now();
  user.kitIssuedBy = req.user._id;
  user.kitCollectionPoint = collectionPoint;
  user.kitIssuanceMethod = issuanceMethod;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Kit issued successfully',
    kit: {
      idCardNumber,
      contents: kitContents,
      issuedAt: user.kitIssuedAt,
      collectionPoint: user.kitCollectionPoint,
      issuanceMethod: user.kitIssuanceMethod,
      participant: {
        id: user.participantId,
        name: user.name,
        email: user.email,
        college: user.college,
        registrationType: user.registrationType
      },
      issuedBy: {
        id: req.user._id,
        name: req.user.name
      }
    },
    participant: {
      id: user.participantId,
      name: user.name,
      email: user.email,
      college: user.college,
      registrationType: user.registrationType
    }
  });
});

/**
 * @desc    Combined: Scan QR + Check in (+ optional Kit)
 * @route   POST /api/v1/qr-scan/scan-and-checkin
 * @access  Private (Admin/Coordinator)
 */
exports.scanAndCheckIn = asyncHandler(async (req, res, next) => {
  const { qrData, eventId, eventType = 'event', issueKit = false, collectionPoint } = req.body;

  if (!qrData || !eventId) {
    return next(new ErrorResponse('QR code data and Event ID are required', 400));
  }

  // Step 1: Validate QR
  const validation = await validateQRScan(qrData, eventId, eventType);

  if (!validation.success) {
    return res.status(200).json({
      success: false,
      ...validation
    });
  }

  // Step 2: Check in
  const user = await User.findOne({ participantId: validation.participant.id });
  
  const existingAttendance = await Attendance.findOne({
    user: user._id,
    event: eventId,
    eventType: eventType
  });

  let attendance;
  if (!existingAttendance) {
    attendance = await Attendance.create({
      user: user._id,
      event: eventId,
      eventType: eventType,
      checkInTime: Date.now(),
      checkInBy: req.user._id,
      notes: 'Checked in via QR scan'
    });
  } else {
    attendance = existingAttendance;
  }

  // Step 3: Issue kit if requested
  let kitIssued = false;
  if (issueKit && !user.kitIssued && user.paymentStatus === 'verified') {
    user.kitIssued = true;
    user.kitIssuedAt = Date.now();
    user.kitIssuedBy = req.user._id;
    user.kitCollectionPoint = collectionPoint || 'main-desk';
    await user.save();
    kitIssued = true;
  }

  res.status(200).json({
    success: true,
    message: kitIssued ? 'Check-in successful and kit issued' : 'Check-in successful',
    attendance: {
      checkInTime: attendance.checkInTime,
      alreadyCheckedIn: !!existingAttendance
    },
    kit: {
      issued: kitIssued || user.kitIssued,
      issuedAt: user.kitIssuedAt
    },
    participant: validation.participant
  });
});

/**
 * @desc    Get kit distribution status
 * @route   GET /api/v1/qr-scan/kit-status/:participantId
 * @access  Private (Admin/Coordinator)
 */
exports.getKitStatus = asyncHandler(async (req, res, next) => {
  const { participantId } = req.params;

  const user = await User.findOne({ participantId })
    .select('participantId name email kitIssued kitIssuedAt kitCollectionPoint paymentStatus');

  if (!user) {
    return next(new ErrorResponse('Participant not found', 404));
  }

  res.status(200).json({
    success: true,
    data: {
      participantId: user.participantId,
      name: user.name,
      email: user.email,
      paymentStatus: user.paymentStatus,
      kitIssued: user.kitIssued,
      kitIssuedAt: user.kitIssuedAt,
      kitCollectionPoint: user.kitCollectionPoint
    }
  });
});

/**
 * @desc    Get attendance history for a participant
 * @route   GET /api/v1/qr-scan/attendance/:participantId
 * @access  Private (Admin/Coordinator)
 */
exports.getAttendanceHistory = asyncHandler(async (req, res, next) => {
  const { participantId } = req.params;

  const user = await User.findOne({ participantId });
  
  if (!user) {
    return next(new ErrorResponse('Participant not found', 404));
  }

  const attendance = await Attendance.find({ user: user._id })
    .populate('event', 'name category date venue')
    .populate('checkInBy', 'name email')
    .sort('-checkInTime');

  res.status(200).json({
    success: true,
    count: attendance.length,
    data: attendance
  });
});

/**
 * @desc    Get kit distribution statistics
 * @route   GET /api/v1/qr-scan/kit-stats
 * @access  Private (Admin/Coordinator)
 */
exports.getKitStats = asyncHandler(async (req, res, next) => {
  // Get total kits issued
  const totalIssued = await User.countDocuments({ 
    kitIssued: true 
  });

  // Get today's kit issuances
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  
  const todayIssued = await User.countDocuments({
    kitIssued: true,
    kitIssuedAt: { $gte: todayStart }
  });

  // Get pending kits (verified payment but kit not issued)
  const pending = await User.countDocuments({
    paymentStatus: 'verified',
    kitIssued: { $ne: true }
  });

  // Get total verified participants
  const totalVerified = await User.countDocuments({
    paymentStatus: 'verified'
  });

  res.status(200).json({
    success: true,
    data: {
      totalIssued,
      todayIssued,
      pending,
      totalVerified,
      percentage: totalVerified > 0 ? Math.round((totalIssued / totalVerified) * 100) : 0
    }
  });
});
