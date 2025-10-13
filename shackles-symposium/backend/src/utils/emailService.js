const nodemailer = require('nodemailer');

// Create transporter with proper error handling
const createTransporter = () => {
  try {
    // Check if email is configured
    const emailUser = process.env.EMAIL_USERNAME || process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASSWORD;
    
    if (!emailUser || !emailPass) {
      console.log('ℹ️  Email not configured - email sending is disabled');
      console.log('   To enable: Set EMAIL_USERNAME and EMAIL_PASSWORD in .env');
      return null;
    }

    // Gmail configuration
    if (process.env.EMAIL_SERVICE === 'gmail') {
      console.log('📧 Email configured: Gmail service');
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: emailUser,
          pass: emailPass
        }
      });
    }

    // Generic SMTP configuration
    const smtpHost = process.env.EMAIL_HOST || process.env.SMTP_HOST;
    const smtpPort = process.env.EMAIL_PORT || process.env.SMTP_PORT || 587;
    
    if (!smtpHost) {
      console.log('ℹ️  SMTP host not configured - email sending is disabled');
      return null;
    }

    console.log(`📧 Email configured: SMTP (${smtpHost}:${smtpPort})`);
    return nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort),
      secure: parseInt(smtpPort) === 465,
      auth: {
        user: emailUser,
        pass: emailPass
      }
    });
  } catch (error) {
    console.error('❌ Email transporter creation failed:', error.message);
    return null;
  }
};

// Email templates
const emailTemplates = {
  'registration-pending': (context) => ({
    subject: 'Registration Received - SHACKLES 25-26',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta http-equiv="X-UA-Compatible" content="ie=edge">
          <title>Registration Confirmation | Shackles 25-26</title>
          <!--[if !mso]><!-->
          <link href="https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
          <!--<![endif]-->
          <style type="text/css">
              body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
              table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
              img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
              table { border-collapse: collapse !important; }
              body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; }
              a[x-apple-data-detectors] {
                  color: inherit !important;
                  text-decoration: none !important;
                  font-size: inherit !important;
                  font-family: inherit !important;
                  font-weight: inherit !important;
                  line-height: inherit !important;
              }

              /* Responsive Styles */
              @media screen and (max-width: 600px) {
                  .email-container {
                      width: 100% !important;
                      max-width: 100% !important;
                      margin: auto !important;
                  }
              }
          </style>
      </head>
      <body style="margin: 0 !important; padding: 0 !important; background-color: #1e1e1e;">
          <!-- Visually Hidden Preheader Text -->
          <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
              Thank you for registering for SHACKLES 25-26!
          </div>

          <center>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" width="600" class="email-container" style="margin: auto;">
                  <!-- HEADER SECTION -->
                  <tr>
                      <td align="center" style="padding: 0px; background-color: #B71C1C; background-image: linear-gradient(to bottom, #B71C1C, #000000);">
                          <!--[if gte mso 9]>
                              <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;">
                              <v:fill type="gradient" color="#B71C1C" color2="#000000" angle="90" />
                              <v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0">
                          <![endif]-->
                          <div style="padding: 40px 20px;">
                              <img src="https://i.postimg.cc/bYHRcQtK/SHACKLES-25-26.png" alt="SHACKLES 25-26" width="350" style="display: block; margin: 0 auto; max-width: 100%; height: auto; border: 0;">
                              <p style="margin: 10px 0 0; font-family: 'Orbitron', sans-serif; font-size: 14px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase;">
                                  MECHANICAL ENGINEERING ASSOCIATION
                              </p>
                              <p style="margin: 5px 0 0; font-family: 'Orbitron', sans-serif; font-size: 12px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase;">
                                  ACGCET
                              </p>
                          </div>
                          <!--[if gte mso 9]>
                              </v:textbox>
                          </v:rect>
                          <![endif]-->
                      </td>
                  </tr>
                  <!-- END HEADER SECTION -->

                  <!-- BODY SECTION -->
                  <tr>
                      <td bgcolor="#ffffff" style="padding: 40px 30px;">
                          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                              <tr>
                                  <td style="font-family: 'Rajdhani', sans-serif; font-size: 16px; color: #333333; line-height: 24px;">
                                      <p style="margin: 0 0 25px;">Dear ${context.name},</p>
                                      <p style="margin: 0 0 25px;">Thank you for registering for SHACKLES 25-26. You will be notified after the payment verification by our backend team.</p>
                                      <p style="margin: 0 0 5px;">With regards,</p>
                                      <p style="margin: 0; font-weight: bold;">Mechanical Engineering Association</p>
                                      <p style="margin: 0; font-weight: bold;">ACGCET</p>
                                  </td>
                              </tr>
                          </table>
                      </td>
                  </tr>
                  <!-- END BODY SECTION -->

                  <!-- FOOTER SECTION -->
                  <tr>
                      <td align="center" style="padding: 0px; background-color: #008486; background-image: linear-gradient(to top, #004d40, #000000);">
                           <!--[if gte mso 9]>
                          <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;">
                              <v:fill type="gradient" color="#004d40" color2="#000000" angle="270" />
                              <v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0">
                          <![endif]-->
                          <div style="padding: 30px 20px;">
                              <p style="margin: 0; font-family: 'Orbitron', sans-serif; font-size: 12px; line-height: 18px; color: #ffffff;">
                                  &copy; 2025 MECHANICAL ENGINEERING ASSOCIATION. All rights Reserved
                              </p>
                              <p style="margin: 15px 0 10px; font-family: 'Orbitron', sans-serif; font-size: 14px; line-height: 20px; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
                                  Follow us on
                              </p>
                              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                                  <tr>
                                      <!-- Social Icons -->
                                      <td style="padding: 0 10px;">
                                          <a href="https://www.instagram.com/shackles_acgcet_?igsh=MWZ6d2dqZ3FsM3BhMw==" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/instagram-new--v1.png" alt="Instagram" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                      <td style="padding: 0 10px;">
                                          <a href="https://www.linkedin.com/company/mechanical-engineering-association-of-acgcet/" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/linkedin.png" alt="LinkedIn" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                      <td style="padding: 0 10px;">
                                          <a href="https://x.com/MechAsso_ACGCET?t=7iqO_nxQg1f51Zk_9kr9bg&s=09" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/twitterx--v1.png" alt="X" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                      <td style="padding: 0 10px;">
                                          <a href="http://www.shackles.online" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/globe.png" alt="Website" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                  </tr>
                              </table>
                          </div>
                          <!--[if gte mso 9]>
                              </v:textbox>
                          </v:rect>
                          <![endif]-->
                      </td>
                  </tr>
                  <!-- END FOOTER SECTION -->
              </table>
          </center>
      </body>
      </html>
    `
  }),

  'payment-verified': (context) => ({
    subject: 'Payment Verified - Welcome to SHACKLES 25-26!',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta http-equiv="X-UA-Compatible" content="ie=edge">
          <title>Payment Verified | Shackles 25-26</title>
          <!--[if !mso]><!-->
          <link href="https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
          <!--<![endif]-->
          <style type="text/css">
              body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
              table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
              img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
              table { border-collapse: collapse !important; }
              body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; }
              a[x-apple-data-detectors] {
                  color: inherit !important;
                  text-decoration: none !important;
                  font-size: inherit !important;
                  font-family: inherit !important;
                  font-weight: inherit !important;
                  line-height: inherit !important;
              }
              @media screen and (max-width: 600px) {
                  .email-container {
                      width: 100% !important;
                      max-width: 100% !important;
                      margin: auto !important;
                  }
              }
          </style>
      </head>
      <body style="margin: 0 !important; padding: 0 !important; background-color: #1e1e1e;">
          <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
              Your payment has been verified for SHACKLES 25-26!
          </div>
          <center>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" width="600" class="email-container" style="margin: auto;">
                  <tr>
                      <td align="center" style="padding: 0px; background-color: #B71C1C; background-image: linear-gradient(to bottom, #B71C1C, #000000);">
                          <!--[if gte mso 9]>
                              <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;">
                              <v:fill type="gradient" color="#B71C1C" color2="#000000" angle="90" />
                              <v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0">
                          <![endif]-->
                          <div style="padding: 40px 20px;">
                              <img src="https://i.postimg.cc/bYHRcQtK/SHACKLES-25-26.png" alt="SHACKLES 25-26" width="350" style="display: block; margin: 0 auto; max-width: 100%; height: auto; border: 0;">
                              <p style="margin: 10px 0 0; font-family: 'Orbitron', sans-serif; font-size: 14px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase;">
                                  MECHANICAL ENGINEERING ASSOCIATION
                              </p>
                              <p style="margin: 5px 0 0; font-family: 'Orbitron', sans-serif; font-size: 12px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase;">
                                  ACGCET
                              </p>
                          </div>
                          <!--[if gte mso 9]>
                              </v:textbox>
                          </v:rect>
                          <![endif]-->
                      </td>
                  </tr>
                  <tr>
                      <td bgcolor="#ffffff" style="padding: 40px 30px;">
                          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                              <tr>
                                  <td style="font-family: 'Rajdhani', sans-serif; font-size: 16px; color: #333333; line-height: 24px;">
                                      <p style="margin: 0 0 25px;">Dear ${context.name},</p>
                                      <p style="margin: 0 0 25px;">Congratulations! Your payment for SHACKLES 25-26 has been successfully verified.</p>
                                      <p style="margin: 0 0 25px;"><strong>Your Participant ID:</strong> <span style="color: #B71C1C; font-weight: bold; font-size: 18px;">${context.participantId}</span></p>
                                      <p style="margin: 0 0 15px;"><strong>Registration Details:</strong></p>
                                      <ul style="margin: 0 0 25px; padding-left: 20px;">
                                          <li>Registration Type: <strong>${context.registrationType?.toUpperCase()}</strong></li>
                                          <li>Amount Paid: <strong>₹${context.amount}</strong></li>
                                          <li>Transaction ID: <strong>${context.transactionId}</strong></li>
                                      </ul>
                                      <p style="margin: 0 0 25px;">You can now access your profile and view your unique QR code for event check-in.</p>
                                      <p style="margin: 0 0 5px;">With regards,</p>
                                      <p style="margin: 0; font-weight: bold;">Mechanical Engineering Association</p>
                                      <p style="margin: 0; font-weight: bold;">ACGCET</p>
                                  </td>
                              </tr>
                          </table>
                      </td>
                  </tr>
                  <tr>
                      <td align="center" style="padding: 0px; background-color: #008486; background-image: linear-gradient(to top, #004d40, #000000);">
                           <!--[if gte mso 9]>
                          <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;">
                              <v:fill type="gradient" color="#004d40" color2="#000000" angle="270" />
                              <v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0">
                          <![endif]-->
                          <div style="padding: 30px 20px;">
                              <p style="margin: 0; font-family: 'Orbitron', sans-serif; font-size: 12px; line-height: 18px; color: #ffffff;">
                                  &copy; 2025 MECHANICAL ENGINEERING ASSOCIATION. All rights Reserved
                              </p>
                              <p style="margin: 15px 0 10px; font-family: 'Orbitron', sans-serif; font-size: 14px; line-height: 20px; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
                                  Follow us on
                              </p>
                              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                                  <tr>
                                      <td style="padding: 0 10px;">
                                          <a href="https://www.instagram.com/shackles_acgcet_?igsh=MWZ6d2dqZ3FsM3BhMw==" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/instagram-new--v1.png" alt="Instagram" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                      <td style="padding: 0 10px;">
                                          <a href="https://www.linkedin.com/company/mechanical-engineering-association-of-acgcet/" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/linkedin.png" alt="LinkedIn" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                      <td style="padding: 0 10px;">
                                          <a href="https://x.com/MechAsso_ACGCET?t=7iqO_nxQg1f51Zk_9kr9bg&s=09" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/twitterx--v1.png" alt="X" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                      <td style="padding: 0 10px;">
                                          <a href="http://www.shackles.online" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/globe.png" alt="Website" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                  </tr>
                              </table>
                          </div>
                          <!--[if gte mso 9]>
                              </v:textbox>
                          </v:rect>
                          <![endif]-->
                      </td>
                  </tr>
              </table>
          </center>
      </body>
      </html>
    `
  }),

  'payment-rejected': (context) => ({
    subject: '⚠️ Payment Verification Issue - SHACKLES 2025',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background: #f4f4f4; }
          .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%); color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; }
          .warning-box { background: #fff3cd; padding: 20px; border-left: 4px solid #ffc107; margin: 20px 0; border-radius: 5px; }
          .info-box { background: #f8f9fa; padding: 20px; border-left: 4px solid #dc3545; margin: 20px 0; border-radius: 5px; }
          .button { display: inline-block; padding: 12px 30px; background: #00D7A1; color: white; text-decoration: none; border-radius: 25px; margin: 20px 0; font-weight: bold; }
          .footer { background: #2a2a2a; color: #aaa; padding: 20px; text-align: center; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ PAYMENT VERIFICATION ISSUE</h1>
          </div>
          <div class="content">
            <h2>Hello ${context.name},</h2>
            <p>We regret to inform you that your payment verification for SHACKLES 2025 could not be completed.</p>
            
            <div class="info-box">
              <p><strong>Reason:</strong></p>
              <p style="font-size: 16px;">${context.reason || 'Payment verification failed'}</p>
            </div>

            <div class="warning-box">
              <p><strong>🔄 What You Need to Do:</strong></p>
              <ol>
                <li>Review the reason mentioned above</li>
                <li>Ensure your payment screenshot is clear and readable</li>
                <li>Verify your transaction ID matches your bank statement</li>
                <li>Resubmit your payment details through your profile</li>
              </ol>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login" class="button">
                🔄 Resubmit Payment Details
              </a>
            </div>

            <p style="background: #e7f3ff; padding: 15px; border-left: 4px solid #2196f3; border-radius: 5px;">
              <strong>💡 Need Help?</strong><br>
              If you believe this is an error or need assistance, please contact our support team with your transaction details.
            </p>

            <p style="margin-top: 20px;">We apologize for any inconvenience and look forward to welcoming you at SHACKLES 2025!</p>
          </div>
          <div class="footer">
            <p><strong>SHACKLES 2025</strong> - Support Team</p>
            <p>📧 shackles@acgcet.ac.in | 📞 Contact: +91 XXXXX XXXXX</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  'password-reset': (context) => ({
    subject: 'Reset Your Password - SHACKLES 25-26',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta http-equiv="X-UA-Compatible" content="ie=edge">
          <title>Reset Your Password | Shackles 25-26</title>
          <!--[if !mso]><!-->
          <link href="https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
          <!--<![endif]-->
          <style type="text/css">
              body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
              table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
              img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
              table { border-collapse: collapse !important; }
              body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; }
              a[x-apple-data-detectors] {
                  color: inherit !important;
                  text-decoration: none !important;
                  font-size: inherit !important;
                  font-family: inherit !important;
                  font-weight: inherit !important;
                  line-height: inherit !important;
              }
              @media screen and (max-width: 600px) {
                  .email-container {
                      width: 100% !important;
                      max-width: 100% !important;
                      margin: auto !important;
                  }
              }
          </style>
      </head>
      <body style="margin: 0 !important; padding: 0 !important; background-color: #1e1e1e;">
          <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
              Reset your password for SHACKLES 25-26.
          </div>
          <center>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" width="600" class="email-container" style="margin: auto;">
                  <tr>
                      <td align="center" style="padding: 0px; background-color: #B71C1C; background-image: linear-gradient(to bottom, #B71C1C, #000000);">
                          <!--[if gte mso 9]>
                              <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;">
                              <v:fill type="gradient" color="#B71C1C" color2="#000000" angle="90" />
                              <v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0">
                          <![endif]-->
                          <div style="padding: 40px 20px;">
                              <img src="https://i.postimg.cc/bYHRcQtK/SHACKLES-25-26.png" alt="SHACKLES 25-26" width="350" style="display: block; margin: 0 auto; max-width: 100%; height: auto; border: 0;">
                              <p style="margin: 10px 0 0; font-family: 'Orbitron', sans-serif; font-size: 14px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase;">
                                  MECHANICAL ENGINEERING ASSOCIATION
                              </p>
                              <p style="margin: 5px 0 0; font-family: 'Orbitron', sans-serif; font-size: 12px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase;">
                                  ACGCET
                              </p>
                          </div>
                          <!--[if gte mso 9]>
                              </v:textbox>
                              </v:rect>
                          <![endif]-->
                      </td>
                  </tr>
                  <tr>
                      <td bgcolor="#ffffff" style="padding: 40px 30px;">
                          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                              <tr>
                                  <td style="font-family: 'Rajdhani', sans-serif; font-size: 16px; color: #333333; line-height: 24px;">
                                      <h1 style="margin: 0 0 20px; font-size: 24px; font-weight: bold; text-align: center;">Reset Your Password</h1>
                                      <p style="margin: 0 0 25px;">Hello ${context.name},</p>
                                      <p style="margin: 0 0 25px;">We received a request to reset the password for your account. Click the button below to set a new password. This link is valid for 10 minutes.</p>
                                      
                                      <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin: 30px auto;">
                                          <tr>
                                              <td style="border-radius: 5px; background: #B71C1C; text-align: center;">
                                                  <a href="${context.resetUrl}" target="_blank" style="font-size: 16px; font-family: 'Rajdhani', sans-serif; font-weight: bold; color: #ffffff; text-decoration: none; padding: 15px 30px; border-radius: 5px; display: inline-block; border: 1px solid #B71C1C;">
                                                      Reset Your Password
                                                  </a>
                                              </td>
                                          </tr>
                                      </table>

                                      <p style="margin: 25px 0;">If you did not request a password reset, please ignore this email or contact our support team if you have any concerns.</p>
                                      
                                      <p style="margin: 0 0 5px;">With regards,</p>
                                      <p style="margin: 0; font-weight: bold;">Mechanical Engineering Association</p>
                                      <p style="margin: 0; font-weight: bold;">ACGCET</p>
                                  </td>
                              </tr>
                          </table>
                      </td>
                  </tr>
                  <tr>
                      <td align="center" style="padding: 0px; background-color: #008486; background-image: linear-gradient(to top, #004d40, #000000);">
                           <!--[if gte mso 9]>
                          <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;">
                              <v:fill type="gradient" color="#004d40" color2="#000000" angle="270" />
                              <v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0">
                          <![endif]-->
                          <div style="padding: 30px 20px;">
                              <p style="margin: 0; font-family: 'Orbitron', sans-serif; font-size: 12px; line-height: 18px; color: #ffffff;">
                                  &copy; 2025 MECHANICAL ENGINEERING ASSOCIATION. All rights Reserved
                              </p>
                              <p style="margin: 15px 0 10px; font-family: 'Orbitron', sans-serif; font-size: 14px; line-height: 20px; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
                                  Follow us on
                              </p>
                              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                                  <tr>
                                      <td style="padding: 0 10px;">
                                          <a href="https://www.instagram.com/shackles_acgcet_?igsh=MWZ6d2dqZ3FsM3BhMw==" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/instagram-new--v1.png" alt="Instagram" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                      <td style="padding: 0 10px;">
                                          <a href="https://www.linkedin.com/company/mechanical-engineering-association-of-acgcet/" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/linkedin.png" alt="LinkedIn" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                      <td style="padding: 0 10px;">
                                          <a href="https://x.com/MechAsso_ACGCET?t=7iqO_nxQg1f51Zk_9kr9bg&s=09" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/twitterx--v1.png" alt="X" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                      <td style="padding: 0 10px;">
                                          <a href="http://www.shackles.online" target="_blank">
                                              <img src="https://img.icons8.com/ios-filled/50/ffffff/globe.png" alt="Website" width="28" style="display: block; border: 0;">
                                          </a>
                                      </td>
                                  </tr>
                              </table>
                          </div>
                          <!--[if gte mso 9]>
                              </v:textbox>
                          </v:rect>
                          <![endif]-->
                      </td>
                  </tr>
              </table>
          </center>
      </body>
      </html>
    `
  }),

  'bulk': (context) => ({
    subject: context.subject || 'Important Announcement - SHACKLES 2025',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background: #f4f4f4; }
          .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #E31B6C 0%, #FF3385 100%); color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; }
          .message-box { background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; }
          .footer { background: #2a2a2a; color: #aaa; padding: 20px; text-align: center; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📢 ANNOUNCEMENT</h1>
            <p style="margin: 10px 0 0 0;">SHACKLES 2025</p>
          </div>
          <div class="content">
            <h2>Hello ${context.name},</h2>
            <div class="message-box">
              ${context.message}
            </div>
            <p style="margin-top: 20px;">Thank you for being part of SHACKLES 2025!</p>
          </div>
          <div class="footer">
            <p><strong>SHACKLES 2025</strong></p>
            <p>ACGCET, Karaikudi</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

// Main send email function with template support
exports.sendEmail = async (options) => {
  try {
    const transporter = createTransporter();
    
    // If email is not configured, skip sending but don't fail
    if (!transporter) {
      console.log('ℹ️  Email not configured - skipping email to:', options.to || options.email);
      return { skipped: true, message: 'Email service not configured' };
    }

    // Support both old and new parameter formats
    const recipientEmail = options.to || options.email;
    let subject = options.subject;
    let htmlContent = options.message || options.html;

    // If template is specified, use it
    if (options.template && emailTemplates[options.template]) {
      const template = emailTemplates[options.template](options.context || {});
      subject = options.subject || template.subject;
      htmlContent = template.html;
    }

    // Validate required fields
    if (!recipientEmail) {
      console.error('❌ Email send failed: No recipient specified');
      return { error: 'No recipient email address' };
    }

    if (!subject || !htmlContent) {
      console.error('❌ Email send failed: Missing subject or content');
      return { error: 'Missing email subject or content' };
    }

    // Prepare email message
    const emailFrom = process.env.EMAIL_FROM || process.env.EMAIL_USERNAME || process.env.EMAIL_USER;
    const emailFromName = process.env.EMAIL_FROM_NAME || 'SHACKLES 2025';

    const message = {
      from: `${emailFromName} <${emailFrom}>`,
      to: recipientEmail,
      subject: subject,
      html: htmlContent
    };

    // Send email
    const info = await transporter.sendMail(message);
    console.log(`✅ Email sent successfully to ${recipientEmail}:`, info.messageId);
    
    return { 
      success: true, 
      messageId: info.messageId,
      recipient: recipientEmail
    };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    console.error('   Recipient:', options.to || options.email);
    console.error('   Template:', options.template || 'custom');
    
    // Don't throw error - just log it so registration/operations can continue
    return { 
      error: error.message,
      recipient: options.to || options.email
    };
  }
};

// Welcome email template
exports.sendWelcomeEmail = async (user) => {
  const message = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f4f4f4; }
        .button { display: inline-block; padding: 10px 30px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to SHACKLES 2025</h1>
        </div>
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>Thank you for registering for SHACKLES 2025 - National Level Technical & Non-Technical Symposium!</p>
          <p>Your account has been successfully created. You can now:</p>
          <ul>
            <li>Browse and register for events</li>
            <li>Participate in workshops</li>
            <li>Track your registrations</li>
            <li>Download tickets</li>
          </ul>
          <p>We're excited to have you join us for this amazing event!</p>
          <a href="${process.env.FRONTEND_URL}/events" class="button">Explore Events</a>
        </div>
        <div class="footer">
          <p>Department of Mechanical Engineering</p>
          <p>Parisutham Institute of Technology and Science</p>
          <p>If you have any questions, contact us at shackles@pits.edu.in</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await exports.sendEmail({
    email: user.email,
    subject: 'Welcome to SHACKLES 2025!',
    message
  });
};

// Payment success email
exports.sendPaymentSuccessEmail = async (user, registration, payment) => {
  const message = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10B981; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f4f4f4; }
        .details { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #10B981; }
        .button { display: inline-block; padding: 10px 30px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✓ Payment Successful!</h1>
        </div>
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>Your payment has been successfully processed!</p>
          
          <div class="details">
            <h3>Payment Details:</h3>
            <p><strong>Transaction ID:</strong> ${payment.transactionId}</p>
            <p><strong>Amount Paid:</strong> ₹${payment.amount}</p>
            <p><strong>Payment Method:</strong> ${payment.method}</p>
            <p><strong>Date:</strong> ${new Date(payment.paidAt).toLocaleDateString()}</p>
          </div>

          <div class="details">
            <h3>Registration Details:</h3>
            <p><strong>Registration Number:</strong> ${registration.registrationNumber}</p>
            <p><strong>Event:</strong> ${registration.event?.name}</p>
            <p><strong>Status:</strong> Confirmed</p>
          </div>

          <p>You can download your ticket from your dashboard.</p>
          <a href="${process.env.FRONTEND_URL}/profile" class="button">Download Ticket</a>
        </div>
        <div class="footer">
          <p>SHACKLES 2025 - Parisutham Institute of Technology and Science</p>
          <p>Contact: shackles@pits.edu.in</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await exports.sendEmail({
    email: user.email,
    subject: 'Payment Successful - SHACKLES 2025',
    message
  });
};

// Password reset email
exports.sendPasswordResetEmail = async (user, resetUrl) => {
  const message = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #EF4444; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f4f4f4; }
        .button { display: inline-block; padding: 10px 30px; background: #EF4444; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .warning { background: #FEF2F2; border-left: 4px solid #EF4444; padding: 15px; margin: 15px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Reset Request</h1>
        </div>
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>You are receiving this email because you (or someone else) has requested a password reset for your account.</p>
          <p>Please click the button below to reset your password:</p>
          <a href="${resetUrl}" class="button">Reset Password</a>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all;">${resetUrl}</p>
          
          <div class="warning">
            <strong>⚠ Important:</strong>
            <ul>
              <li>This link will expire in 10 minutes</li>
              <li>If you didn't request this, please ignore this email</li>
              <li>Your password will not change unless you click the link above</li>
            </ul>
          </div>
        </div>
        <div class="footer">
          <p>SHACKLES 2025 Security Team</p>
          <p>If you need assistance, contact: support@pits.edu.in</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await exports.sendEmail({
    email: user.email,
    subject: 'Password Reset Request - SHACKLES 2025',
    message
  });
};

// Bulk email
exports.sendBulkEmail = async (recipients, subject, htmlContent) => {
  try {
    const transporter = createTransporter();

    const promises = recipients.map(email => {
      return transporter.sendMail({
        from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
        to: email,
        subject: subject,
        html: htmlContent
      });
    });

    const results = await Promise.allSettled(promises);
    
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    return {
      total: recipients.length,
      successful,
      failed,
      results
    };
  } catch (error) {
    console.error('Bulk email error:', error);
    throw error;
  }
};
