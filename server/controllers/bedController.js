import Bed from '../models/Bed.js'
import Patient from '../models/Patient.js'
import { emitBedUpdate } from '../sockets/bedSocket.js'

// Create a single bed
export const createBed = async (req, res, next) => {
  try {
    const { bedNumber, floor, roomNumber, ward, type, pricePerDay, features } = req.body

    if (!bedNumber || !floor || !ward || pricePerDay === undefined) {
      return res.status(400).json({
        success: false,
        message: 'bedNumber, floor, ward, and pricePerDay are required'
      })
    }

    const bed = await Bed.create({
      bedNumber,
      floor,
      roomNumber: roomNumber || '',
      ward,
      type: type || 'Standard',
      pricePerDay,
      features: features || []
    })

    res.status(201).json({
      success: true,
      message: 'Bed created successfully',
      bed
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: `Bed number ${error.keyValue.bedNumber} already exists`
      })
    }
    next(error)
  }
}

// Bulk create beds
export const bulkCreateBeds = async (req, res, next) => {
  try {
    const { beds, ward, floor, count, type, pricePerDay } = req.body

    if (beds && Array.isArray(beds)) {
      // If beds array is provided directly
      const createdBeds = await Bed.insertMany(beds)
      return res.status(201).json({
        success: true,
        message: `${createdBeds.length} beds created successfully`,
        beds: createdBeds
      })
    }

    if (ward && floor !== undefined && count && pricePerDay !== undefined) {
      // Generate bed numbers based on ward
      const wardPrefix = ward.substring(0, 3).toUpperCase()
      const existingCount = await Bed.countDocuments({ ward })
      const bedsToCreate = []

      for (let i = 1; i <= count; i++) {
        const bedNumber = `${wardPrefix}-${String(existingCount + i).padStart(3, '0')}`
        bedsToCreate.push({
          bedNumber,
          floor,
          ward,
          type: type || 'Standard',
          pricePerDay,
          features: [],
          roomNumber: ''
        })
      }

      const createdBeds = await Bed.insertMany(bedsToCreate)
      return res.status(201).json({
        success: true,
        message: `${createdBeds.length} beds created successfully`,
        beds: createdBeds
      })
    }

    res.status(400).json({
      success: false,
      message: 'Provide either beds array or ward, floor, count, and pricePerDay'
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Some bed numbers already exist'
      })
    }
    next(error)
  }
}

// Get all beds with filtering
export const getAllBeds = async (req, res, next) => {
  try {
    const { ward, status, type } = req.query
    const filter = {}

    if (ward && ward !== 'All') filter.ward = ward
    if (status) filter.status = status
    if (type) filter.type = type

    const beds = await Bed.find(filter)
      .populate('currentPatient', 'personalInfo.name contact.phone')
      .populate('assignedDoctor', 'name department')
      .sort({ bedNumber: 1 })

    res.status(200).json({
      success: true,
      count: beds.length,
      beds
    })
  } catch (error) {
    next(error)
  }
}

// Get bed by ID
export const getBedById = async (req, res, next) => {
  try {
    const { id } = req.params

    const bed = await Bed.findById(id)
      .populate('currentPatient')
      .populate('assignedDoctor')

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: 'Bed not found'
      })
    }

    res.status(200).json({
      success: true,
      bed
    })
  } catch (error) {
    next(error)
  }
}

// Update bed details
export const updateBed = async (req, res, next) => {
  try {
    const { id } = req.params
    const { floor, roomNumber, type, features, pricePerDay } = req.body

    const updateData = {}
    if (floor !== undefined) updateData.floor = floor
    if (roomNumber !== undefined) updateData.roomNumber = roomNumber
    if (type) updateData.type = type
    if (features) updateData.features = features
    if (pricePerDay !== undefined) updateData.pricePerDay = pricePerDay

    const bed = await Bed.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('currentPatient')
      .populate('assignedDoctor')

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: 'Bed not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Bed updated successfully',
      bed
    })
  } catch (error) {
    next(error)
  }
}

// Update bed status
export const updateBedStatus = async (req, res, next) => {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      })
    }

    const bed = await Bed.findByIdAndUpdate(
      id,
      {
        status,
        lastStatusChange: new Date()
      },
      { new: true, runValidators: true }
    )
      .populate('currentPatient')
      .populate('assignedDoctor')

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: 'Bed not found'
      })
    }

    // Emit socket event
    const io = req.app.get('io')
    if (io) {
      emitBedUpdate(io, bed)
    }

    res.status(200).json({
      success: true,
      message: 'Bed status updated successfully',
      bed
    })
  } catch (error) {
    next(error)
  }
}

// Book a bed
export const bookBed = async (req, res, next) => {
  try {
    const { id } = req.params
    const { patientId, doctorId, admissionReason, estimatedDuration } = req.body

    if (!patientId || !doctorId) {
      return res.status(400).json({
        success: false,
        message: 'Patient ID and Doctor ID are required'
      })
    }

    const bed = await Bed.findById(id)
    if (!bed) {
      return res.status(404).json({
        success: false,
        message: 'Bed not found'
      })
    }

    if (bed.status !== 'Available') {
      return res.status(400).json({
        success: false,
        message: `Bed is not available (current status: ${bed.status})`
      })
    }

    // Update bed
    bed.status = 'Occupied'
    bed.currentPatient = patientId
    bed.assignedDoctor = doctorId
    bed.lastStatusChange = new Date()
    await bed.save()

    // Populate references
    await bed.populate('currentPatient', 'personalInfo.name contact.phone')
    await bed.populate('assignedDoctor', 'name department')

    // Emit socket event
    const io = req.app.get('io')
    if (io) {
      emitBedUpdate(io, bed)
    }

    res.status(200).json({
      success: true,
      message: 'Bed booked successfully',
      bed
    })
  } catch (error) {
    next(error)
  }
}

// Release a bed
export const releaseBed = async (req, res, next) => {
  try {
    const { id } = req.params

    const bed = await Bed.findById(id)
    if (!bed) {
      return res.status(404).json({
        success: false,
        message: 'Bed not found'
      })
    }

    bed.status = 'Cleaning'
    bed.currentPatient = null
    bed.assignedDoctor = null
    bed.lastStatusChange = new Date()
    await bed.save()

    await bed.populate('currentPatient')
    await bed.populate('assignedDoctor')

    // Emit socket event
    const io = req.app.get('io')
    if (io) {
      emitBedUpdate(io, bed)
    }

    // Schedule status change to Available after 30 minutes
    const bedId = bed._id
    setTimeout(async () => {
      try {
        const updatingBed = await Bed.findById(bedId)
        if (updatingBed && updatingBed.status === 'Cleaning') {
          updatingBed.status = 'Available'
          updatingBed.lastStatusChange = new Date()
          await updatingBed.save()
          if (io) {
            emitBedUpdate(io, updatingBed)
          }
        }
      } catch (error) {
        console.error('Error auto-updating bed status:', error)
      }
    }, 30 * 60 * 1000) // 30 minutes

    res.status(200).json({
      success: true,
      message: 'Bed released and will be available after cleaning (30 minutes)',
      bed
    })
  } catch (error) {
    next(error)
  }
}

// Get bed statistics
export const getBedStats = async (req, res, next) => {
  try {
    const [totalBeds, availableBeds, occupiedBeds, reservedBeds, maintenanceBeds, cleaningBeds] =
      await Promise.all([
        Bed.countDocuments(),
        Bed.countDocuments({ status: 'Available' }),
        Bed.countDocuments({ status: 'Occupied' }),
        Bed.countDocuments({ status: 'Reserved' }),
        Bed.countDocuments({ status: 'Maintenance' }),
        Bed.countDocuments({ status: 'Cleaning' })
      ])

    // Get ward breakdown
    const wardStats = await Bed.aggregate([
      {
        $group: {
          _id: '$ward',
          total: { $sum: 1 },
          available: {
            $sum: { $cond: [{ $eq: ['$status', 'Available'] }, 1, 0] }
          },
          occupied: {
            $sum: { $cond: [{ $eq: ['$status', 'Occupied'] }, 1, 0] }
          },
          reserved: {
            $sum: { $cond: [{ $eq: ['$status', 'Reserved'] }, 1, 0] }
          },
          maintenance: {
            $sum: { $cond: [{ $eq: ['$status', 'Maintenance'] }, 1, 0] }
          },
          cleaning: {
            $sum: { $cond: [{ $eq: ['$status', 'Cleaning'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ])

    const byWard = {}
    wardStats.forEach((ward) => {
      byWard[ward._id] = {
        total: ward.total,
        available: ward.available,
        occupied: ward.occupied,
        reserved: ward.reserved,
        maintenance: ward.maintenance,
        cleaning: ward.cleaning,
        occupancyRate: ((ward.occupied / ward.total) * 100).toFixed(2)
      }
    })

    const stats = {
      total: totalBeds,
      available: availableBeds,
      occupied: occupiedBeds,
      reserved: reservedBeds,
      maintenance: maintenanceBeds,
      cleaning: cleaningBeds,
      occupancyRate: totalBeds > 0 ? ((occupiedBeds / totalBeds) * 100).toFixed(2) : 0,
      byWard
    }

    res.status(200).json({
      success: true,
      stats
    })
  } catch (error) {
    next(error)
  }
}

// Get available beds with optional filters
export const getAvailableBeds = async (req, res, next) => {
  try {
    const { ward, type } = req.query
    const filter = { status: 'Available' }

    if (ward && ward !== 'All') filter.ward = ward
    if (type) filter.type = type

    const beds = await Bed.find(filter)
      .select('bedNumber floor roomNumber ward type pricePerDay features')
      .sort({ bedNumber: 1 })

    res.status(200).json({
      success: true,
      count: beds.length,
      beds
    })
  } catch (error) {
    next(error)
  }
}
