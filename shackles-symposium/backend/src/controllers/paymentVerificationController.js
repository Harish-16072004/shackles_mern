const Registration = require('../models/Registration');
const { generateQR } = require('../utils/qrGenerator');
const { uploadToS3 } = require('../utils/s3Upload');
const { sendEmail } = require('../utils/emailService');

// @desc    Get pending payment verifications
// @route   GET /api/v1/admin/registrations/pending-verification
// @access  Private/Admin
exports.getPendingVerifications = async (req, res) => {
  try {
    const pendingRegistrations = await Registration.find({
      verificationStatus: 'pending',
      paymentScreenshot: { $ne: null }
    })
      .populate('user', 'name email phone college department year')
      .populate('event', 'name category fees')
      .populate('workshop', 'title fees')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: pendingRegistrations.length,
      data: pendingRegistrations
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Verify payment (Approve or Reject)
// @route   PUT /api/v1/admin/registrations/:id/verify
// @access  Private/Admin
exports.verifyPayment = async (req, res) => {
  try {
    const { action, transactionId, rejectionReason } = req.body;
    const registrationId = req.params.id;

    // Validate action
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use "approve" or "reject"'
      });
    }

    // Find registration
    const registration = await Registration.findById(registrationId)
      .populate('user', 'name email phone college')
      .populate('event', 'name category date venue')
      .populate('workshop', 'title date venue');

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found'
      });
    }

    // Check if already verified
    if (registration.verificationStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Payment already ${registration.verificationStatus}`
      });
    }

    if (action === 'approve') {
      // Generate QR Code data
      const qrData = JSON.stringify({
        registrationNumber: registration.registrationNumber,
        userId: registration.user._id,
        name: registration.user.name,
        email: registration.user.email,
        eventId: registration.event?._id || registration.workshop?._id,
        eventName: registration.event?.name || registration.workshop?.title,
        type: registration.type,
        verifiedAt: new Date().toISOString()
      });

      // Generate QR Code image (returns buffer or base64)
      const qrCodeBuffer = await generateQR(qrData);

      // Prepare file object for S3 upload
      const qrFile = {
        buffer: qrCodeBuffer,
        originalname: `qr-${registration.registrationNumber}.png`,
        mimetype: 'image/png'
      };

      // Upload QR code to S3
      const qrFolder = process.env.S3_FOLDER_PARTICIPANT_QR || 'participant-qr-code';
      const qrUploadResult = await uploadToS3(qrFile, qrFolder);

      if (!qrUploadResult.success) {
        return res.status(500).json({
          success: false,
          message: 'Failed to upload QR code to S3'
        });
      }

      // Update registration
      registration.verificationStatus = 'approved';
      registration.paymentStatus = 'paid';
      registration.status = 'confirmed';
      registration.verifiedBy = req.user.id;
      registration.verifiedAt = new Date();
      registration.transactionId = transactionId || registration.transactionId;
      registration.qrCode = qrUploadResult.url;
      registration.qrCodeData = qrData;

      await registration.save();

      // Send confirmation email to user
      try {
        await sendEmail({
          to: registration.user.email,
          template: 'payment-verified',
          context: {
            name: registration.user.name,
            participantId: registration.registrationNumber
          }
        });
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
        // Don't fail the request if email fails
      }

      res.status(200).json({
        success: true,
        message: 'Payment approved successfully! QR code generated and sent to user.',
        data: registration
      });

    } else if (action === 'reject') {
      // Reject payment
      registration.verificationStatus = 'rejected';
      registration.paymentStatus = 'failed';
      registration.status = 'pending'; // Keep as pending, not cancelled
      registration.verifiedBy = req.user.id;
      registration.verifiedAt = new Date();
      registration.rejectionReason = rejectionReason || 'Payment verification failed';

      await registration.save();

      // Send rejection email
      try {
        await sendEmail({
          to: registration.user.email,
          template: 'payment-rejected',
          context: {
            name: registration.user.name
          }
        });
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
      }

      res.status(200).json({
        success: true,
        message: 'Payment rejected successfully',
        data: registration
      });
    }

  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
