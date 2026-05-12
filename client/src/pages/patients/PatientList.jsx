import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DataTable from '../../components/ui/DataTable'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { SkeletonGrid } from '../../components/ui/Skeleton'
import {
  useGetPatients,
  useGetPatientStats,
  useDeletePatient
} from '../../hooks/usePatients'

export const PatientList = () => {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({
    search: '',
    gender: '',
    bloodType: '',
    admissionStatus: ''
  })
  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    patientId: null,
    patientName: ''
  })

  // Fetch patients and stats
  const { data: patientsData, isLoading: patientsLoading } = useGetPatients({
    page,
    limit: 10,
    search: filters.search,
    ...(filters.gender && { gender: filters.gender }),
    ...(filters.bloodType && { bloodType: filters.bloodType }),
    ...(filters.admissionStatus && { admissionStatus: filters.admissionStatus })
  })

  const { data: statsData, isLoading: statsLoading } = useGetPatientStats()
  const deletePatientMutation = useDeletePatient()

  const patients = patientsData?.data?.patients || []
  const total = patientsData?.data?.pagination?.total || 0
  const stats = statsData?.data?.stats || {}

  // Handle search
  const handleSearch = (searchTerm) => {
    setFilters((prev) => ({ ...prev, search: searchTerm }))
    setPage(1)
  }

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
    setPage(1)
  }

  // Clear filters
  const handleClearFilters = () => {
    setFilters({
      search: '',
      gender: '',
      bloodType: '',
      admissionStatus: ''
    })
    setPage(1)
  }

  // Handle delete
  const handleDeleteClick = (patient) => {
    setDeleteDialog({
      isOpen: true,
      patientId: patient._id,
      patientName: patient.personalInfo.name
    })
  }

  const handleConfirmDelete = async () => {
    await deletePatientMutation.mutateAsync(deleteDialog.patientId)
    setDeleteDialog({ isOpen: false, patientId: null, patientName: '' })
  }

  // Table columns
  const columns = [
    {
      key: 'photo',
      label: 'Photo',
      render: (_, patient) => (
        <div className="relative w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-semibold">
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
      )
    },
    {
      key: 'name',
      label: 'Name',
      render: (_, patient) => patient.personalInfo.name
    },
    {
      key: 'age',
      label: 'Age',
      render: (_, patient) => patient.age || '-'
    },
    {
      key: 'blood',
      label: 'Blood Type',
      render: (_, patient) => (
        <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
          {patient.personalInfo.bloodType || '-'}
        </span>
      )
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (_, patient) => patient.contact.phone
    },
    {
      key: 'status',
      label: 'Status',
      render: (_, patient) => {
        const activeAdmission = patient.admissions.find(
          (a) => a.status === 'Active'
        )
        return (
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              activeAdmission
                ? 'bg-green-100 text-green-800'
                : 'bg-blue-100 text-blue-800'
            }`}
          >
            {activeAdmission ? 'Admitted' : 'Outpatient'}
          </span>
        )
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, patient) => (
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/patients/${patient._id}`)}
            className="px-3 py-1 bg-primary-600 text-white rounded hover:bg-primary-700 text-sm transition"
          >
            View
          </button>
          <button
            onClick={() => navigate(`/patients/${patient._id}/edit`)}
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm transition"
          >
            Edit
          </button>
          <button
            onClick={() => handleDeleteClick(patient)}
            className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm transition"
          >
            Delete
          </button>
        </div>
      )
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
          <button
            onClick={() => navigate('/patients/new')}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-6 rounded-lg transition"
          >
            + Add Patient
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statsLoading ? (
            <SkeletonGrid count={4} />
          ) : (
            <>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600 text-sm font-medium">Total Patients</p>
                <p className="text-3xl font-bold text-primary-600 mt-2">
                  {stats.total || 0}
                </p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600 text-sm font-medium">Currently Admitted</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {stats.admitted || 0}
                </p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600 text-sm font-medium">Discharged Today</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">
                  {stats.dischargedToday || 0}
                </p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600 text-sm font-medium">Admitted Today</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {stats.admittedToday || 0}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select
              name="gender"
              value={filters.gender}
              onChange={handleFilterChange}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <select
              name="bloodType"
              value={filters.bloodType}
              onChange={handleFilterChange}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Blood Types</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>

            <select
              name="admissionStatus"
              value={filters.admissionStatus}
              onChange={handleFilterChange}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Statuses</option>
              <option value="Active">Admitted</option>
              <option value="Discharged">Discharged</option>
            </select>

            <button
              onClick={handleClearFilters}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-lg shadow p-6">
          <DataTable
            columns={columns}
            data={patients}
            loading={patientsLoading}
            onSearch={handleSearch}
            onPageChange={setPage}
            total={total}
            page={page}
            limit={10}
            searchPlaceholder="Search by name, phone, or email..."
            emptyMessage="No patients found"
          />
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="Delete Patient"
        message={`Are you sure you want to delete ${deleteDialog.patientName}? This action cannot be undone.`}
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() =>
          setDeleteDialog({ isOpen: false, patientId: null, patientName: '' })
        }
        isLoading={deletePatientMutation.isPending}
      />
    </div>
  )
}

export default PatientList
