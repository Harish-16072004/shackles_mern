const Contact = require('../models/Contact');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Submit a contact message
// @route   POST /api/v1/contact
// @access  Public
exports.submitContactMessage = asyncHandler(async (req, res, next) => {
  const { name, email, phone, subject, message } = req.body;

  // Validate required fields
  if (!name || !email || !phone || !subject || !message) {
    return next(new ErrorResponse('Please provide all required fields', 400));
  }

  // Create contact message with additional metadata
  const contact = await Contact.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    subject: subject.trim(),
    message: message.trim(),
    ipAddress: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent')
  });

  res.status(201).json({
    success: true,
    message: 'Your message has been sent successfully! We will get back to you soon.',
    data: {
      id: contact._id,
      name: contact.name,
      email: contact.email,
      subject: contact.subject
    }
  });
});

// @desc    Get all contact messages (Admin only)
// @route   GET /api/v1/contact
// @access  Private/Admin
exports.getAllContactMessages = asyncHandler(async (req, res, next) => {
  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const startIndex = (page - 1) * limit;

  // Filter options
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
      { subject: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  // Date range filter
  if (req.query.startDate || req.query.endDate) {
    filter.createdAt = {};
    if (req.query.startDate) {
      filter.createdAt.$gte = new Date(req.query.startDate);
    }
    if (req.query.endDate) {
      filter.createdAt.$lte = new Date(req.query.endDate);
    }
  }

  const total = await Contact.countDocuments(filter);
  const contacts = await Contact.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(startIndex);

  // Pagination result
  const pagination = {};
  if (startIndex + limit < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }
  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }

  res.status(200).json({
    success: true,
    count: contacts.length,
    total,
    pagination,
    data: contacts
  });
});

// @desc    Get single contact message (Admin only)
// @route   GET /api/v1/contact/:id
// @access  Private/Admin
exports.getContactMessage = asyncHandler(async (req, res, next) => {
  const contact = await Contact.findById(req.params.id);

  if (!contact) {
    return next(new ErrorResponse(`Contact message not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    data: contact
  });
});

// @desc    Mark contact message as read (Admin only)
// @route   PUT /api/v1/contact/:id/mark-read
// @access  Private/Admin
exports.markAsRead = asyncHandler(async (req, res, next) => {
  let contact = await Contact.findById(req.params.id);

  if (!contact) {
    return next(new ErrorResponse(`Contact message not found with id of ${req.params.id}`, 404));
  }

  contact = await contact.markAsRead();

  res.status(200).json({
    success: true,
    message: 'Message marked as read',
    data: contact
  });
});

// @desc    Reply to contact message (Admin only)
// @route   PUT /api/v1/contact/:id/reply
// @access  Private/Admin
exports.replyToMessage = asyncHandler(async (req, res, next) => {
  const { reply } = req.body;

  if (!reply) {
    return next(new ErrorResponse('Please provide a reply message', 400));
  }

  let contact = await Contact.findById(req.params.id);

  if (!contact) {
    return next(new ErrorResponse(`Contact message not found with id of ${req.params.id}`, 404));
  }

  contact = await contact.markAsReplied(reply);

  res.status(200).json({
    success: true,
    message: 'Reply sent successfully',
    data: contact
  });
});

// @desc    Update contact message status (Admin only)
// @route   PUT /api/v1/contact/:id/status
// @access  Private/Admin
exports.updateStatus = asyncHandler(async (req, res, next) => {
  const { status, adminNotes } = req.body;

  if (!status) {
    return next(new ErrorResponse('Please provide a status', 400));
  }

  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { status, adminNotes },
    { new: true, runValidators: true }
  );

  if (!contact) {
    return next(new ErrorResponse(`Contact message not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    message: 'Status updated successfully',
    data: contact
  });
});

// @desc    Delete contact message (Admin only)
// @route   DELETE /api/v1/contact/:id
// @access  Private/Admin
exports.deleteContactMessage = asyncHandler(async (req, res, next) => {
  const contact = await Contact.findById(req.params.id);

  if (!contact) {
    return next(new ErrorResponse(`Contact message not found with id of ${req.params.id}`, 404));
  }

  await contact.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Contact message deleted successfully',
    data: {}
  });
});

// @desc    Get contact messages statistics (Admin only)
// @route   GET /api/v1/contact/stats
// @access  Private/Admin
exports.getContactStats = asyncHandler(async (req, res, next) => {
  const stats = await Contact.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const totalMessages = await Contact.countDocuments();
  const todayMessages = await Contact.countDocuments({
    createdAt: {
      $gte: new Date(new Date().setHours(0, 0, 0, 0))
    }
  });

  const thisWeekMessages = await Contact.countDocuments({
    createdAt: {
      $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    }
  });

  res.status(200).json({
    success: true,
    data: {
      total: totalMessages,
      today: todayMessages,
      thisWeek: thisWeekMessages,
      byStatus: stats
    }
  });
});
