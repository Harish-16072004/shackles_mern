const User = require('../models/User');
const Payment = require('../models/Payment');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { sendPaymentConfirmationEmail, sendPaymentRejectionEmail } = require('../utils/emailService');
const QRCode = require('qrcode');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const googleSheets = require('../utils/googleSheets');

// Configure S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

/**
 * @desc    Get pending payment verifications
 * @route   GET /api/v1/admin/payment-verifications/pending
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
 * @desc    Get verified payments
 * @route   GET /api/v1/admin/payment-verifications/verified
 * @access  Private/Admin
 */
exports.getVerifiedPayments = asyncHandler(async (req, res, next) => {
  const users = await User.find({ paymentStatus: 'verified' })
    .select('-password')
    .sort({ updatedAt: -1 });

  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

/**
 * @desc    Verify payment
 * @route   POST /api/v1/admin/payment-verifications/:userId/verify
 * @access  Private/Admin
 */
exports.verifyPayment = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.userId);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  if (user.paymentStatus === 'verified') {
    return next(new ErrorResponse('Payment already verified', 400));
  }

  // Generate participant ID if not exists
  if (!user.participantId) {
    const prefix = user.registrationType === 'workshop' || user.registrationType === 'both' 
      ? 'SHWK' 
      : 'SHGN';
    const count = await User.countDocuments({ participantId: { $regex: `^${prefix}` } });
    user.participantId = `${prefix}${String(count + 1).padStart(3, '0')}`;
  }

  // Generate QR code
  const qrData = {
    participantId: user.participantId,
    name: user.name,
    email: user.email,
    registrationType: user.registrationType
  };

  const qrCodeBuffer = await QRCode.toBuffer(JSON.stringify(qrData), {
    errorCorrectionLevel: 'H',
    type: 'png',
    width: 600
  });

  // Upload QR code to S3
  const s3Key = `qr-codes/${user.participantId}.png`;
  const uploadParams = {
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: s3Key,
    Body: qrCodeBuffer,
    ContentType: 'image/png',
    ACL: 'public-read'
  };

  await s3Client.send(new PutObjectCommand(uploadParams));
  const qrCodeUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3Key}`;

  // Update user
  user.paymentStatus = 'verified';
  user.qrCodeUrl = qrCodeUrl;
  user.verifiedAt = new Date();
  user.verifiedBy = req.user.id;
  await user.save();

  // Create payment record
  await Payment.create({
    user: user._id,
    amount: user.registrationType === 'both' ? 500 : user.registrationType === 'workshop' ? 400 : 300,
    status: 'verified',
    verifiedBy: req.user.id,
    verifiedAt: new Date()
  });

  // Send confirmation email
  try {
    await sendPaymentConfirmationEmail(user.email, user.name, user.participantId, qrCodeUrl);
  } catch (err) {
    console.error('Error sending confirmation email:', err);
  }

  // Update Google Sheets
  try {
    await googleSheets.appendRow([
      user.participantId,
      user.name,
      user.email,
      user.phone,
      user.college,
      user.registrationType,
      'Verified',
      new Date().toISOString()
    ]);
  } catch (err) {
    console.error('Error updating Google Sheets:', err);
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

/**
 * @desc    Reject payment
 * @route   POST /api/v1/admin/payment-verifications/:userId/reject
 * @access  Private/Admin
 */
exports.rejectPayment = asyncHandler(async (req, res, next) => {
  const { reason } = req.body;

  if (!reason) {
    return next(new ErrorResponse('Please provide a rejection reason', 400));
  }

  const user = await User.findById(req.params.userId);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  user.paymentStatus = 'rejected';
  user.rejectionReason = reason;
  await user.save();

  // Send rejection email
  try {
    await sendPaymentRejectionEmail(user.email, user.name, reason);
  } catch (err) {
    console.error('Error sending rejection email:', err);
  }

  res.status(200).json({
    success: true,
    data: user,
    message: 'Payment rejected successfully'
  });
});

/**
 * @desc    Get payment verification statistics
 * @route   GET /api/v1/admin/payment-verifications/stats
 * @access  Private/Admin
 */
exports.getPaymentStats = asyncHandler(async (req, res, next) => {
  const totalUsers = await User.countDocuments();
  const pendingPayments = await User.countDocuments({ paymentStatus: 'pending' });
  const verifiedPayments = await User.countDocuments({ paymentStatus: 'verified' });
  const rejectedPayments = await User.countDocuments({ paymentStatus: 'rejected' });

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      pending: pendingPayments,
      verified: verifiedPayments,
      rejected: rejectedPayments
    }
  });
});
