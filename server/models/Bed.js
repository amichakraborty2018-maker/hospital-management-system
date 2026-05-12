import mongoose from 'mongoose'

const bedSchema = new mongoose.Schema(
  {
    // Bed Identification
    bedNumber: {
      type: String,
      required: [true, 'Bed number is required'],
      unique: true,
      trim: true
    },
    floor: {
      type: Number,
      required: [true, 'Floor number is required'],
      min: 0
    },
    roomNumber: {
      type: String,
      default: ''
    },

    // Ward and Type Information
    ward: {
      type: String,
      required: [true, 'Ward is required'],
      enum: {
        values: ['General', 'ICU', 'Emergency', 'Maternity', 'Pediatric', 'Private', 'Semi-Private'],
        message: '{VALUE} is not a valid ward'
      }
    },
    type: {
      type: String,
      enum: {
        values: ['Standard', 'Deluxe', 'ICU', 'Ventilator'],
        message: '{VALUE} is not a valid bed type'
      },
      default: 'Standard'
    },

    // Status Information
    status: {
      type: String,
      enum: {
        values: ['Available', 'Occupied', 'Reserved', 'Maintenance', 'Cleaning'],
        message: '{VALUE} is not a valid status'
      },
      default: 'Available'
    },
    lastStatusChange: {
      type: Date,
      default: Date.now
    },

    // Bed Features
    features: {
      type: [String],
      default: []
    },

    // Pricing
    pricePerDay: {
      type: Number,
      required: [true, 'Price per day is required'],
      min: 0
    },

    // Patient Assignment
    currentPatient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      default: null
    },

    // Doctor Assignment
    assignedDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    // Reservation
    reservedUntil: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
)

// Index for faster queries
bedSchema.index({ ward: 1, status: 1 })
bedSchema.index({ status: 1 })
bedSchema.index({ floor: 1 })

// Virtual for occupancy status
bedSchema.virtual('isOccupied').get(function () {
  return this.status === 'Occupied'
})

// Pre-save middleware to update lastStatusChange if status changes
bedSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    this.lastStatusChange = new Date()
  }
  next()
})

const Bed = mongoose.model('Bed', bedSchema)

export default Bed
