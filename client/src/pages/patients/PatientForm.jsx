import React, { useState, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useGetPatient, useCreatePatient, useUpdatePatient } from '../../hooks/usePatients'

export const PatientForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const isEditMode = !!id
  const { data: patientData } = useGetPatient(id, isEditMode)
  const patient = patientData?.data?.patient

  const [step, setStep] = useState(1)
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)

  const [formData, setFormData] = useState({
    // Personal Info
    name: '',
    dob: '',
    gender: '',
    bloodType: '',

    // Contact
    phone: '',
    email: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: '',

    // Medical
    allergies: '',
    chronicConditions: '',
    notes: '',
    insuranceProvider: '',
    insurancePolicyNumber: '',
    insuranceValidUntil: ''
  })

  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const createMutation = useCreatePatient()
  const updateMutation = useUpdatePatient()

  // Initialize form with patient data if editing
  React.useEffect(() => {
    if (patient && isEditMode) {
      setFormData({
        name: patient.personalInfo.name || '',
        dob: patient.personalInfo.dob
          ? patient.personalInfo.dob.split('T')[0]
          : '',
        gender: patient.personalInfo.gender || '',
        bloodType: patient.personalInfo.bloodType || '',
        phone: patient.contact.phone || '',
        email: patient.contact.email || '',
        street: patient.contact.address?.street || '',
        city: patient.contact.address?.city || '',
        state: patient.contact.address?.state || '',
        pincode: patient.contact.address?.pincode || '',
        emergencyName: patient.contact.emergencyContact?.name || '',
        emergencyPhone: patient.contact.emergencyContact?.phone || '',
        emergencyRelation: patient.contact.emergencyContact?.relation || '',
        allergies: patient.medicalInfo.allergies?.join(', ') || '',
        chronicConditions: patient.medicalInfo.chronicConditions?.join(', ') || '',
        notes: patient.medicalInfo.notes || '',
        insuranceProvider: patient.insurance?.provider || '',
        insurancePolicyNumber: patient.insurance?.policyNumber || '',
        insuranceValidUntil: patient.insurance?.validUntil
          ? patient.insurance.validUntil.split('T')[0]
          : ''
      })
      if (patient.personalInfo.photo) {
        setPhotoPreview(patient.personalInfo.photo)
      }
    }
  }, [patient, isEditMode])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setPhoto(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const validateStep = (currentStep) => {
    const newErrors = {}

    if (currentStep === 1) {
      if (!formData.name.trim()) newErrors.name = 'Name is required'
      if (!formData.phone.trim()) newErrors.phone = 'Phone is required'
    } else if (currentStep === 2) {
      if (!formData.email.trim()) newErrors.email = 'Email is required'
    } else if (currentStep === 3) {
      // Require at least one medical field
      const hasAllergies = formData.allergies.trim().length > 0
      const hasConditions = formData.chronicConditions.trim().length > 0
      const hasNotes = formData.notes.trim().length > 0
      
      if (!hasAllergies && !hasConditions && !hasNotes) {
        newErrors.medical = 'Please fill in at least one medical field (Allergies, Chronic Conditions, or Notes)'
      }
      
      // Require insurance information
      if (!formData.insuranceProvider.trim()) newErrors.insuranceProvider = 'Insurance Provider is required'
      if (!formData.insurancePolicyNumber.trim()) newErrors.insurancePolicyNumber = 'Policy Number is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1)
    }
  }

  const handlePrevious = () => {
    setStep(step - 1)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')

    if (!validateStep(step)) return

    const submitData = {
      personalInfo: {
        name: formData.name,
        dob: formData.dob || null,
        gender: formData.gender || null,
        bloodType: formData.bloodType || null,
        photo: photoPreview || ''
      },
      contact: {
        phone: formData.phone,
        email: formData.email || null,
        address: {
          street: formData.street || null,
          city: formData.city || null,
          state: formData.state || null,
          pincode: formData.pincode || null
        },
        emergencyContact: {
          name: formData.emergencyName || null,
          phone: formData.emergencyPhone || null,
          relation: formData.emergencyRelation || null
        }
      },
      medicalInfo: {
        allergies: formData.allergies
          .split(',')
          .map((a) => a.trim())
          .filter((a) => a),
        chronicConditions: formData.chronicConditions
          .split(',')
          .map((c) => c.trim())
          .filter((c) => c),
        notes: formData.notes.trim() || null
      },
      insurance: {
        provider: formData.insuranceProvider,
        policyNumber: formData.insurancePolicyNumber,
        validUntil: formData.insuranceValidUntil || null
      }
    }

    console.log('Medical Info being sent:', submitData.medicalInfo)
    console.log('Insurance being sent:', submitData.insurance)

    try {
      setIsSubmitting(true)
      console.log('Submitting patient form:', submitData)

      if (isEditMode) {
        console.log('Updating patient:', id)
        await updateMutation.mutateAsync({
          id,
          data: submitData
        })
      } else {
        console.log('Creating new patient')
        await createMutation.mutateAsync(submitData)
      }

      console.log('Patient saved successfully, redirecting...')
      setTimeout(() => {
        navigate(isEditMode ? `/patients/${id}` : '/patients')
      }, 500)
    } catch (error) {
      console.error('Form submit error:', error)
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to save patient'
      setSubmitError(errorMessage)
      setIsSubmitting(false)
    }
  }

  const isLoading = createMutation.isPending || updateMutation.isPending || isSubmitting

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/patients')}
            className="text-primary-600 hover:text-primary-700 font-medium mb-4 flex items-center gap-2"
          >
            ← Back to Patients
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditMode ? 'Edit Patient' : 'Create New Patient'}
          </h1>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex justify-between mb-4">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex-1">
                <div
                  className={`h-2 rounded-full mx-1 ${
                    stepNum <= step ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                ></div>
                <p
                  className={`text-sm font-medium text-center mt-2 ${
                    stepNum <= step ? 'text-primary-600' : 'text-gray-500'
                  }`}
                >
                  {stepNum === 1 && 'Personal'}
                  {stepNum === 2 && 'Contact'}
                  {stepNum === 3 && 'Medical'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow p-8">
          {submitError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              <p className="font-semibold mb-1">Error creating patient:</p>
              <p>{submitError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Step 1: Personal Info */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Personal Information
                </h2>

                {/* Photo Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Photo
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary-500 transition"
                  >
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="w-32 h-32 object-cover rounded-lg mx-auto"
                      />
                    ) : (
                      <div>
                        <div className="text-4xl mb-2">📸</div>
                        <p className="text-gray-600">
                          Click to upload photo
                        </p>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                {/* DOB */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                {/* Gender & Blood Type */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Blood Type
                    </label>
                    <select
                      name="bloodType"
                      value={formData.bloodType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="">Select Blood Type</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1234567890"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      errors.phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Contact Info */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Contact Information
                </h2>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="patient@example.com"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      errors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleInputChange}
                    placeholder="123 Main St"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="City"
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="State"
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    placeholder="Pincode"
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                {/* Emergency Contact */}
                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Emergency Contact
                  </h3>
                  <input
                    type="text"
                    name="emergencyName"
                    value={formData.emergencyName}
                    onChange={handleInputChange}
                    placeholder="Name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 mb-3"
                  />
                  <input
                    type="tel"
                    name="emergencyPhone"
                    value={formData.emergencyPhone}
                    onChange={handleInputChange}
                    placeholder="Phone"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 mb-3"
                  />
                  <input
                    type="text"
                    name="emergencyRelation"
                    value={formData.emergencyRelation}
                    onChange={handleInputChange}
                    placeholder="Relation (e.g., Spouse, Parent)"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            )}

            {/* Step 3: Medical Info */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Medical Information
                </h2>

                {/* Medical Validation Error */}
                {errors.medical && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 font-medium text-sm">{errors.medical}</p>
                  </div>
                )}

                {/* Allergies */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Allergies (comma-separated)
                  </label>
                  <textarea
                    name="allergies"
                    value={formData.allergies}
                    onChange={handleInputChange}
                    placeholder="e.g., Penicillin, Nuts, Shellfish"
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  ></textarea>
                </div>

                {/* Chronic Conditions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Chronic Conditions (comma-separated)
                  </label>
                  <textarea
                    name="chronicConditions"
                    value={formData.chronicConditions}
                    onChange={handleInputChange}
                    placeholder="e.g., Diabetes, Hypertension, Asthma"
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  ></textarea>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Any additional medical information..."
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  ></textarea>
                </div>

                {/* Insurance */}
                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Insurance Information
                  </h3>
                  <div className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Insurance Provider *
                    </label>
                    <input
                      type="text"
                      name="insuranceProvider"
                      value={formData.insuranceProvider}
                      onChange={handleInputChange}
                      placeholder="Insurance Provider"
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                        errors.insuranceProvider ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.insuranceProvider && (
                      <p className="text-red-500 text-sm mt-1">{errors.insuranceProvider}</p>
                    )}
                  </div>
                  <div className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Policy Number *
                    </label>
                    <input
                      type="text"
                      name="insurancePolicyNumber"
                      value={formData.insurancePolicyNumber}
                      onChange={handleInputChange}
                      placeholder="Policy Number"
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                        errors.insurancePolicyNumber ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.insurancePolicyNumber && (
                      <p className="text-red-500 text-sm mt-1">{errors.insurancePolicyNumber}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Valid Until
                    </label>
                    <input
                      type="date"
                      name="insuranceValidUntil"
                      value={formData.insuranceValidUntil}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-4 mt-8 pt-6 border-t">
              {step > 1 && (
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={isLoading}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Back
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={isLoading}
                  className="ml-auto px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isLoading}
                  className="ml-auto px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Saving...' : isEditMode ? 'Update Patient' : 'Create Patient'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PatientForm
