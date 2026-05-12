import express from 'express'
import {
  createBed,
  bulkCreateBeds,
  getAllBeds,
  getBedById,
  updateBed,
  updateBedStatus,
  bookBed,
  releaseBed,
  getBedStats,
  getAvailableBeds
} from '../controllers/bedController.js'

const router = express.Router()

// Get all beds with filters (general GET first)
router.get('/', getAllBeds)

// Get bed statistics (specific routes after general)
router.get('/stats', getBedStats)

// Get available beds
router.get('/available', getAvailableBeds)

// Create single bed
router.post('/', createBed)

// Bulk create beds
router.post('/bulk', bulkCreateBeds)

// Get bed by ID
router.get('/:id', getBedById)

// Update bed details
router.put('/:id', updateBed)

// Update bed status
router.patch('/:id/status', updateBedStatus)

// Book a bed
router.post('/:id/book', bookBed)

// Release a bed
router.post('/:id/release', releaseBed)

export default router
