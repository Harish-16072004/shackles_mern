const Accommodation = require('../models/Accommodation');
const User = require('../models/User');

// @desc    Create accommodation request
// @route   POST /api/accommodation
// @access  Private
exports.createAccommodation = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      college,
      gender,
      checkInDate,
      checkOutDate,
      specialRequirements
    } = req.body;

    // Calculate number of days
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const numberOfDays = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

    // Calculate accommodation fee (₹300 per person for 2 nights)
    const accommodationFee = 300;

    // Create accommodation request
    const accommodation = await Accommodation.create({
      userId: req.user._id,
      name,
      email,
      phone,
      college,
      gender,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfDays,
      specialRequirements,
      accommodationFee,
      status: 'requested'
    });

    res.status(201).json({
      success: true,
      data: accommodation
    });
  } catch (error) {
    console.error('Accommodation creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create accommodation request',
      error: error.message
    });
  }
};

// @desc    Get all accommodation requests (Admin only)
// @route   GET /api/accommodation/all
// @access  Private/Admin
exports.getAllAccommodations = async (req, res) => {
  try {
    const { status, gender, page = 1, limit = 50 } = req.query;

    // Build query
    let query = {};
    if (status) query.status = status;
    if (gender) query.gender = gender;

    // Get accommodations with pagination
    const accommodations = await Accommodation.find(query)
      .populate('userId', 'name email phone college')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Get total count
    const count = await Accommodation.countDocuments(query);

    res.status(200).json({
      success: true,
      data: accommodations,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get accommodations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch accommodations',
      error: error.message
    });
  }
};

// @desc    Get accommodation by ID
// @route   GET /api/accommodation/:id
// @access  Private
exports.getAccommodationById = async (req, res) => {
  try {
    const accommodation = await Accommodation.findById(req.params.id)
      .populate('userId', 'name email phone college');

    if (!accommodation) {
      return res.status(404).json({
        success: false,
        message: 'Accommodation not found'
      });
    }

    // Check if user is authorized (owner or admin)
    if (accommodation.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this accommodation'
      });
    }

    res.status(200).json({
      success: true,
      data: accommodation
    });
  } catch (error) {
    console.error('Get accommodation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch accommodation',
      error: error.message
    });
  }
};

// @desc    Get user's accommodation requests
// @route   GET /api/accommodation/my-requests
// @access  Private
exports.getMyAccommodations = async (req, res) => {
  try {
    const accommodations = await Accommodation.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: accommodations
    });
  } catch (error) {
    console.error('Get my accommodations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your accommodations',
      error: error.message
    });
  }
};

// @desc    Update accommodation request
// @route   PUT /api/accommodation/:id
// @access  Private/Admin
exports.updateAccommodation = async (req, res) => {
  try {
    const accommodation = await Accommodation.findById(req.params.id);

    if (!accommodation) {
      return res.status(404).json({
        success: false,
        message: 'Accommodation not found'
      });
    }

    // Only admin can update
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update accommodation'
      });
    }

    const updatedAccommodation = await Accommodation.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('userId', 'name email phone college');

    res.status(200).json({
      success: true,
      data: updatedAccommodation
    });
  } catch (error) {
    console.error('Update accommodation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update accommodation',
      error: error.message
    });
  }
};

// @desc    Delete accommodation request
// @route   DELETE /api/accommodation/:id
// @access  Private/Admin
exports.deleteAccommodation = async (req, res) => {
  try {
    const accommodation = await Accommodation.findById(req.params.id);

    if (!accommodation) {
      return res.status(404).json({
        success: false,
        message: 'Accommodation not found'
      });
    }

    // Only admin can delete
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete accommodation'
      });
    }

    await accommodation.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Accommodation deleted successfully'
    });
  } catch (error) {
    console.error('Delete accommodation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete accommodation',
      error: error.message
    });
  }
};

// @desc    Get accommodation statistics (Admin)
// @route   GET /api/accommodation/stats
// @access  Private/Admin
exports.getAccommodationStats = async (req, res) => {
  try {
    const stats = await Accommodation.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          totalMale: {
            $sum: { $cond: [{ $eq: ['$gender', 'male'] }, 1, 0] }
          },
          totalFemale: {
            $sum: { $cond: [{ $eq: ['$gender', 'female'] }, 1, 0] }
          },
          requested: {
            $sum: { $cond: [{ $eq: ['$status', 'requested'] }, 1, 0] }
          },
          confirmed: {
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
          },
          cancelled: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          },
          totalRevenue: { $sum: '$accommodationFee' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: stats[0] || {
        total: 0,
        totalMale: 0,
        totalFemale: 0,
        requested: 0,
        confirmed: 0,
        cancelled: 0,
        totalRevenue: 0
      }
    });
  } catch (error) {
    console.error('Get accommodation stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch accommodation statistics',
      error: error.message
    });
  }
};

// @desc    Confirm accommodation request
// @route   PUT /api/accommodation/:id/confirm
// @access  Private/Admin
exports.confirmAccommodation = async (req, res) => {
  try {
    const { roomNumber } = req.body;

    const accommodation = await Accommodation.findById(req.params.id);

    if (!accommodation) {
      return res.status(404).json({
        success: false,
        message: 'Accommodation not found'
      });
    }

    accommodation.status = 'confirmed';
    if (roomNumber) {
      accommodation.roomNumber = roomNumber;
    }

    await accommodation.save();

    res.status(200).json({
      success: true,
      data: accommodation
    });
  } catch (error) {
    console.error('Confirm accommodation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm accommodation',
      error: error.message
    });
  }
};

// @desc    Cancel accommodation request
// @route   PUT /api/accommodation/:id/cancel
// @access  Private
exports.cancelAccommodation = async (req, res) => {
  try {
    const accommodation = await Accommodation.findById(req.params.id);

    if (!accommodation) {
      return res.status(404).json({
        success: false,
        message: 'Accommodation not found'
      });
    }

    // Check if user is authorized
    if (accommodation.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this accommodation'
      });
    }

    accommodation.status = 'cancelled';
    await accommodation.save();

    res.status(200).json({
      success: true,
      data: accommodation
    });
  } catch (error) {
    console.error('Cancel accommodation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel accommodation',
      error: error.message
    });
  }
};
