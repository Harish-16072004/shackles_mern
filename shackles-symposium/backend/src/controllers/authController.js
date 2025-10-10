const User = require('../models/User');
const crypto = require('crypto');
const { sendEmail } = require('../utils/emailService');
const { uploadToS3 } = require('../middleware/upload');
const sessionService = require('../services/sessionService');
const cacheService = require('../services/cacheService');

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    // Debug: Log received data
    console.log('📝 Registration Request Body:', req.body);
    console.log('📎 File:', req.file ? 'File received' : 'No file');
    
    const { 
      name, 
      email, 
      phone, 
      password, 
      college, 
      department, 
      year, 
      collegeLocation,
      registrationType,
      amount,
      transactionId,
      termsAccepted
    } = req.body;

    // Validate required fields (note: termsAccepted comes as string from FormData)
    if (!name || !email || !phone || !password || !college || !department || 
        !year || !collegeLocation || !registrationType || !transactionId) {
      console.log('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }
    
    // Check termsAccepted (handle both boolean and string)
    const termsAcceptedBool = termsAccepted === true || termsAccepted === 'true';
    if (!termsAcceptedBool) {
      console.log('❌ Terms not accepted');
      return res.status(400).json({
        success: false,
        message: 'Please accept the terms and conditions'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ User already exists with email:', email);
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Check if payment screenshot was uploaded
    if (!req.file) {
      console.log('❌ No payment screenshot uploaded');
      return res.status(400).json({
        success: false,
        message: 'Please upload payment screenshot'
      });
    }

    console.log('✅ All validations passed, uploading to S3...');

    // Upload file to S3
    let paymentScreenshotUrl;
    try {
      paymentScreenshotUrl = await uploadToS3(req.file);
      console.log('✅ File uploaded to S3:', paymentScreenshotUrl);
    } catch (uploadError) {
      console.error('❌ S3 upload error:', uploadError);
      return res.status(500).json({
        success: false,
        message: 'Error uploading payment screenshot'
      });
    }

    console.log('✅ Creating user in database...');

    // Create user with additional fields
    const user = await User.create({
      name,
      email,
      phone,
      password,
      college,
      department,
      year,
      collegeLocation,
      registrationType,
      paymentAmount: amount,
      transactionId,
      paymentScreenshot: paymentScreenshotUrl, // S3 URL
      paymentStatus: 'pending', // Will be verified by admin
      termsAccepted: termsAcceptedBool
    });

    // Send welcome email
    try {
      await sendEmail({
        to: user.email,
        subject: 'Registration Received - SHACKLES 2025!',
        template: 'registration-pending',
        context: {
          name: user.name,
          registrationType: registrationType,
          amount: amount,
          transactionId: transactionId
        }
      });
    } catch (emailError) {
      console.error('Error sending registration email:', emailError);
    }

    // Don't send token yet - user will login after admin verification
    res.status(201).json({
      success: true,
      message: 'Registration submitted successfully. You will be notified via email after verification.',
      data: {
        email: user.email,
        registrationType: user.registrationType,
        amount: user.paymentAmount
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    console.log('🔐 Login attempt:', req.body);
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      console.log('❌ Missing email or password');
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    console.log('🔍 Looking for user with email:', email);
    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      console.log('❌ User not found');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('✅ User found, checking password...');
    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      console.log('❌ Password mismatch');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('✅ Login successful!');
    
    // Create session in Redis
    try {
      const token = user.getSignedJwtToken();
      const sessionId = await sessionService.createSession({
        _id: user._id,
        email: user.email,
        role: user.role,
        name: user.name,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }, token);
      
      // Attach session ID to response
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });
      
      console.log('✅ Session created:', sessionId);
    } catch (sessionError) {
      console.error('Session creation failed:', sessionError.message);
      // Continue without session - JWT still works
    }
    
    sendTokenResponse(user, 200, res, 'Login successful');
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/v1/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  try {
    // Delete Redis session
    const sessionId = req.cookies.sessionId;
    if (sessionId) {
      await sessionService.deleteSession(sessionId);
      console.log('✅ Session deleted:', sessionId);
    }
    
    // Clear user cache
    if (req.user?.id) {
      await cacheService.delete(`cache:user:${req.user.id}`);
    }
    
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true
    });
    
    res.cookie('sessionId', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true
    });

    res.status(200).json({
      success: true,
      message: 'Logout successful',
      data: {}
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update password
// @route   PUT /api/v1/auth/update-password
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(401).json({
        success: false,
        message: 'Password is incorrect'
      });
    }

    user.password = req.body.newPassword;
    await user.save();

    sendTokenResponse(user, 200, res, 'Password updated successfully');
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/v1/auth/update-profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      college: req.body.college,
      department: req.body.department,
      year: req.body.year
    };

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Forgot password
// @route   POST /api/v1/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'There is no user with that email'
      });
    }

    // Get reset token
    const resetToken = user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    // Create reset url
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: '🔒 Password Reset Request - SHACKLES 2025',
        template: 'password-reset',
        context: {
          name: user.name,
          resetUrl
        }
      });

      res.status(200).json({
        success: true,
        message: 'Password reset email sent successfully. Please check your inbox.'
      });
    } catch (err) {
      console.log(err);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;

      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        success: false,
        message: 'Email could not be sent'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reset password
// @route   PUT /api/v1/auth/reset-password/:resetToken
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resetToken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    sendTokenResponse(user, 200, res, 'Password reset successful');
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res, message) => {
  // Create token
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      message,
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
};
