import nodemailer from 'nodemailer'

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

export const sendWelcomeEmail = async (user) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f4f4f4; }
          .header { background: linear-gradient(135deg, #1e3a5f 0%, #0d9488 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: white; padding: 30px; }
          .footer { background: #f4f4f4; padding: 20px; text-align: center; font-size: 12px; color: #666; }
          .button { display: inline-block; background: #0d9488; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏥 Welcome to Hospital Management System</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.name}!</h2>
            <p>Thank you for registering with us. Welcome to our hospital management platform.</p>
            <p><strong>Account Details:</strong></p>
            <ul>
              <li>Email: ${user.email}</li>
              <li>Role: ${user.role}</li>
              <li>Name: ${user.name}</li>
            </ul>
            <p>You can now log in and start using our system.</p>
            <a href="${process.env.CLIENT_URL}/login" class="button">Go to Login</a>
          </div>
          <div class="footer">
            <p>&copy; 2026 Hospital Management System. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: 'Welcome to Hospital Management System',
    html: htmlContent
  }

  return transporter.sendMail(mailOptions)
}

export const sendPasswordResetEmail = async (user, resetUrl) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f4f4f4; }
          .header { background: linear-gradient(135deg, #1e3a5f 0%, #0d9488 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: white; padding: 30px; }
          .footer { background: #f4f4f4; padding: 20px; text-align: center; font-size: 12px; color: #666; }
          .button { display: inline-block; background: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset Request</h1>
          </div>
          <div class="content">
            <h2>Hi ${user.name},</h2>
            <p>We received a request to reset your password. Click the button below to create a new password.</p>
            <a href="${resetUrl}" class="button">Reset Password</a>
            <div class="warning">
              <strong>⚠️ Security Notice:</strong>
              <p>This link will expire in 10 minutes. If you didn't request this, please ignore this email and your password will remain unchanged.</p>
            </div>
            <p><strong>Reset Link (if button doesn't work):</strong><br>${resetUrl}</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 Hospital Management System. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: 'Password Reset Request - Hospital Management System',
    html: htmlContent
  }

  return transporter.sendMail(mailOptions)
}

export const sendAppointmentReminder = async (patient, appointment) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f4f4f4; }
          .header { background: linear-gradient(135deg, #1e3a5f 0%, #0d9488 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: white; padding: 30px; }
          .footer { background: #f4f4f4; padding: 20px; text-align: center; font-size: 12px; color: #666; }
          .appointment-details { background: #f0f7ff; border-left: 4px solid #0d9488; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📅 Appointment Reminder</h1>
          </div>
          <div class="content">
            <h2>Hello ${patient.name},</h2>
            <p>This is a reminder about your upcoming appointment.</p>
            <div class="appointment-details">
              <p><strong>Appointment Details:</strong></p>
              <ul>
                <li>Date: ${new Date(appointment.date).toLocaleDateString()}</li>
                <li>Time: ${appointment.time}</li>
                <li>Doctor: ${appointment.doctorName || 'TBD'}</li>
                <li>Department: ${appointment.department || 'General'}</li>
              </ul>
            </div>
            <p>Please arrive 15 minutes early to your appointment.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 Hospital Management System. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: patient.email,
    subject: 'Appointment Reminder - Hospital Management System',
    html: htmlContent
  }

  return transporter.sendMail(mailOptions)
}
