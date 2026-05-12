import express from 'express'
import {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  admitPatient,
  dischargePatient,
  getPatientHistory,
  getPatientStats
} from '../controllers/patientController.js'
import { verifyToken, requireRole } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(verifyToken)

// Get patient statistics
router.get('/stats', getPatientStats)

// Get all patients with pagination and filters
router.get(
  '/',
  requireRole('admin', 'doctor', 'nurse', 'receptionist', 'patient'),
  getAllPatients
)

// Create new patient
router.post(
  '/',
  requireRole('admin', 'receptionist', 'doctor', 'patient'),
  createPatient
)

// Get patient by ID
router.get(
  '/:id',
  requireRole('admin', 'doctor', 'nurse', 'receptionist', 'patient'),
  getPatientById
)

// Update patient
router.put(
  '/:id',
  requireRole('admin', 'doctor', 'receptionist', 'patient'),
  updatePatient
)

// Delete patient (soft delete)
router.delete(
  '/:id',
  requireRole('admin', 'superadmin'),
  deletePatient
)

// Admit patient
router.post(
  '/:id/admit',
  requireRole('admin', 'doctor', 'receptionist'),
  admitPatient
)

// Discharge patient
router.put(
  '/:id/discharge',
  requireRole('admin', 'doctor'),
  dischargePatient
)

// Get patient history
router.get(
  '/:id/history',
  requireRole('admin', 'doctor', 'nurse', 'receptionist'),
  getPatientHistory
)

export default router
