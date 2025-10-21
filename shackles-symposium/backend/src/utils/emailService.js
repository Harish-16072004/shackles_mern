const { sendEmail } = require('../config/email');

/**
 * Email Service Utility
 * Provides pre-configured email templates for common scenarios
 */

/**
 * Send registration confirmation email (Registration Pending)
 * @param {Object} user - User object
 * @param {string} user.email - User email
 * @param {string} user.name - User name
 * @param {string} user.participantId - Participant ID
 * @returns {Promise<Object>}
 */
const sendRegistrationEmail = async (user) => {
  const subject = 'Registration Confirmation | SHACKLES 25-26';
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Registration Confirmation | Shackles 25-26</title>
    
    <style type="text/css">
        @import url('https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap');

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
    <link href="https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0 !important; padding: 0 !important; background-color: #1e1e1e;">
    <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
        Thank you for registering for SHACKLES 25-26!
    </div>

    <center>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" width="600" class="email-container" style="margin: auto;">
            <tr>
                <td align="center" style="padding: 0px; background-color: #B71C1C; background-image: linear-gradient(to bottom, #B71C1C, #000000);">
                    <div style="padding: 40px 20px; text-align: center;">
                        <img src="https://raw.githubusercontent.com/Harish-16072004/Public_images/main/SHACKLES%2025-26.png" alt="SHACKLES 25-26" width="350" style="display: block; margin: 0 auto; max-width: 100%; height: auto; border: 0;">
                        <p style="margin: 10px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            MECHANICAL ENGINEERING ASSOCIATION
                        </p>
                         <p style="margin: 5px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            ACGCET
                        </p>
                    </div>
                </td>
            </tr>
            <tr>
                <td bgcolor="#ffffff" style="padding: 40px 30px;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                        <tr>
                            <td style="font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 16px; color: #333333; line-height: 24px;">
                                <p style="margin: 0 0 25px;">Dear ${user.name},</p>
                                <p style="margin: 0 0 25px;">Thank you for registering for SHACKLES 25-26. You will be notified after the payment verification by our backend team.</p>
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
                    <div style="padding: 30px 20px;">
                        <p style="margin: 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; line-height: 18px; color: #ffffff;">
                            &copy; 2025 MECHANICAL ENGINEERING ASSOCIATION. All rights reserved.
                        </p>
                        <p style="margin: 15px 0 10px; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; line-height: 20px; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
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
                </td>
            </tr>
        </table>
    </center>
</body>
</html>
  `;

  return sendEmail({
    to: user.email,
    subject,
    html,
    text: `Thank you for registering for SHACKLES 25-26. You will be notified after payment verification.`,
  });
};

/**
 * Send password reset email
 * @param {Object} options
 * @param {string} options.email - User email
 * @param {string} options.resetToken - Password reset token
 * @param {string} options.name - User name
 * @returns {Promise<Object>}
 */
const sendPasswordResetEmail = async ({ email, resetToken, name }) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  const subject = 'Reset Your Password | SHACKLES 25-26';
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Reset Your Password | Shackles 25-26</title>
    
    <style type="text/css">
        @import url('https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap');
        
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
    <link href="https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0 !important; padding: 0 !important; background-color: #1e1e1e;">
    <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
        Reset your password for your SHACKLES 25-26 account.
    </div>

    <center>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" width="600" class="email-container" style="margin: auto;">
            <tr>
                <td align="center" style="padding: 0px; background-color: #B71C1C; background-image: linear-gradient(to bottom, #B71C1C, #000000);">
                    <div style="padding: 40px 20px; text-align: center;">
                        <img src="https://raw.githubusercontent.com/Harish-16072004/Public_images/main/SHACKLES%2025-26.png" alt="SHACKLES 25-26" width="350" style="display: block; margin: 0 auto; max-width: 100%; height: auto; border: 0;">
                        <p style="margin: 10px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            MECHANICAL ENGINEERING ASSOCIATION
                        </p>
                         <p style="margin: 5px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            ACGCET
                        </p>
                    </div>
                </td>
            </tr>
            <tr>
                <td bgcolor="#ffffff" style="padding: 40px 30px;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                        <tr>
                            <td style="font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 16px; color: #333333; line-height: 24px;">
                                <h1 style="margin: 0 0 20px; font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 24px; font-weight: bold; text-align: center; color: #333333;">Password Reset</h1>
                                <p style="margin: 0 0 25px;">Hello ${name},</p>
                                <p style="margin: 0 0 20px;">We received a request to reset the password for your account. You can reset your password by clicking the button below:</p>
                                
                                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin: 30px auto;">
                                    <tr>
                                        <td align="center" style="border-radius: 5px; background-color: #B71C1C;">
                                            <a href="${resetUrl}" target="_blank" style="font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 16px; font-weight: bold; color: #ffffff; text-decoration: none; padding: 15px 40px; border: 1px solid #B71C1C; border-radius: 5px; display: inline-block;">
                                                Reset Password
                                            </a>
                                        </td>
                                    </tr>
                                </table>

                                <p style="margin: 25px 0;">If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>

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
                    <div style="padding: 30px 20px;">
                        <p style="margin: 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; line-height: 18px; color: #ffffff;">
                            &copy; 2025 MECHANICAL ENGINEERING ASSOCIATION. All rights reserved.
                        </p>
                        <p style="margin: 15px 0 10px; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; line-height: 20px; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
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
                </td>
            </tr>
        </table>
    </center>
</body>
</html>
  `;

  return sendEmail({
    to: email,
    subject,
    html,
    text: `Reset your password: ${resetUrl}`,
  });
};

/**
 * Send event registration confirmation
 * @param {Object} options
 * @param {string} options.email - User email
 * @param {string} options.name - User name
 * @param {Object} options.event - Event details
 * @param {string} options.qrCode - QR code URL or data
 * @returns {Promise<Object>}
 */
const sendEventRegistrationEmail = async ({ email, name, event, qrCode }) => {
  const subject = `Event Registration Confirmed - ${event.name} | SHACKLES 25-26`;
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Event Registration Confirmed | Shackles 25-26</title>
    
    <style type="text/css">
        @import url('https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap');
        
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
    <link href="https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0 !important; padding: 0 !important; background-color: #1e1e1e;">
    <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
        Your event registration for ${event.name} has been confirmed.
    </div>

    <center>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" width="600" class="email-container" style="margin: auto;">
            <tr>
                <td align="center" style="padding: 0px; background-color: #B71C1C; background-image: linear-gradient(to bottom, #B71C1C, #000000);">
                    <div style="padding: 40px 20px; text-align: center;">
                        <img src="https://raw.githubusercontent.com/Harish-16072004/Public_images/main/SHACKLES%2025-26.png" alt="SHACKLES 25-26" width="350" style="display: block; margin: 0 auto; max-width: 100%; height: auto; border: 0;">
                        <p style="margin: 10px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            MECHANICAL ENGINEERING ASSOCIATION
                        </p>
                         <p style="margin: 5px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            ACGCET
                        </p>
                    </div>
                </td>
            </tr>
            <tr>
                <td bgcolor="#ffffff" style="padding: 40px 30px;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                        <tr>
                            <td style="font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 16px; color: #333333; line-height: 24px;">
                                <h1 style="margin: 0 0 20px; font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 28px; font-weight: bold; text-align: center; color: #4CAF50;">✓ Event Registration Confirmed</h1>
                                <p style="margin: 0 0 25px;">Dear ${name},</p>
                                <p style="margin: 0 0 20px;">Your registration for the following event at SHACKLES 25-26 has been confirmed!</p>

                                <div style="background-color: #f9f9f9; border: 2px solid #B71C1C; border-radius: 8px; padding: 20px; margin: 25px 0;">
                                    <h2 style="margin: 0 0 15px; font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 22px; color: #B71C1C; text-align: center;">${event.name}</h2>
                                    <div style="border-top: 1px solid #ddd; padding-top: 15px;">
                                        <p style="margin: 8px 0;"><strong>📅 Date:</strong> ${event.date ? new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'TBA'}</p>
                                        <p style="margin: 8px 0;"><strong>⏰ Time:</strong> ${event.time || 'TBA'}</p>
                                        <p style="margin: 8px 0;"><strong>📍 Venue:</strong> ${event.venue || 'TBA'}</p>
                                        ${event.fee ? `<p style="margin: 8px 0;"><strong>💰 Fee:</strong> ₹${event.fee}</p>` : ''}
                                        ${event.description ? `<p style="margin: 15px 0 0;"><strong>Description:</strong> ${event.description}</p>` : ''}
                                    </div>
                                </div>

                                ${qrCode ? `
                                <div style="text-align: center; background-color: #f0f0f0; padding: 20px; border-radius: 8px; margin: 25px 0;">
                                    <p style="margin: 0 0 15px; font-weight: bold; color: #333;">Your Event QR Code:</p>
                                    <img src="${qrCode}" alt="Event QR Code" style="max-width: 200px; border: 2px solid #B71C1C; border-radius: 8px; padding: 10px; background: white;">
                                    <p style="margin: 15px 0 0; font-size: 14px; color: #666;"><em>Show this QR code at the event venue for check-in</em></p>
                                </div>
                                ` : '<p style="text-align: center; background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0;"><strong>Note:</strong> Your QR code will be generated soon and sent to you.</p>'}

                                <p style="margin: 25px 0 10px;"><strong>Important Instructions:</strong></p>
                                <ul style="margin: 0 0 20px; padding-left: 20px;">
                                    <li style="margin-bottom: 10px;">Save this email or download your QR code from your dashboard</li>
                                    <li style="margin-bottom: 10px;">Arrive at least 15 minutes before the event start time</li>
                                    <li style="margin-bottom: 10px;">Carry a valid college ID or government ID proof</li>
                                    <li style="margin-bottom: 10px;">Follow all event guidelines and instructions from organizers</li>
                                    <li style="margin-bottom: 10px;">Contact the organizers for any queries or clarifications</li>
                                </ul>

                                <p style="margin: 20px 0 0;">We look forward to your participation!</p>

                                <p style="margin: 25px 0 5px;">Best regards,</p>
                                <p style="margin: 0; font-weight: bold;">Mechanical Engineering Association</p>
                                <p style="margin: 0; font-weight: bold;">ACGCET</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            <tr>
                <td align="center" style="padding: 0px; background-color: #008486; background-image: linear-gradient(to top, #004d40, #000000);">
                    <div style="padding: 30px 20px;">
                        <p style="margin: 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; line-height: 18px; color: #ffffff;">
                            &copy; 2025 MECHANICAL ENGINEERING ASSOCIATION. All rights reserved.
                        </p>
                        <p style="margin: 15px 0 10px; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; line-height: 20px; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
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
                </td>
            </tr>
        </table>
    </center>
</body>
</html>
  `;

  return sendEmail({
    to: email,
    subject,
    html,
    text: `Your registration for ${event.name} is confirmed. Event date: ${event.date ? new Date(event.date).toLocaleDateString() : 'TBA'}`,
  });
};

/**
 * Send payment confirmation email
 * @param {Object} options
 * @param {string} options.email - User email
 * @param {string} options.name - User name
 * @param {Object} options.payment - Payment details
 * @returns {Promise<Object>}
 */
const sendPaymentConfirmationEmail = async ({ email, name, payment }) => {
  const subject = 'Payment Verified | SHACKLES 25-26';
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Payment Verified | Shackles 25-26</title>
    
    <style type="text/css">
        @import url('https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap');
        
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
    <link href="https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0 !important; padding: 0 !important; background-color: #1e1e1e;">
    <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
        Your payment has been successfully verified for SHACKLES 25-26.
    </div>

    <center>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" width="600" class="email-container" style="margin: auto;">
            <tr>
                <td align="center" style="padding: 0px; background-color: #B71C1C; background-image: linear-gradient(to bottom, #B71C1C, #000000);">
                    <div style="padding: 40px 20px; text-align: center;">
                        <img src="https://raw.githubusercontent.com/Harish-16072004/Public_images/main/SHACKLES%2025-26.png" alt="SHACKLES 25-26" width="350" style="display: block; margin: 0 auto; max-width: 100%; height: auto; border: 0;">
                        <p style="margin: 10px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            MECHANICAL ENGINEERING ASSOCIATION
                        </p>
                         <p style="margin: 5px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            ACGCET
                        </p>
                    </div>
                </td>
            </tr>
            <tr>
                <td bgcolor="#ffffff" style="padding: 40px 30px;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                        <tr>
                            <td style="font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 16px; color: #333333; line-height: 24px;">
                                <h1 style="margin: 0 0 20px; font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 28px; font-weight: bold; text-align: center; color: #4CAF50;">✓ Payment Verified</h1>
                                <p style="margin: 0 0 25px;">Dear ${name},</p>
                                <p style="margin: 0 0 20px;">We are pleased to inform you that your payment has been successfully verified for SHACKLES 25-26!</p>

                                <div style="background-color: #f0f0f0; border-left: 4px solid #B71C1C; padding: 20px; margin: 25px 0;">
                                    <p style="margin: 0 0 10px; font-size: 14px; color: #666;">Your Participant ID:</p>
                                    <p style="margin: 0; font-family: 'Orbitron', monospace; font-size: 24px; font-weight: bold; color: #B71C1C; letter-spacing: 2px;">${payment.participantId || 'Check your dashboard'}</p>
                                </div>

                                <p style="margin: 20px 0;"><strong>Payment Details:</strong></p>
                                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                                    <p style="margin: 5px 0;"><strong>Transaction ID:</strong> ${payment.transactionId || 'N/A'}</p>
                                    <p style="margin: 5px 0;"><strong>Amount:</strong> ₹${payment.amount}</p>
                                    <p style="margin: 5px 0;"><strong>Method:</strong> ${payment.method || 'N/A'}</p>
                                    <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: #4CAF50; font-weight: bold;">VERIFIED ✓</span></p>
                                </div>

                                <p style="margin: 20px 0;"><strong>Next Steps:</strong></p>
                                <ol style="margin: 0 0 20px; padding-left: 20px;">
                                    <li style="margin-bottom: 10px;">Log in to your account and download your QR code from the profile section</li>
                                    <li style="margin-bottom: 10px;">Register for individual events through your dashboard</li>
                                    <li style="margin-bottom: 10px;">Present your QR code during the symposium for entry and event participation</li>
                                </ol>

                                <p style="margin: 20px 0 0;">We look forward to seeing you at SHACKLES 25-26!</p>

                                <p style="margin: 25px 0 5px;">Best regards,</p>
                                <p style="margin: 0; font-weight: bold;">Mechanical Engineering Association</p>
                                <p style="margin: 0; font-weight: bold;">ACGCET</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            <tr>
                <td align="center" style="padding: 0px; background-color: #008486; background-image: linear-gradient(to top, #004d40, #000000);">
                    <div style="padding: 30px 20px;">
                        <p style="margin: 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; line-height: 18px; color: #ffffff;">
                            &copy; 2025 MECHANICAL ENGINEERING ASSOCIATION. All rights reserved.
                        </p>
                        <p style="margin: 15px 0 10px; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; line-height: 20px; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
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
                </td>
            </tr>
        </table>
    </center>
</body>
</html>
  `;

  return sendEmail({
    to: email,
    subject,
    html,
    text: `Payment of ₹${payment.amount} has been confirmed. Transaction ID: ${payment.transactionId}`,
  });
};

/**
 * Send generic notification email
 * @param {Object} options
 * @param {string} options.email - User email
 * @param {string} options.subject - Email subject
 * @param {string} options.message - Email message
 * @param {string} options.name - User name (optional)
 * @returns {Promise<Object>}
 */
const sendNotificationEmail = async ({ email, subject, message, name }) => {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>${subject} | Shackles 25-26</title>
    
    <style type="text/css">
        @import url('https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap');
        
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
    <link href="https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0 !important; padding: 0 !important; background-color: #1e1e1e;">
    <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
        ${subject} - SHACKLES 25-26
    </div>

    <center>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" width="600" class="email-container" style="margin: auto;">
            <tr>
                <td align="center" style="padding: 0px; background-color: #B71C1C; background-image: linear-gradient(to bottom, #B71C1C, #000000);">
                    <div style="padding: 40px 20px; text-align: center;">
                        <img src="https://raw.githubusercontent.com/Harish-16072004/Public_images/main/SHACKLES%2025-26.png" alt="SHACKLES 25-26" width="350" style="display: block; margin: 0 auto; max-width: 100%; height: auto; border: 0;">
                        <p style="margin: 10px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            MECHANICAL ENGINEERING ASSOCIATION
                        </p>
                         <p style="margin: 5px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            ACGCET
                        </p>
                    </div>
                </td>
            </tr>
            <tr>
                <td bgcolor="#ffffff" style="padding: 40px 30px;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                        <tr>
                            <td style="font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 16px; color: #333333; line-height: 24px;">
                                <h1 style="margin: 0 0 20px; font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 24px; font-weight: bold; text-align: center; color: #333333;">${subject}</h1>
                                ${name ? `<p style="margin: 0 0 25px;">Dear ${name},</p>` : ''}
                                <div style="margin: 20px 0;">
                                    ${message}
                                </div>

                                <p style="margin: 25px 0 5px;">With regards,</p>
                                <p style="margin: 0; font-weight: bold;">Mechanical Engineering Association</p>
                                <p style="margin: 0; font-weight: bold;">ACGCET</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            <tr>
                <td align="center" style="padding: 0px; background-color: #008486; background-image: linear-gradient(to top, #004d40, #000000);">
                    <div style="padding: 30px 20px;">
                        <p style="margin: 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; line-height: 18px; color: #ffffff;">
                            &copy; 2025 MECHANICAL ENGINEERING ASSOCIATION. All rights reserved.
                        </p>
                        <p style="margin: 15px 0 10px; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; line-height: 20px; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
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
                </td>
            </tr>
        </table>
    </center>
</body>
</html>
  `;

  return sendEmail({
    to: email,
    subject,
    html,
    text: message.replace(/<[^>]*>/g, ''), // Strip HTML tags
  });
};

/**
 * Send payment rejection email
 * @param {Object} params - Email parameters
 * @param {string} params.email - User email
 * @param {string} params.name - User name
 * @param {string} params.rejectionReason - Reason for payment rejection
 * @param {string} [params.transactionId] - Transaction ID (optional)
 * @param {number} [params.paymentAmount] - Payment amount (optional)
 * @returns {Promise<Object>}
 */
const sendPaymentRejectionEmail = async ({ email, name, rejectionReason, transactionId, paymentAmount }) => {
  const subject = 'Payment Verification Failed | SHACKLES 25-26';
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Payment Rejected | Shackles 25-26</title>
    
    <style type="text/css">
        @import url('https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap');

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
    <link href="https://fonts.googleapis.com/css2?family=Kdam+Thmor+Pro&family=Orbitron:wght@400;700&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0 !important; padding: 0 !important; background-color: #1e1e1e;">
    <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
        Your payment verification has been rejected. Please review and resubmit.
    </div>

    <center>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" width="600" class="email-container" style="margin: auto;">
            <tr>
                <td align="center" style="padding: 0px; background-color: #B71C1C; background-image: linear-gradient(to bottom, #B71C1C, #000000);">
                    <div style="padding: 40px 20px; text-align: center;">
                        <img src="https://raw.githubusercontent.com/Harish-16072004/Public_images/main/SHACKLES%2025-26.png" alt="SHACKLES 25-26" width="350" style="display: block; margin: 0 auto; max-width: 100%; height: auto; border: 0;">
                        <p style="margin: 10px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            MECHANICAL ENGINEERING ASSOCIATION
                        </p>
                         <p style="margin: 5px 0 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; color: #ffffff; letter-spacing: 1.5px; text-transform: uppercase; text-align: center;">
                            ACGCET
                        </p>
                    </div>
                </td>
            </tr>
            <tr>
                <td bgcolor="#ffffff" style="padding: 40px 30px;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                        <tr>
                            <td style="font-family: 'Rajdhani', Arial, Helvetica, sans-serif; font-size: 16px; color: #333333; line-height: 24px;">
                                <p style="margin: 0 0 25px;">Dear ${name},</p>
                                
                                <div style="background-color: #fff3cd; border-left: 4px solid #f44336; padding: 15px; margin: 0 0 25px;">
                                    <p style="margin: 0; color: #856404; font-weight: bold;">❌ Payment Verification Failed</p>
                                </div>
                                
                                <p style="margin: 0 0 25px;">We regret to inform you that your payment for SHACKLES 25-26 registration could not be verified.</p>
                                
                                ${transactionId ? `
                                <div style="background-color: #f8f9fa; padding: 15px; margin: 0 0 25px; border-radius: 5px;">
                                    <p style="margin: 0 0 10px; font-weight: bold; color: #333333;">Payment Details:</p>
                                    <p style="margin: 0 0 5px;"><strong>Transaction ID:</strong> ${transactionId}</p>
                                    ${paymentAmount ? `<p style="margin: 0;"><strong>Amount:</strong> ₹${paymentAmount}</p>` : ''}
                                </div>
                                ` : ''}
                                
                                <div style="background-color: #ffebee; padding: 15px; margin: 0 0 25px; border-radius: 5px;">
                                    <p style="margin: 0 0 10px; font-weight: bold; color: #d32f2f;">Reason for Rejection:</p>
                                    <p style="margin: 0; color: #333333;">${rejectionReason}</p>
                                </div>
                                
                                <p style="margin: 0 0 25px;"><strong>Next Steps:</strong></p>
                                <ol style="margin: 0 0 25px; padding-left: 20px; line-height: 28px;">
                                    <li>Review the rejection reason carefully</li>
                                    <li>Ensure your payment screenshot is clear and shows the complete transaction</li>
                                    <li>Verify that the transaction ID matches your payment proof</li>
                                    <li>Re-upload your payment details through your profile</li>
                                </ol>
                                
                                <div style="text-align: center; margin: 30px 0;">
                                    <a href="https://shackles.online/profile" style="display: inline-block; padding: 15px 40px; background-color: #B71C1C; color: #ffffff; text-decoration: none; font-weight: bold; font-family: 'Orbitron', Verdana, Geneva, sans-serif; text-transform: uppercase; letter-spacing: 1px; border-radius: 5px;">
                                        Update Payment Details
                                    </a>
                                </div>
                                
                                <p style="margin: 0 0 25px;">If you believe this rejection was made in error or need assistance, please contact our support team immediately.</p>
                                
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
                    <div style="padding: 30px 20px;">
                        <p style="margin: 0; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 12px; line-height: 18px; color: #ffffff;">
                            &copy; 2025 MECHANICAL ENGINEERING ASSOCIATION. All rights reserved.
                        </p>
                        <p style="margin: 15px 0 10px; font-family: 'Orbitron', Verdana, Geneva, sans-serif; font-size: 14px; line-height: 20px; color: #ffffff; text-transform: uppercase; letter-spacing: 1px;">
                            Follow us on
                        </p>
                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                            <tr>
                                <td style="padding: 0 10px;">
                                    <a href="https://www.instagram.com/shackles_acgcet_/" style="color: #ffffff; text-decoration: none;">
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png" alt="Instagram" width="30" height="30" style="display: block; border: 0;">
                                    </a>
                                </td>
                                <td style="padding: 0 10px;">
                                    <a href="https://www.linkedin.com/company/mea-acgcet" style="color: #ffffff; text-decoration: none;">
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png" alt="LinkedIn" width="30" height="30" style="display: block; border: 0;">
                                    </a>
                                </td>
                                <td style="padding: 0 10px;">
                                    <a href="https://x.com/MechAsso_ACGCET" style="color: #ffffff; text-decoration: none;">
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/5/57/X_logo_2023_%28white%29.png" alt="X (Twitter)" width="30" height="30" style="display: block; border: 0;">
                                    </a>
                                </td>
                                <td style="padding: 0 10px;">
                                    <a href="https://shackles.online" style="color: #ffffff; text-decoration: none;">
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/8/8b/Ei-link.svg" alt="Website" width="30" height="30" style="display: block; border: 0; filter: invert(1);">
                                    </a>
                                </td>
                            </tr>
                        </table>
                    </div>
                </td>
            </tr>
        </table>
    </center>
</body>
</html>
`;

  return sendEmail({
    to: email,
    subject,
    html,
    text: `Dear ${name},\n\nWe regret to inform you that your payment for SHACKLES 25-26 registration could not be verified.\n\nReason for Rejection: ${rejectionReason}\n\nNext Steps:\n1. Review the rejection reason carefully\n2. Ensure your payment screenshot is clear and shows the complete transaction\n3. Verify that the transaction ID matches your payment proof\n4. Re-upload your payment details through your profile at https://shackles.online/profile\n\nIf you believe this rejection was made in error or need assistance, please contact our support team immediately.\n\nWith regards,\nMechanical Engineering Association\nACGCET`,
  });
};

module.exports = {
  sendRegistrationEmail,
  sendPasswordResetEmail,
  sendEventRegistrationEmail,
  sendPaymentConfirmationEmail,
  sendNotificationEmail,
  sendPaymentRejectionEmail,
};
