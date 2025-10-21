const nodemailer = require('nodemailer');
const colors = require('colors');

/**
 * Email Configuration for SMTP
 * Supports Gmail, AWS SES, and custom SMTP servers
 */

let transporter = null;

/**
 * Create and configure email transporter
 * @returns {Object} Nodemailer transporter
 */
const createTransporter = () => {
  try {
    // Validate required environment variables
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_PORT) {
      throw new Error('EMAIL_HOST and EMAIL_PORT are required');
    }

    const config = {
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: parseInt(process.env.EMAIL_PORT) === 465, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
      // Connection timeout
      connectionTimeout: 10000,
      // Socket timeout
      socketTimeout: 10000,
      // Pool settings
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
      // TLS options
      tls: {
        rejectUnauthorized: false, // Allow self-signed certificates
      },
    };

    transporter = nodemailer.createTransporter(config);

    console.log('✅ Email transporter configured'.green);
    console.log(`   Service: ${process.env.EMAIL_SERVICE || 'SMTP'}`.green);
    console.log(`   Host: ${process.env.EMAIL_HOST}`.green);
    console.log(`   Port: ${process.env.EMAIL_PORT}`.green);
    console.log(`   From: ${process.env.EMAIL_FROM}`.green);

    return transporter;
  } catch (error) {
    console.error('❌ Email transporter configuration failed:'.red, error.message);
    return null;
  }
};

/**
 * Get email transporter instance
 * @returns {Object|null} Nodemailer transporter
 */
const getTransporter = () => {
  if (!transporter) {
    transporter = createTransporter();
  }
  return transporter;
};

/**
 * Verify email configuration
 * @returns {Promise<boolean>}
 */
const verifyEmailConfig = async () => {
  try {
    const emailTransporter = getTransporter();
    
    if (!emailTransporter) {
      console.log('❌ Email transporter not configured'.red);
      return false;
    }

    console.log('📧 Verifying email configuration...'.cyan);
    await emailTransporter.verify();
    console.log('✅ Email configuration verified successfully'.green);
    return true;
  } catch (error) {
    console.error('❌ Email verification failed:'.red.bold);
    console.error('   Message:', error.message);
    
    if (error.message.includes('authentication') || error.message.includes('auth')) {
      console.error('\n💡 Solution:'.yellow);
      console.error('   1. Check EMAIL_USERNAME and EMAIL_PASSWORD in .env');
      console.error('   2. For Gmail: Use App Password, not regular password');
      console.error('   3. Enable 2-factor authentication and generate App Password');
      console.error('   4. Go to: https://myaccount.google.com/apppasswords\n');
    } else if (error.message.includes('ECONNECTION') || error.message.includes('ETIMEDOUT')) {
      console.error('\n💡 Solution:'.yellow);
      console.error('   1. Check EMAIL_HOST and EMAIL_PORT');
      console.error('   2. Verify internet connectivity');
      console.error('   3. Check firewall settings\n');
    }
    
    return false;
  }
};

/**
 * Send email
 * @param {Object} options - Email options
 * @param {string|string[]} options.to - Recipient email(s)
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text content
 * @param {string} options.html - HTML content
 * @param {string} options.from - Sender email (optional)
 * @param {Array} options.attachments - Email attachments (optional)
 * @returns {Promise<Object>}
 */
const sendEmail = async (options) => {
  try {
    const emailTransporter = getTransporter();

    if (!emailTransporter) {
      throw new Error('Email transporter not configured');
    }

    // Prepare email options
    const mailOptions = {
      from: options.from || `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
      to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      attachments: options.attachments || [],
    };

    // Add reply-to if specified
    if (options.replyTo) {
      mailOptions.replyTo = options.replyTo;
    }

    // Send email
    const info = await emailTransporter.sendMail(mailOptions);

    console.log('✅ Email sent successfully'.green);
    console.log(`   Message ID: ${info.messageId}`.gray);
    console.log(`   To: ${mailOptions.to}`.gray);
    console.log(`   Subject: ${mailOptions.subject}`.gray);

    return {
      success: true,
      messageId: info.messageId,
      response: info.response,
    };
  } catch (error) {
    console.error('❌ Email send failed:'.red, error.message);
    
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Send multiple emails (batch)
 * @param {Array} emails - Array of email options
 * @returns {Promise<Object>}
 */
const sendBulkEmails = async (emails) => {
  try {
    console.log(`📧 Sending ${emails.length} emails...`.cyan);
    
    const results = await Promise.allSettled(
      emails.map(email => sendEmail(email))
    );

    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
    const failed = results.length - successful;

    console.log(`✅ Bulk email complete: ${successful} sent, ${failed} failed`.green);

    return {
      total: emails.length,
      successful,
      failed,
      results,
    };
  } catch (error) {
    console.error('❌ Bulk email failed:'.red, error.message);
    return {
      total: emails.length,
      successful: 0,
      failed: emails.length,
      error: error.message,
    };
  }
};

/**
 * Get email configuration info
 * @returns {Object}
 */
const getEmailInfo = () => {
  return {
    configured: transporter !== null,
    service: process.env.EMAIL_SERVICE || 'SMTP',
    host: process.env.EMAIL_HOST || 'Not set',
    port: process.env.EMAIL_PORT || 'Not set',
    from: process.env.EMAIL_FROM || 'Not set',
    fromName: process.env.EMAIL_FROM_NAME || 'Not set',
  };
};

/**
 * Close email transporter
 */
const closeTransporter = () => {
  if (transporter) {
    transporter.close();
    transporter = null;
    console.log('👋 Email transporter closed'.yellow);
  }
};

// Initialize transporter on module load
createTransporter();

module.exports = {
  getTransporter,
  sendEmail,
  sendBulkEmails,
  verifyEmailConfig,
  getEmailInfo,
  closeTransporter,
};
