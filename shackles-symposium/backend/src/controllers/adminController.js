const User = require('../models/User');
const Registration = require('../models/Registration');
const Payment = require('../models/Payment');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { 
  sendPaymentConfirmationEmail, 
  sendPaymentRejectionEmail 
} = require('../utils/emailService');
const QRCode = require('qrcode');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const googleSheets = require('../utils/googleSheets');

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

// ============================================================================
// PAYMENT VERIFICATION FUNCTIONS (NEW - Direct Registration Model)
// ============================================================================

/**
 * @desc    Get pending payments (users with pending payment status)
 * @route   GET /api/v1/admin/payments/pending
 * @access  Private/Admin
 */
exports.getPendingPayments = asyncHandler(async (req, res, next) => {
  const users = await User.find({ paymentStatus: 'pending' })
    .select('-password')
    .sort({ createdAt: -1 });
  
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

/**
 * @desc    Get verified payments (users with verified payment status)
 * @route   GET /api/v1/admin/payments/verified
 * @access  Private/Admin
 */
exports.getVerifiedPayments = asyncHandler(async (req, res, next) => {
  const users = await User.find({ paymentStatus: 'verified' })
    .select('-password')
    .sort({ verifiedAt: -1 });
  
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

/**
 * @desc    Get payment statistics
 * @route   GET /api/v1/admin/payments/stats
 * @access  Private/Admin
 */
exports.getPaymentStats = asyncHandler(async (req, res, next) => {
  const totalRegistrations = await User.countDocuments();
  const pendingPayments = await User.countDocuments({ paymentStatus: 'pending' });
  const verifiedPayments = await User.countDocuments({ paymentStatus: 'verified' });
  const rejectedPayments = await User.countDocuments({ paymentStatus: 'rejected' });
  
  const verifiedUsers = await User.find({ paymentStatus: 'verified' });
  const totalRevenue = verifiedUsers.reduce((sum, user) => sum + (user.paymentAmount || 0), 0);
  
  // Revenue by registration type
  const revenueByType = await User.aggregate([
    { $match: { paymentStatus: 'verified' } },
    {
      $group: {
        _id: '$registrationType',
        count: { $sum: 1 },
        totalRevenue: { $sum: '$paymentAmount' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalRegistrations,
      pendingPayments,
      verifiedPayments,
      rejectedPayments,
      totalRevenue,
      revenueByType
    }
  });
});

/**
 * @desc    Verify payment and generate QR code
 * @route   PUT /api/v1/admin/payments/:userId/verify
 * @access  Private/Admin
 */
exports.verifyPayment = asyncHandler(async (req, res, next) => {
  const { userId } = req.params;
  const { notes } = req.body;

  const user = await User.findById(userId);
  
  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  if (user.paymentStatus === 'verified') {
    return next(new ErrorResponse('Payment already verified', 400));
  }

  // Update payment status
  user.paymentStatus = 'verified';
  user.verificationNotes = notes || '';
  user.verifiedAt = new Date();
  user.verifiedBy = req.user._id;
  
  // Generate participant ID if not exists
  if (!user.participantId) {
    user.participantId = await generateParticipantId(user.registrationType);
  }
  
  // Generate QR code
  try {
    const qrData = {
      participantId: user.participantId,
      name: user.name,
      email: user.email,
      registrationType: user.registrationType,
      verifiedAt: new Date().toISOString()
    };
    
    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData));
    const qrCodeBuffer = Buffer.from(qrCodeDataURL.split(',')[1], 'base64');
    
    // Upload to S3
    const s3Key = `qr-codes/${user.participantId}-${Date.now()}.png`;
    const uploadParams = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: s3Key,
      Body: qrCodeBuffer,
      ContentType: 'image/png',
      ACL: 'public-read'
    };
    
    await s3Client.send(new PutObjectCommand(uploadParams));
    
    user.qrCode = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3Key}`;
    user.qrCodeData = JSON.stringify(qrData);
    
  } catch (error) {
    console.error('QR Code generation error:', error);
    // Don't fail the verification if QR generation fails
  }
  
  await user.save();

  // Send payment confirmation email
  try {
    await sendPaymentConfirmationEmail({
      email: user.email,
      name: user.name,
      payment: {
        participantId: user.participantId,
        amount: user.paymentAmount,
        transactionId: user.transactionId,
        registrationType: user.registrationType,
        verifiedAt: user.verifiedAt
      }
    });
  } catch (emailError) {
    console.error('Email sending error:', emailError);
    // Don't fail the verification if email fails
  }

  res.status(200).json({
    success: true,
    message: 'Payment verified successfully',
    data: user
  });
});

/**
 * @desc    Reject payment with reason
 * @route   PUT /api/v1/admin/payments/:userId/reject
 * @access  Private/Admin
 */
exports.rejectPayment = asyncHandler(async (req, res, next) => {
  const { userId } = req.params;
  const { reason } = req.body;

  if (!reason || !reason.trim()) {
    return next(new ErrorResponse('Rejection reason is required', 400));
  }

  const user = await User.findById(userId);
  
  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  if (user.paymentStatus === 'verified') {
    return next(new ErrorResponse('Cannot reject already verified payment', 400));
  }

  // Update payment status
  user.paymentStatus = 'rejected';
  user.rejectionReason = reason.trim();
  user.rejectedAt = new Date();
  user.rejectedBy = req.user._id;
  
  await user.save();

  // Send rejection email
  try {
    await sendPaymentRejectionEmail({
      email: user.email,
      name: user.name,
      rejectionReason: reason.trim(),
      transactionId: user.transactionId,
      paymentAmount: user.paymentAmount
    });
  } catch (emailError) {
    console.error('Email sending error:', emailError);
    // Don't fail the rejection if email fails
  }

  res.status(200).json({
    success: true,
    message: 'Payment rejected and user notified via email',
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      paymentStatus: user.paymentStatus,
      rejectionReason: user.rejectionReason,
      rejectedAt: user.rejectedAt,
      rejectedBy: user.rejectedBy
    }
  });
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generate unique participant ID based on registration type
 * @param {String} registrationType - 'general', 'workshop', or 'both'
 * @returns {String} Participant ID
 */
async function generateParticipantId(registrationType) {
  let prefix;
  switch (registrationType) {
    case 'general':
      prefix = 'SHGN';
      break;
    case 'workshop':
      prefix = 'SHWK';
      break;
    case 'both':
      prefix = 'SHBT';
      break;
    default:
      prefix = 'SHGN';
  }
  
  // Get count of users with this registration type
  const count = await User.countDocuments({ 
    registrationType,
    participantId: { $exists: true, $ne: null }
  });
  
  // Generate ID with zero-padded number
  const participantId = `${prefix}${String(count + 1).padStart(3, '0')}`;
  
  // Check if ID already exists (edge case)
  const existingUser = await User.findOne({ participantId });
  if (existingUser) {
    // If exists, add timestamp suffix
    return `${participantId}-${Date.now()}`;
  }
  
  return participantId;
}

// ============================================================================
// PLACEHOLDER FUNCTIONS (To be implemented)
// ============================================================================

exports.getDashboardStats = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

exports.getAllRegistrations = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.getAllPayments = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.verifyPaymentManually = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented - Use verifyPayment instead'
  });
});

exports.exportDataToExcel = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

/**
 * @desc    Export data to Google Sheets
 * @route   POST /api/v1/admin/export/google-sheets
 * @access  Private/Admin
 */
exports.exportDataToGoogleSheets = asyncHandler(async (req, res, next) => {
  const { dataType, spreadsheetId } = req.body;

  // Validate required parameters
  if (!dataType) {
    return next(new ErrorResponse('Please provide dataType (users, payments, registrations)', 400));
  }

  // Check if Google Sheets credentials are configured
  const hasCredentials = process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY;
  const hasCredFile = process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (!hasCredentials && !hasCredFile) {
    return next(new ErrorResponse(
      'Google Sheets export is not configured. Please set up service account credentials in .env file.',
      503
    ));
  }

  try {
    let data;
    let sheetTitle;
    let sheetName;

    // Fetch data based on type
    switch (dataType) {
      case 'users':
        const users = await User.find()
          .select('-password -resetPasswordToken -resetPasswordExpire')
          .sort({ createdAt: -1 });
        
        data = users.map(user => ({
          'Participant ID': user.participantId || 'N/A',
          'Name': user.name,
          'Email': user.email,
          'Phone': user.phone || 'N/A',
          'College': user.college || 'N/A',
          'Department': user.department || 'N/A',
          'Year': user.year || 'N/A',
          'Registration Type': user.registrationType || 'N/A',
          'Payment Status': user.paymentStatus,
          'Payment Amount': user.paymentAmount ? `₹${user.paymentAmount}` : 'N/A',
          'Kit Issued': user.kitIssued ? 'Yes' : 'No',
          'Is Verified': user.isVerified ? 'Yes' : 'No',
          'Role': user.role,
          'Registered At': new Date(user.createdAt).toLocaleString('en-IN', { 
            timeZone: 'Asia/Kolkata',
            dateStyle: 'medium',
            timeStyle: 'short'
          })
        }));
        
        sheetTitle = `SHACKLES Users - ${new Date().toLocaleDateString('en-IN')}`;
        sheetName = 'Users';
        break;

      case 'payments':
        const payments = await User.find({ 
          paymentStatus: { $in: ['pending', 'verified', 'rejected'] }
        })
          .select('-password')
          .sort({ updatedAt: -1 });
        
        data = payments.map(user => ({
          'Participant ID': user.participantId || 'Pending',
          'Name': user.name,
          'Email': user.email,
          'Phone': user.phone || 'N/A',
          'College': user.college || 'N/A',
          'Payment Status': user.paymentStatus,
          'Payment Amount': user.paymentAmount ? `₹${user.paymentAmount}` : 'N/A',
          'Payment Screenshot': user.paymentScreenshot || 'N/A',
          'Transaction ID': user.transactionId || 'N/A',
          'Registration Type': user.registrationType || 'N/A',
          'QR Code': user.qrCode || 'Not Generated',
          'Kit Issued': user.kitIssued ? 'Yes' : 'No',
          'Submitted At': new Date(user.createdAt).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            dateStyle: 'medium',
            timeStyle: 'short'
          }),
          'Last Updated': new Date(user.updatedAt).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            dateStyle: 'medium',
            timeStyle: 'short'
          })
        }));
        
        sheetTitle = `SHACKLES Payments - ${new Date().toLocaleDateString('en-IN')}`;
        sheetName = 'Payments';
        break;

      case 'registrations':
        const registrations = await Registration.find()
          .populate('user', 'name email phone college department year participantId')
          .populate('event', 'name category eventType')
          .populate('workshop', 'name instructor')
          .sort({ createdAt: -1 });
        
        data = registrations.map(reg => ({
          'Registration No': reg.registrationNumber,
          'Participant ID': reg.user?.participantId || 'N/A',
          'Name': reg.user?.name || 'N/A',
          'Email': reg.user?.email || 'N/A',
          'Phone': reg.user?.phone || 'N/A',
          'College': reg.user?.college || 'N/A',
          'Department': reg.user?.department || 'N/A',
          'Year': reg.user?.year || 'N/A',
          'Event': reg.event?.name || 'N/A',
          'Category': reg.event?.category || 'N/A',
          'Event Type': reg.event?.eventType || 'N/A',
          'Workshop': reg.workshop?.name || 'N/A',
          'Instructor': reg.workshop?.instructor || 'N/A',
          'Status': reg.status,
          'Amount': reg.amount ? `₹${reg.amount}` : 'N/A',
          'Payment Status': reg.paymentStatus,
          'Registered At': new Date(reg.createdAt).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            dateStyle: 'medium',
            timeStyle: 'short'
          })
        }));
        
        sheetTitle = `SHACKLES Registrations - ${new Date().toLocaleDateString('en-IN')}`;
        sheetName = 'Registrations';
        break;

      default:
        return next(new ErrorResponse(
          `Invalid dataType: ${dataType}. Valid types: users, payments, registrations`,
          400
        ));
    }

    // Check if data exists
    if (!data || data.length === 0) {
      return next(new ErrorResponse(`No ${dataType} data found to export`, 404));
    }

    // Export to Google Sheets
    let result;
    
    if (spreadsheetId) {
      // Export to existing spreadsheet
      result = await googleSheets.exportToGoogleSheets(data, spreadsheetId, sheetName);
    } else {
      // Create new spreadsheet
      result = await googleSheets.createAndExportToGoogleSheets(data, sheetTitle, sheetName);
    }

    res.status(200).json({
      success: true,
      message: `Successfully exported ${data.length} ${dataType} to Google Sheets`,
      data: {
        spreadsheetUrl: result.spreadsheetUrl,
        spreadsheetId: result.spreadsheetId || spreadsheetId,
        updatedCells: result.updatedCells,
        updatedRows: result.updatedRows,
        exportedCount: data.length,
        dataType,
        sheetName
      }
    });

  } catch (error) {
    console.error('Google Sheets export error:', error);
    
    // Handle specific Google API errors
    if (error.message.includes('credentials')) {
      return next(new ErrorResponse(
        'Google Sheets authentication failed. Please check your service account credentials.',
        503
      ));
    }
    
    if (error.message.includes('permission') || error.message.includes('access')) {
      return next(new ErrorResponse(
        'Access denied. Please ensure the service account has edit access to the spreadsheet.',
        403
      ));
    }
    
    if (error.message.includes('quota')) {
      return next(new ErrorResponse(
        'Google Sheets API quota exceeded. Please try again later.',
        429
      ));
    }

    return next(new ErrorResponse(
      `Failed to export to Google Sheets: ${error.message}`,
      500
    ));
  }
});

exports.sendBulkEmail = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.getAnalytics = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.getPendingVerifications = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.getParticipantById = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.regenerateQRCode = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.getKitStats = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.sendBulkEmails = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.getEventStats = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});

exports.generateUserParticipantId = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'Function not yet implemented'
  });
});
