import mongoose from 'mongoose'

const patientSchema = new mongoose.Schema(
  {
    // Personal Information
    personalInfo: {
      name: {
        type: String,
        required: [true, 'Patient name is required'],
        trim: true
      },
      dob: Date,
      gender: {
        type: String,
        enum: {
          values: ['Male', 'Female', 'Other'],
          message: 'Gender must be Male, Female, or Other'
        }
      },
      bloodType: {
        type: String,
        enum: {
          values: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
          message: 'Invalid blood type'
        }
      },
      photo: {
        type: String,
        default: ''
      }
    },

    // Contact Information
    contact: {
      phone: {
        type: String,
        required: [true, 'Phone number is required'],
        unique: true,
        sparse: true,
        trim: true
      },
      email: {
        type: String,
        lowercase: true,
        sparse: true
      },
      address: {
        street: String,
        city: String,
        state: String,
        pincode: String
      },
      emergencyContact: {
        name: String,
        phone: String,
        relation: String
      }
    },

    // Medical Information
    medicalInfo: {
      allergies: {
        type: [String],
        default: []
      },
      chronicConditions: {
        type: [String],
        default: []
      },
      notes: {
        type: String,
        default: ''
      }
    },

    // Admissions History
    admissions: [
      {
        admittedAt: {
          type: Date,
          required: true,
          default: Date.now
        },
        dischargedAt: Date,
        ward: String,
        bedNumber: String,
        doctor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        reason: String,
        diagnosis: String,
        status: {
          type: String,
          enum: {
            values: ['Active', 'Discharged'],
            message: 'Admission status must be Active or Discharged'
          },
          default: 'Active'
        }
      }
    ],

    // Insurance Information
    insurance: {
      provider: {
        type: String,
        default: ''
      },
      policyNumber: {
        type: String,
        default: ''
      },
      validUntil: {
        type: Date,
        default: null
      }
    },

    // Status and Tracking
    isActive: {
      type: Boolean,
      default: true,
      select: false
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
)

// Virtual field for age calculation
patientSchema.virtual('age').get(function () {
  if (!this.personalInfo.dob) return null
  const today = new Date()
  let age = today.getFullYear() - this.personalInfo.dob.getFullYear()
  const monthDiff = today.getMonth() - this.personalInfo.dob.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < this.personalInfo.dob.getDate())) {
    age--
  }
  return age
})

// Indexes for search performance
patientSchema.index({ 'personalInfo.name': 1 })
patientSchema.index({ 'contact.email': 1 })
patientSchema.index({ createdBy: 1 })
patientSchema.index({ isActive: 1 })

// Index for admissions search
patientSchema.index({ 'admissions.status': 1 })

const Patient = mongoose.model('Patient', patientSchema)

export default Patient
