const Workshop = require('../models/Workshop');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

/**
 * @desc    Get all workshops
 * @route   GET /api/v1/workshops
 * @access  Public
 */
exports.getAllWorkshops = asyncHandler(async (req, res, next) => {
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

  const workshops = await Workshop.find(query).sort({ date: 1 });

  res.status(200).json({
    success: true,
    count: workshops.length,
    data: workshops
  });
});

/**
 * @desc    Get single workshop
 * @route   GET /api/v1/workshops/:id
 * @access  Public
 */
exports.getSingleWorkshop = asyncHandler(async (req, res, next) => {
  const workshop = await Workshop.findById(req.params.id);

  if (!workshop) {
    return next(new ErrorResponse(`Workshop not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    data: workshop
  });
});

/**
 * @desc    Create new workshop (Admin only)
 * @route   POST /api/v1/workshops
 * @access  Private/Admin
 */
exports.createWorkshop = asyncHandler(async (req, res, next) => {
  const workshop = await Workshop.create(req.body);

  res.status(201).json({
    success: true,
    data: workshop
  });
});

/**
 * @desc    Update workshop (Admin only)
 * @route   PUT /api/v1/workshops/:id
 * @access  Private/Admin
 */
exports.updateWorkshop = asyncHandler(async (req, res, next) => {
  let workshop = await Workshop.findById(req.params.id);

  if (!workshop) {
    return next(new ErrorResponse(`Workshop not found with id of ${req.params.id}`, 404));
  }

  workshop = await Workshop.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: workshop
  });
});

/**
 * @desc    Delete workshop (Admin only)
 * @route   DELETE /api/v1/workshops/:id
 * @access  Private/Admin
 */
exports.deleteWorkshop = asyncHandler(async (req, res, next) => {
  const workshop = await Workshop.findById(req.params.id);

  if (!workshop) {
    return next(new ErrorResponse(`Workshop not found with id of ${req.params.id}`, 404));
  }

  await workshop.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
    message: 'Workshop deleted successfully'
  });
});
