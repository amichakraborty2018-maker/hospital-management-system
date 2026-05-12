import express from 'express'
import {
  register,
  login,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword
} from '../controllers/authController.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

// Public routes
router.post('/register', register)
router.post('/login', login)
router.post('/forgot-password', forgotPassword)
router.put('/reset-password/:token', resetPassword)

// Protected routes
router.get('/me', verifyToken, getMe)
router.put('/change-password', verifyToken, changePassword)

export default router
