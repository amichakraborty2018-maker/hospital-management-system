import crypto from 'crypto'
import mongoose from 'mongoose'
import User from '../models/User.js'
import jwt from 'jsonwebtoken'
import { sendWelcomeEmail, sendPasswordResetEmail } from '../services/emailService.js'

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  })
}

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone } = req.body

    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection is not available. Please try again later.'
      })
    }

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      })
    }

    // Check if user already exists
    let user = await User.findOne({ email: email.toLowerCase() })
    if (user) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      })
    }

    // Create user
    user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'patient',
      phone
    })

    // Generate token
    const token = generateToken(user._id, user.role)

    // Send welcome email in background (non-blocking) with timeout
    setImmediate(() => {
      try {
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Email timeout')), 5000) // 5 second timeout
        })
        
        Promise.race([
          sendWelcomeEmail(user),
          timeoutPromise
        ]).catch((emailError) => {
          console.error('Background email send error:', emailError.message)
          // Silently fail - don't log full error object
        })
      } catch (err) {
        console.error('Background email error:', err.message)
      }
    })

    // Return user without password immediately
    const userResponse = user.toObject()
    delete userResponse.password

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: userResponse
    })
  } catch (error) {
    next(error)
  }
}

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection is not available. Please try again later.'
      })
    }

    // Validate email and password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      })
    }

    // Check for user (explicitly select password field)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      })
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account has been deactivated'
      })
    }

    // Check password
    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      })
    }

    // Update lastLogin
    user.lastLogin = new Date()
    await user.save()

    // Generate token
    const token = generateToken(user._id, user.role)

    // Return user without password
    const userResponse = user.toObject()
    delete userResponse.password

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: userResponse
    })
  } catch (error) {
    next(error)
  }
}

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    const userResponse = user.toObject()
    delete userResponse.password

    res.status(200).json({
      success: true,
      user: userResponse
    })
  } catch (error) {
    next(error)
  }
}

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body

    // Validate fields
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all password fields'
      })
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match'
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      })
    }

    // Get user with password
    const user = await User.findById(req.user.id).select('+password')

    // Verify current password
    const isMatch = await user.matchPassword(currentPassword)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      })
    }

    // Update password
    user.password = newPassword
    await user.save()

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    })
  } catch (error) {
    next(error)
  }
}

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email'
      })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex')
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex')

    // Set reset token and expiration
    user.resetPasswordToken = resetTokenHash
    user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    await user.save()

    // Create reset URL
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`

    try {
      await sendPasswordResetEmail(user, resetUrl)
    } catch (emailError) {
      console.error('Email send error:', emailError)
      // Clear reset token on email failure
      user.resetPasswordToken = null
      user.resetPasswordExpire = null
      await user.save()

      return res.status(500).json({
        success: false,
        message: 'Email could not be sent'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Password reset email has been sent'
    })
  } catch (error) {
    next(error)
  }
}

export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params
    const { password, confirmPassword } = req.body

    // Validate password fields
    if (!password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide password and confirmation'
      })
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match'
      })
    }

    // Hash the token
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex')

    // Find user with valid token
    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpire: { $gt: new Date() }
    })

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      })
    }

    // Update password
    user.password = password
    user.resetPasswordToken = null
    user.resetPasswordExpire = null
    await user.save()

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully'
    })
  } catch (error) {
    next(error)
  }
}
