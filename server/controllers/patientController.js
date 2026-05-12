import Patient from '../models/Patient.js'
import User from '../models/User.js'

// Create a new patient
export const createPatient = async (req, res, next) => {
  try {
    const { personalInfo, contact, medicalInfo, insurance } = req.body

    console.log('=== CREATE PATIENT REQUEST ===')
    console.log('Personal Info:', personalInfo)
    console.log('Medical Info:', medicalInfo)
    console.log('Insurance:', insurance)

    // Validate required fields
    if (!personalInfo?.name || !contact?.phone) {
      return res.status(400).json({
        success: false,
        message: 'Patient name and phone number are required'
      })
    }

    // Check for duplicate phone number
    const existingPatient = await Patient.findOne({
      'contact.phone': contact.phone
    })
    if (existingPatient) {
      return res.status(400).json({
        success: false,
        message: 'A patient with this phone number already exists'
      })
    }

    // Clean up null values before creating
    const cleanData = {
      personalInfo: {
        name: personalInfo.name,
        dob: personalInfo.dob || undefined,
        gender: personalInfo.gender || undefined,
        bloodType: personalInfo.bloodType || undefined,
        photo: personalInfo.photo || ''
      },
      contact: {
        phone: contact.phone,
        email: contact.email || undefined,
        address: {
          street: contact.address?.street || undefined,
          city: contact.address?.city || undefined,
          state: contact.address?.state || undefined,
          pincode: contact.address?.pincode || undefined
        },
        emergencyContact: {
          name: contact.emergencyContact?.name || undefined,
          phone: contact.emergencyContact?.phone || undefined,
          relation: contact.emergencyContact?.relation || undefined
        }
      },
      medicalInfo: {
        allergies: medicalInfo?.allergies && medicalInfo.allergies.length > 0 ? medicalInfo.allergies : [],
        chronicConditions: medicalInfo?.chronicConditions && medicalInfo.chronicConditions.length > 0 ? medicalInfo.chronicConditions : [],
        notes: medicalInfo?.notes || undefined
      },
      insurance: {
        provider: insurance?.provider || undefined,
        policyNumber: insurance?.policyNumber || undefined,
        validUntil: insurance?.validUntil || undefined
      },
      createdBy: req.user.id
    }

    console.log('Clean Data to save:', JSON.stringify(cleanData, null, 2))

    // Create patient with createdBy
    const patient = await Patient.create(cleanData)

    console.log('Patient created successfully:', patient._id)

    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      patient
    })
  } catch (error) {
    console.error('Error creating patient:', error)
    next(error)
  }
}

// Get all patients with pagination and filters
export const getAllPatients = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const skip = (page - 1) * limit

    // Build filter object
    let filter = { isActive: true }

    // Search by name, phone, or email
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i')
      filter.$or = [
        { 'personalInfo.name': searchRegex },
        { 'contact.phone': searchRegex },
        { 'contact.email': searchRegex }
      ]
    }

    // Filter by gender
    if (req.query.gender) {
      filter['personalInfo.gender'] = req.query.gender
    }

    // Filter by blood type
    if (req.query.bloodType) {
      filter['personalInfo.bloodType'] = req.query.bloodType
    }

    // Filter by admission status
    if (req.query.admissionStatus) {
      filter['admissions.status'] = req.query.admissionStatus
    }

    // Execute query with pagination
    const patients = await Patient.find(filter)
      .select('-isActive')
      .populate('createdBy', 'name email specialization')
      .populate('admissions.doctor', 'name specialization')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    // Get total count for pagination
    const total = await Patient.countDocuments(filter)
    const pages = Math.ceil(total / limit)

    res.status(200).json({
      success: true,
      patients,
      pagination: {
        total,
        page,
        pages,
        limit
      }
    })
  } catch (error) {
    next(error)
  }
}

// Get single patient by ID
export const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .select('-isActive')
      .populate('createdBy', 'name email specialization')
      .populate('admissions.doctor', 'name specialization')

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      })
    }

    res.status(200).json({
      success: true,
      patient
    })
  } catch (error) {
    next(error)
  }
}

// Update patient
export const updatePatient = async (req, res, next) => {
  try {
    const { personalInfo, contact, medicalInfo, insurance } = req.body

    // Prevent changing createdBy
    const updateData = {
      ...(personalInfo && { personalInfo }),
      ...(contact && { contact }),
      ...(medicalInfo && { medicalInfo }),
      ...(insurance && { insurance })
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .select('-isActive')
      .populate('createdBy', 'name email specialization')
      .populate('admissions.doctor', 'name specialization')

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Patient updated successfully',
      patient
    })
  } catch (error) {
    next(error)
  }
}

// Soft delete patient
export const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    )

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Patient deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

// Admit patient
export const admitPatient = async (req, res, next) => {
  try {
    const { ward, bedNumber, doctor, reason, diagnosis } = req.body

    if (!ward || !bedNumber) {
      return res.status(400).json({
        success: false,
        message: 'Ward and bed number are required'
      })
    }

    const patient = await Patient.findById(req.params.id)

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      })
    }

    // Add new admission
    patient.admissions.push({
      admittedAt: new Date(),
      ward,
      bedNumber,
      doctor,
      reason,
      diagnosis,
      status: 'Active'
    })

    await patient.save()

    res.status(201).json({
      success: true,
      message: 'Patient admitted successfully',
      patient: await patient.populate('admissions.doctor', 'name specialization')
    })
  } catch (error) {
    next(error)
  }
}

// Discharge patient
export const dischargePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      })
    }

    // Find active admission
    const activeAdmission = patient.admissions.find(
      (admission) => admission.status === 'Active'
    )

    if (!activeAdmission) {
      return res.status(400).json({
        success: false,
        message: 'No active admission found for this patient'
      })
    }

    // Update admission
    activeAdmission.dischargedAt = new Date()
    activeAdmission.status = 'Discharged'

    await patient.save()

    res.status(200).json({
      success: true,
      message: 'Patient discharged successfully',
      patient: await patient.populate('admissions.doctor', 'name specialization')
    })
  } catch (error) {
    next(error)
  }
}

// Get patient with complete history
export const getPatientHistory = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .select('-isActive')
      .populate('createdBy', 'name email specialization')
      .populate('admissions.doctor', 'name specialization')

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      })
    }

    res.status(200).json({
      success: true,
      patient,
      admissions: patient.admissions
    })
  } catch (error) {
    next(error)
  }
}

// Get patient statistics
export const getPatientStats = async (req, res, next) => {
  try {
    const total = await Patient.countDocuments({ isActive: true })

    // Count currently admitted patients
    const admitted = await Patient.countDocuments({
      isActive: true,
      'admissions.status': 'Active'
    })

    // Count discharged today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const dischargedToday = await Patient.countDocuments({
      isActive: true,
      'admissions.dischargedAt': {
        $gte: today,
        $lt: tomorrow
      }
    })

    // Count admitted today
    const admittedToday = await Patient.countDocuments({
      isActive: true,
      'admissions.admittedAt': {
        $gte: today,
        $lt: tomorrow
      }
    })

    res.status(200).json({
      success: true,
      stats: {
        total,
        admitted,
        dischargedToday,
        admittedToday
      }
    })
  } catch (error) {
    next(error)
  }
}
