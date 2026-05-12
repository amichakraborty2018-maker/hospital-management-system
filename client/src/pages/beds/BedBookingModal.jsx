import React, { useState, useMemo } from 'react'
import { useGetPatients } from '../../hooks/usePatients'
import { useGetAvailableBeds, useBookBed } from '../../hooks/useBeds'

const BedBookingModal = ({ isOpen, onClose, bed }) => {
  const [step, setStep] = useState(1)
  const [searchPatient, setSearchPatient] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [selectedWard, setSelectedWard] = useState(bed?.ward || '')
  const [selectedBedType, setSelectedBedType] = useState(bed?.type || '')
  const [selectedDoctorId, setSelectedDoctorId] = useState('')
  const [admissionReason, setAdmissionReason] = useState('')
  const [estimatedDuration, setEstimatedDuration] = useState(1)

  // Fetch patients
  const { data: patientsData } = useGetPatients()
  const patients = patientsData?.data?.patients || []

  // Fetch available beds
  const { data: availableBedsData } = useGetAvailableBeds({
    ward: selectedWard,
    type: selectedBedType
  })
  const availableBeds = availableBedsData?.data?.beds || []

  // Mock doctors (in real app, fetch from API)
  const doctors = [
    { id: '1', name: 'Dr. John Smith', department: 'General' },
    { id: '2', name: 'Dr. Sarah Johnson', department: 'ICU' },
    { id: '3', name: 'Dr. Michael Brown', department: 'Emergency' }
  ]

  // Filter patients based on search
  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const name = p.personalInfo?.name || ''
      const phone = p.contact?.phone || ''
      const search = searchPatient.toLowerCase()
      return name.toLowerCase().includes(search) || phone.includes(search)
    })
  }, [patients, searchPatient])

  // Book bed mutation
  const bookBedMutation = useBookBed()

  // Calculate estimated cost
  const estimatedCost = (bed?.pricePerDay || 0) * estimatedDuration

  const handleNext = () => {
    if (step === 1 && !selectedPatient) {
      alert('Please select a patient')
      return
    }
    if (step === 2 && !selectedDoctorId) {
      alert('Please select a doctor')
      return
    }
    setStep(step + 1)
  }

  const handlePrevious = () => {
    setStep(step - 1)
  }

  const handleConfirm = async () => {
    try {
      await bookBedMutation.mutateAsync({
        id: bed._id,
        data: {
          patientId: selectedPatient._id,
          doctorId: selectedDoctorId,
          admissionReason,
          estimatedDuration
        }
      })
      alert('Bed booked successfully!')
      onClose()
    } catch (error) {
      alert('Error booking bed: ' + (error.response?.data?.message || error.message))
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
        {/* Header */}
        <div className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold">Book Bed - {bed?.bedNumber}</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-blue-700 p-1 rounded"
          >
            ✕
          </button>
        </div>

        {/* Stepper */}
        <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  s === step
                    ? 'bg-blue-600 text-white'
                    : s < step
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}
              >
                {s < step ? '✓' : s}
              </div>
              {s < 4 && (
                <div
                  className={`w-12 h-1 ${
                    s < step ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                ></div>
              )}
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="px-6 py-6 max-h-96 overflow-y-auto">
          {/* Step 1: Select Patient */}
          {step === 1 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Step 1: Search Patient
              </h3>
              <input
                type="text"
                placeholder="Search by name or phone..."
                value={searchPatient}
                onChange={(e) => setSearchPatient(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {filteredPatients.length === 0 ? (
                  <p className="text-gray-600 text-center py-4">No patients found</p>
                ) : (
                  filteredPatients.map((patient) => (
                    <div
                      key={patient._id}
                      onClick={() => setSelectedPatient(patient)}
                      className={`p-4 border rounded-lg cursor-pointer transition ${
                        selectedPatient?._id === patient._id
                          ? 'bg-blue-50 border-blue-500 border-2'
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <p className="font-semibold text-gray-900">
                        {patient.personalInfo?.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        Phone: {patient.contact?.phone}
                      </p>
                      <p className="text-sm text-gray-600">
                        Blood Type: {patient.personalInfo?.bloodType}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Step 2: Select Bed and Doctor */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Step 2: Select Ward, Type & Doctor
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Ward
                  </label>
                  <select
                    value={selectedWard}
                    onChange={(e) => setSelectedWard(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Ward</option>
                    <option value="General">General</option>
                    <option value="ICU">ICU</option>
                    <option value="Emergency">Emergency</option>
                    <option value="Maternity">Maternity</option>
                    <option value="Pediatric">Pediatric</option>
                    <option value="Private">Private</option>
                    <option value="Semi-Private">Semi-Private</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Bed Type
                  </label>
                  <select
                    value={selectedBedType}
                    onChange={(e) => setSelectedBedType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Type</option>
                    <option value="Standard">Standard</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="ICU">ICU</option>
                    <option value="Ventilator">Ventilator</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Available Beds
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {availableBeds.length === 0 ? (
                    <p className="text-gray-600 col-span-3">No available beds</p>
                  ) : (
                    availableBeds.map((availBed) => (
                      <button
                        key={availBed._id}
                        className="p-2 border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 text-sm"
                      >
                        {availBed.bedNumber}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Assign Doctor
                </label>
                <select
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} - {doc.department}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Step 3: Admission Details */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Step 3: Admission Details
              </h3>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Admission Reason
                </label>
                <textarea
                  value={admissionReason}
                  onChange={(e) => setAdmissionReason(e.target.value)}
                  placeholder="Enter admission reason..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Estimated Duration (days)
                </label>
                <input
                  type="number"
                  min="1"
                  value={estimatedDuration}
                  onChange={(e) => setEstimatedDuration(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Estimated Cost:</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${estimatedCost.toFixed(2)}
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Confirmation */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Step 4: Confirm Booking
              </h3>

              <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Patient</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {selectedPatient?.personalInfo?.name}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Bed Number</p>
                  <p className="text-lg font-semibold text-gray-900">{bed?.bedNumber}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Ward</p>
                  <p className="text-lg font-semibold text-gray-900">{bed?.ward}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Assigned Doctor</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {doctors.find((d) => d.id === selectedDoctorId)?.name}
                  </p>
                </div>

                <div className="border-t pt-3">
                  <p className="text-sm text-gray-600">Admission Reason</p>
                  <p className="text-sm text-gray-900">{admissionReason}</p>
                </div>

                <div className="border-t pt-3">
                  <p className="text-sm text-gray-600">Duration & Cost</p>
                  <p className="text-sm text-gray-900">
                    {estimatedDuration} day(s) × ${bed?.pricePerDay}/day = ${estimatedCost.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t flex justify-between">
          <button
            onClick={handlePrevious}
            disabled={step === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Previous
          </button>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100 transition"
            >
              Cancel
            </button>

            {step < 4 ? (
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleConfirm}
                disabled={bookBedMutation.isPending}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {bookBedMutation.isPending ? 'Booking...' : 'Confirm Booking'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BedBookingModal
