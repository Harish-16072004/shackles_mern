/**
 * Accommodation Model
 * Handles participant accommodation requests and room assignments
 */

const mongoose = require('mongoose');

const AccommodationSchema = new mongoose.Schema({
  // Reference to user
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // User details (denormalized for quick access)
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required']
  },
  college: {
    type: String,
    required: [true, 'College name is required'],
    trim: true
  },
  participantId: {
    type: String,
    index: true
  },

  // Request number (unique identifier)
  requestNumber: {
    type: String,
    unique: true,
    index: true
  },

  // Accommodation dates
  checkInDate: {
    type: Date,
    required: [true, 'Check-in date is required']
  },
  checkOutDate: {
    type: Date,
    required: [true, 'Check-out date is required']
  },
  numberOfNights: {
    type: Number,
    required: true,
    min: 1
  },

  // Dates requested (array of specific dates)
  requestedDates: [{
    type: String, // Format: 'YYYY-MM-DD'
    required: true
  }],

  // Gender (for room assignment)
  gender: {
    type: String,
    enum: ['male', 'female'],
    required: [true, 'Gender is required']
  },

  // Room assignment
  roomNumber: {
    type: String,
    default: null,
    trim: true
  },
  roomType: {
    type: String,
    enum: ['dormitory', 'shared', 'single'],
    default: 'dormitory'
  },
  bedNumber: {
    type: String,
    default: null
  },

  // Status
  status: {
    type: String,
    enum: ['requested', 'confirmed', 'cancelled', 'checked-in', 'checked-out'],
    default: 'requested',
    index: true
  },

  // Special requirements
  specialRequirements: {
    type: String,
    maxlength: 500,
    default: ''
  },
  medicalConditions: {
    type: String,
    maxlength: 500,
    default: ''
  },

  // Emergency contact
  emergencyContact: {
    name: {
      type: String,
      default: ''
    },
    phone: {
      type: String,
      default: ''
    },
    relationship: {
      type: String,
      default: ''
    }
  },

  // Confirmation details
  confirmedAt: {
    type: Date,
    default: null
  },
  confirmedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  confirmationNotes: {
    type: String,
    maxlength: 500,
    default: ''
  },

  // Cancellation details
  cancelledAt: {
    type: Date,
    default: null
  },
  cancellationReason: {
    type: String,
    maxlength: 500,
    default: ''
  },

  // Check-in/out details
  checkInTime: {
    type: Date,
    default: null
  },
  checkOutTime: {
    type: Date,
    default: null
  },

  // Payment (if applicable)
  accommodationFee: {
    type: Number,
    default: 0
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'waived'],
    default: 'pending'
  },

  // Admin notes
  adminNotes: {
    type: String,
    maxlength: 1000,
    default: ''
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
AccommodationSchema.index({ user: 1, status: 1 });
AccommodationSchema.index({ requestNumber: 1 }, { unique: true });
AccommodationSchema.index({ participantId: 1 });
AccommodationSchema.index({ checkInDate: 1, checkOutDate: 1 });
AccommodationSchema.index({ gender: 1, status: 1 });
AccommodationSchema.index({ createdAt: -1 });

// Generate unique request number before saving
AccommodationSchema.pre('save', async function(next) {
  if (!this.requestNumber) {
    // Generate request number: SHAC-YYYYMMDD-XXX
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    
    // Find the last request number for today
    const lastRequest = await this.constructor.findOne({
      requestNumber: new RegExp(`^SHAC-${dateStr}`)
    }).sort({ requestNumber: -1 });

    let sequence = 1;
    if (lastRequest && lastRequest.requestNumber) {
      const lastSequence = parseInt(lastRequest.requestNumber.split('-')[2]);
      sequence = lastSequence + 1;
    }

    this.requestNumber = `SHAC-${dateStr}-${sequence.toString().padStart(3, '0')}`;
  }

  // Calculate number of nights
  if (this.checkInDate && this.checkOutDate) {
    const diffTime = Math.abs(this.checkOutDate - this.checkInDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    this.numberOfNights = diffDays;
  }

  next();
});

// Static method to get accommodation statistics
AccommodationSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $facet: {
        total: [{ $count: 'count' }],
        byStatus: [
          { $group: { _id: '$status', count: { $sum: 1 } } }
        ],
        byGender: [
          { $group: { _id: '$gender', count: { $sum: 1 } } }
        ],
        totalNights: [
          { $group: { _id: null, total: { $sum: '$numberOfNights' } } }
        ]
      }
    }
  ]);

  const result = {
    total: stats[0].total[0]?.count || 0,
    requested: 0,
    confirmed: 0,
    cancelled: 0,
    checkedIn: 0,
    checkedOut: 0,
    totalMale: 0,
    totalFemale: 0,
    totalNights: stats[0].totalNights[0]?.total || 0
  };

  // Parse status counts
  stats[0].byStatus.forEach(item => {
    if (item._id === 'requested') result.requested = item.count;
    if (item._id === 'confirmed') result.confirmed = item.count;
    if (item._id === 'cancelled') result.cancelled = item.count;
    if (item._id === 'checked-in') result.checkedIn = item.count;
    if (item._id === 'checked-out') result.checkedOut = item.count;
  });

  // Parse gender counts
  stats[0].byGender.forEach(item => {
    if (item._id === 'male') result.totalMale = item.count;
    if (item._id === 'female') result.totalFemale = item.count;
  });

  return result;
};

// Instance method to confirm accommodation
AccommodationSchema.methods.confirm = function(roomNumber, confirmedBy, notes = '') {
  this.status = 'confirmed';
  this.roomNumber = roomNumber;
  this.confirmedAt = Date.now();
  this.confirmedBy = confirmedBy;
  this.confirmationNotes = notes;
  return this.save();
};

// Instance method to cancel accommodation
AccommodationSchema.methods.cancel = function(reason = '') {
  this.status = 'cancelled';
  this.cancelledAt = Date.now();
  this.cancellationReason = reason;
  return this.save();
};

// Instance method to check-in
AccommodationSchema.methods.checkIn = function() {
  if (this.status !== 'confirmed') {
    throw new Error('Cannot check-in. Accommodation must be confirmed first.');
  }
  this.status = 'checked-in';
  this.checkInTime = Date.now();
  return this.save();
};

// Instance method to check-out
AccommodationSchema.methods.checkOut = function() {
  if (this.status !== 'checked-in') {
    throw new Error('Cannot check-out. Participant must be checked-in first.');
  }
  this.status = 'checked-out';
  this.checkOutTime = Date.now();
  return this.save();
};

module.exports = mongoose.model('Accommodation', AccommodationSchema);
