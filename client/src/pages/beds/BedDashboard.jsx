import React, { useState, useEffect } from 'react'
import { useGetBeds, useGetBedStats, useUpdateBedStatus } from '../../hooks/useBeds'
import { useSocket } from '../../context/SocketContext'
import BedCard from '../../components/beds/BedCard'
import BedFormModal from './BedFormModal'
import BedBookingModal from './BedBookingModal'

const BedDashboard = () => {
  const [selectedWard, setSelectedWard] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedType, setSelectedType] = useState('All')
  const [showFormModal, setShowFormModal] = useState(false)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [selectedBed, setSelectedBed] = useState(null)
  const [lastUpdate, setLastUpdate] = useState(new Date())

  const { socket, isConnected } = useSocket()

  // Build filters
  const filters = {
    ...(selectedWard !== 'All' && { ward: selectedWard }),
    ...(selectedStatus !== 'All' && { status: selectedStatus }),
    ...(selectedType !== 'All' && { type: selectedType })
  }

  // Fetch data
  const { data: bedsData, isLoading: bedsLoading, error: bedsError } = useGetBeds(filters)
  const { data: statsData, isLoading: statsLoading } = useGetBedStats()
  const updateBedStatusMutation = useUpdateBedStatus()

  const beds = bedsData?.data?.beds || []
  const stats = statsData?.data?.stats || {}

  // Listen to socket updates
  useEffect(() => {
    if (socket) {
      socket.on('bed:statusChanged', () => {
        setLastUpdate(new Date())
      })
      return () => {
        socket.off('bed:statusChanged')
      }
    }
  }, [socket])

  const handleBook = (bed) => {
    setSelectedBed(bed)
    setShowBookingModal(true)
  }

  const handleRelease = async (bed) => {
    if (confirm(`Release bed ${bed.bedNumber}?`)) {
      updateBedStatusMutation.mutate(
        { id: bed._id, status: 'Cleaning' },
        {
          onSuccess: () => {
            alert('Bed released successfully')
          },
          onError: (error) => {
            alert('Error releasing bed: ' + (error.response?.data?.message || error.message))
          }
        }
      )
    }
  }

  const handleMaintenance = async (bed) => {
    if (confirm(`Set bed ${bed.bedNumber} to maintenance?`)) {
      updateBedStatusMutation.mutate(
        { id: bed._id, status: 'Maintenance' },
        {
          onSuccess: () => {
            alert('Bed set to maintenance')
          },
          onError: (error) => {
            alert('Error: ' + (error.response?.data?.message || error.message))
          }
        }
      )
    }
  }

  const handleDetailClick = (bed) => {
    // Could open a detail modal here
    console.log('Bed details:', bed)
  }

  const wards = ['All', 'General', 'ICU', 'Emergency', 'Maternity', 'Pediatric', 'Private', 'Semi-Private']
  const bedStatuses = ['All', 'Available', 'Occupied', 'Reserved', 'Maintenance', 'Cleaning']
  const bedTypes = ['All', 'Standard', 'Deluxe', 'ICU', 'Ventilator']

  // Format time
  const formatLastUpdate = () => {
    const now = new Date()
    const diff = Math.floor((now - lastUpdate) / 1000)
    if (diff < 60) return `${diff}s ago`
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    return `${Math.floor(diff / 3600)}h ago`
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold text-gray-900">Bed Management</h1>
          <div className="flex items-center gap-4">
            {/* Live indicator */}
            <div className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full animate-pulse ${
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                }`}
              ></div>
              <span className="text-sm text-gray-600">
                {isConnected ? 'Live' : 'Offline'}
              </span>
            </div>
            {/* Last updated */}
            <span className="text-xs text-gray-500">
              Updated: {formatLastUpdate()}
            </span>
            {/* Add Bed Button */}
            <button
              onClick={() => setShowFormModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
            >
              + Add Bed
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {/* Total Beds */}
        <div className="bg-white rounded-lg shadow p-4 border-t-4 border-gray-400">
          <p className="text-gray-600 text-sm font-semibold">Total Beds</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total || 0}</p>
        </div>

        {/* Available */}
        <div className="bg-white rounded-lg shadow p-4 border-t-4 border-green-500">
          <p className="text-gray-600 text-sm font-semibold">Available</p>
          <p className="text-2xl font-bold text-green-600">{stats.available || 0}</p>
        </div>

        {/* Occupied */}
        <div className="bg-white rounded-lg shadow p-4 border-t-4 border-red-500">
          <p className="text-gray-600 text-sm font-semibold">Occupied</p>
          <p className="text-2xl font-bold text-red-600">{stats.occupied || 0}</p>
        </div>

        {/* Reserved */}
        <div className="bg-white rounded-lg shadow p-4 border-t-4 border-amber-500">
          <p className="text-gray-600 text-sm font-semibold">Reserved</p>
          <p className="text-2xl font-bold text-amber-600">{stats.reserved || 0}</p>
        </div>

        {/* Occupancy Rate */}
        <div className="bg-white rounded-lg shadow p-4 border-t-4 border-blue-500">
          <p className="text-gray-600 text-sm font-semibold">Occupancy Rate</p>
          <p className="text-2xl font-bold text-blue-600">{stats.occupancyRate || 0}%</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Ward Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Ward</label>
            <div className="flex flex-wrap gap-2">
              {wards.map((ward) => (
                <button
                  key={ward}
                  onClick={() => setSelectedWard(ward)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                    selectedWard === ward
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {ward}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {bedStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {bedTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Beds Grid by Ward */}
      {bedsLoading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading beds...</p>
        </div>
      ) : bedsError ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error loading beds: {bedsError.message}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {wards.slice(1).map((ward) => {
            const wardBeds = beds.filter((b) => b.ward === ward)
            if (wardBeds.length === 0) return null

            return (
              <div key={ward}>
                <h2 className="text-xl font-bold text-gray-800 mb-4">{ward} Ward</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {wardBeds.map((bed) => (
                    <BedCard
                      key={bed._id}
                      bed={bed}
                      onBook={handleBook}
                      onRelease={handleRelease}
                      onMaintenance={handleMaintenance}
                      onDetailClick={handleDetailClick}
                    />
                  ))}
                </div>
              </div>
            )
          })}

          {beds.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600">No beds found</p>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showFormModal && (
        <BedFormModal
          isOpen={showFormModal}
          onClose={() => setShowFormModal(false)}
        />
      )}

      {showBookingModal && selectedBed && (
        <BedBookingModal
          isOpen={showBookingModal}
          onClose={() => {
            setShowBookingModal(false)
            setSelectedBed(null)
          }}
          bed={selectedBed}
        />
      )}
    </div>
  )
}

export default BedDashboard
