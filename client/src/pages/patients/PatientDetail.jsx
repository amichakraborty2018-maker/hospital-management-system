import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useGetPatient, useAdmitPatient, useDischargePatient } from '../../hooks/usePatients'
import ConfirmDialog from '../../components/ui/ConfirmDialog'

export const PatientDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [dischargDialog, setDischargeDialog] = useState({
    isOpen: false,
    isLoading: false
  })

  const { data: patientData, isLoading } = useGetPatient(id)
  const patient = patientData?.data?.patient

  const admitMutation = useAdmitPatient()
  const dischargeMutation = useDischargePatient()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading patient details...</p>
        </div>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg">Patient not found</p>
          <button
            onClick={() => navigate('/patients')}
            className="mt-4 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            Back to Patients
          </button>
        </div>
      </div>
    )
  }

  const activeAdmission = patient.admissions?.find((a) => a.status === 'Active')

  const handleAdmit = () => {
    navigate(`/patients/${id}/admit`)
  }

  const handleDischarge = () => {
    setDischargeDialog({ isOpen: true, isLoading: false })
  }

  const handleConfirmDischarge = async () => {
    setDischargeDialog({ isOpen: true, isLoading: true })
    try {
      await dischargeMutation.mutateAsync({ id, data: {} })
      setDischargeDialog({ isOpen: false, isLoading: false })
    } catch (error) {
      console.error('Discharge error:', error)
      setDischargeDialog({ isOpen: true, isLoading: false })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <button
          onClick={() => navigate('/patients')}
          className="text-primary-600 hover:text-primary-700 font-medium mb-6 flex items-center gap-2"
        >
          ← Back to Patients
        </button>

        {/* Patient Header Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-start gap-8">
            {/* Avatar */}
            <div className="w-32 h-32 bg-primary-600 text-white rounded-full flex items-center justify-center text-5xl font-bold shadow-lg">
              {patient.personalInfo.photo ? (
                <img
                  src={patient.personalInfo.photo}
                  alt={patient.personalInfo.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                patient.personalInfo.name.charAt(0).toUpperCase()
              )}
            </div>

            {/* Patient Info */}
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-4">
                <h1 className="text-3xl font-bold text-gray-900">
                  {patient.personalInfo.name}
                </h1>
                {activeAdmission && (
                  <span className="bg-green-100 text-green-800 px-4 py-1 rounded-full text-sm font-semibold">
                    Admitted
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-gray-600 text-sm">Age</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {patient.age || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Gender</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {patient.personalInfo.gender || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Blood Type</p>
                  <p className="text-lg font-semibold text-red-600">
                    {patient.personalInfo.bloodType || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Phone</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {patient.contact.phone}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2">
              <button
                onClick={() => navigate(`/patients/${id}/edit`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                Edit Patient
              </button>
              {!activeAdmission ? (
                <button
                  onClick={handleAdmit}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                >
                  Admit Patient
                </button>
              ) : (
                <button
                  onClick={handleDischarge}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-medium"
                >
                  Discharge Patient
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          {/* Tab Navigation */}
          <div className="border-b flex gap-8 px-8">
            {['overview', 'admissions', 'prescriptions', 'billing'].map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-2 font-medium border-b-2 transition capitalize ${
                    activeTab === tab
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Contact Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Contact Information
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Email</p>
                      <p className="text-gray-900 font-medium">
                        {patient.contact.email || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Phone</p>
                      <p className="text-gray-900 font-medium">
                        {patient.contact.phone}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600 mb-1">Address</p>
                      <p className="text-gray-900 font-medium">
                        {patient.contact.address?.street && (
                          <>
                            {patient.contact.address.street},{' '}
                            {patient.contact.address.city},
                            {patient.contact.address.state}{' '}
                            {patient.contact.address.pincode}
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Emergency Contact */}
                  {patient.contact.emergencyContact?.name && (
                    <div className="mt-6 pt-6 border-t">
                      <h4 className="font-semibold text-gray-900 mb-4">
                        Emergency Contact
                      </h4>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Name</p>
                          <p className="text-gray-900 font-medium">
                            {patient.contact.emergencyContact.name}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Relation</p>
                          <p className="text-gray-900 font-medium">
                            {patient.contact.emergencyContact.relation}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-sm text-gray-600 mb-1">Phone</p>
                          <p className="text-gray-900 font-medium">
                            {patient.contact.emergencyContact.phone}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Medical Information */}
                <div className="border-t pt-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Medical Information
                  </h3>
                  <div className="space-y-4">
                    {patient.medicalInfo && patient.medicalInfo.allergies && patient.medicalInfo.allergies.length > 0 ? (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Allergies</p>
                        <div className="flex flex-wrap gap-2">
                          {patient.medicalInfo.allergies.map((allergy) => (
                            <span
                              key={allergy}
                              className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm"
                            >
                              {allergy}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Allergies</p>
                        <p className="text-gray-500 italic">No allergies recorded</p>
                      </div>
                    )}

                    {patient.medicalInfo && patient.medicalInfo.chronicConditions && patient.medicalInfo.chronicConditions.length > 0 ? (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">
                          Chronic Conditions
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {patient.medicalInfo.chronicConditions.map((condition) => (
                            <span
                              key={condition}
                              className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm"
                            >
                              {condition}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">
                          Chronic Conditions
                        </p>
                        <p className="text-gray-500 italic">No chronic conditions recorded</p>
                      </div>
                    )}

                    {patient.medicalInfo && patient.medicalInfo.notes ? (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Notes</p>
                        <p className="text-gray-900 bg-gray-50 p-4 rounded">
                          {patient.medicalInfo.notes}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Notes</p>
                        <p className="text-gray-500 italic">No notes added</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Insurance */}
                {patient.insurance ? (
                  <div className="border-t pt-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Insurance Information
                    </h3>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Provider</p>
                        <p className="text-gray-900 font-medium">
                          {patient.insurance.provider || '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Policy Number
                        </p>
                        <p className="text-gray-900 font-medium">
                          {patient.insurance.policyNumber || '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Valid Until</p>
                        <p className="text-gray-900 font-medium">
                          {patient.insurance.validUntil
                            ? new Date(
                                patient.insurance.validUntil
                              ).toLocaleDateString()
                            : '—'}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {/* Admissions Tab */}
            {activeTab === 'admissions' && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-6">
                  Admission History
                </h3>
                {patient.admissions && patient.admissions.length > 0 ? (
                  <div className="space-y-4">
                    {patient.admissions.map((admission, idx) => (
                      <div
                        key={idx}
                        className="border rounded-lg p-6 hover:bg-gray-50 transition"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-semibold text-gray-900">
                              {admission.reason}
                            </p>
                            <p className="text-gray-600 text-sm">
                              {admission.diagnosis}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              admission.status === 'Active'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {admission.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600">Admitted</p>
                            <p className="font-medium text-gray-900">
                              {new Date(admission.admittedAt).toLocaleDateString()}
                            </p>
                          </div>
                          {admission.dischargedAt && (
                            <div>
                              <p className="text-gray-600">Discharged</p>
                              <p className="font-medium text-gray-900">
                                {new Date(admission.dischargedAt).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                          <div>
                            <p className="text-gray-600">Ward/Bed</p>
                            <p className="font-medium text-gray-900">
                              {admission.ward} / {admission.bedNumber}
                            </p>
                          </div>
                          {admission.doctor && (
                            <div>
                              <p className="text-gray-600">Doctor</p>
                              <p className="font-medium text-gray-900">
                                {admission.doctor.name}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-center py-8">
                    No admission records
                  </p>
                )}
              </div>
            )}

            {/* Prescriptions Tab */}
            {activeTab === 'prescriptions' && (
              <div className="text-center py-8 text-gray-600">
                <p className="text-lg mb-4">Prescriptions feature coming soon</p>
                <p className="text-sm">This section will display patient prescriptions</p>
              </div>
            )}

            {/* Billing Tab */}
            {activeTab === 'billing' && (
              <div className="text-center py-8 text-gray-600">
                <p className="text-lg mb-4">Billing feature coming soon</p>
                <p className="text-sm">This section will display patient billing information</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Discharge Confirmation Dialog */}
      <ConfirmDialog
        isOpen={dischargDialog.isOpen}
        title="Discharge Patient"
        message={`Are you sure you want to discharge ${patient?.personalInfo.name}?`}
        variant="warning"
        onConfirm={handleConfirmDischarge}
        onCancel={() => setDischargeDialog({ isOpen: false, isLoading: false })}
        isLoading={dischargDialog.isLoading}
      />
    </div>
  )
}

export default PatientDetail
