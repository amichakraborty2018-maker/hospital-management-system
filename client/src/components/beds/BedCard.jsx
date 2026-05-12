import React, { useState } from 'react'

const BedCard = ({
  bed,
  onBook,
  onRelease,
  onMaintenance,
  onDetailClick
}) => {
  const [isHovering, setIsHovering] = useState(false)

  // Status colors
  const getStatusColor = (status) => {
    const colors = {
      Available: 'bg-green-50 border-green-200',
      Occupied: 'bg-red-50 border-red-200',
      Reserved: 'bg-amber-50 border-amber-200',
      Maintenance: 'bg-gray-50 border-gray-200',
      Cleaning: 'bg-blue-50 border-blue-200'
    }
    return colors[status] || 'bg-white border-gray-200'
  }

  const getStatusBadgeColor = (status) => {
    const colors = {
      Available: 'bg-green-100 text-green-800',
      Occupied: 'bg-red-100 text-red-800',
      Reserved: 'bg-amber-100 text-amber-800',
      Maintenance: 'bg-gray-100 text-gray-800',
      Cleaning: 'bg-blue-100 text-blue-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getWardBadgeColor = (ward) => {
    const colors = {
      General: 'bg-blue-100 text-blue-800',
      ICU: 'bg-red-100 text-red-800',
      Emergency: 'bg-orange-100 text-orange-800',
      Maternity: 'bg-pink-100 text-pink-800',
      Pediatric: 'bg-purple-100 text-purple-800',
      Private: 'bg-indigo-100 text-indigo-800',
      'Semi-Private': 'bg-cyan-100 text-cyan-800'
    }
    return colors[ward] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div
      className={`${getStatusColor(bed.status)} border rounded-lg p-4 cursor-pointer transition-all duration-200 hover:shadow-lg ${
        isHovering ? 'scale-105' : 'scale-100'
      }`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onClick={() => onDetailClick && onDetailClick(bed)}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold text-gray-800">{bed.bedNumber}</h3>
          <p className="text-xs text-gray-600">Floor {bed.floor}</p>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusBadgeColor(bed.status)}`}>
          {bed.status}
        </span>
      </div>

      {/* Ward and Type */}
      <div className="flex gap-2 mb-3 flex-wrap">
        <span className={`px-2 py-1 rounded text-xs font-medium ${getWardBadgeColor(bed.ward)}`}>
          {bed.ward}
        </span>
        <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
          {bed.type}
        </span>
      </div>

      {/* Patient Info (if occupied) */}
      {bed.currentPatient && (
        <div className="mb-3 p-2 bg-white bg-opacity-50 rounded">
          <p className="text-xs text-gray-700">
            <span className="font-semibold">Patient:</span> {bed.currentPatient.personalInfo?.name || 'Unknown'}
          </p>
          {bed.assignedDoctor && (
            <p className="text-xs text-gray-700">
              <span className="font-semibold">Doctor:</span> {bed.assignedDoctor.name}
            </p>
          )}
        </div>
      )}

      {/* Features */}
      {bed.features && bed.features.length > 0 && (
        <div className="mb-3">
          <p className="text-xs text-gray-600 mb-1">Features:</p>
          <div className="flex gap-1 flex-wrap">
            {bed.features.map((feature, idx) => (
              <span key={idx} className="text-xs bg-white bg-opacity-70 px-1 py-0.5 rounded">
                {feature}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Price */}
      <div className="mb-3 p-2 bg-white bg-opacity-50 rounded">
        <p className="text-xs font-semibold text-gray-800">
          ${bed.pricePerDay} <span className="text-gray-600 font-normal">per day</span>
        </p>
      </div>

      {/* Quick Actions */}
      {isHovering && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-current border-opacity-20">
          {bed.status === 'Available' && onBook && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onBook(bed)
              }}
              className="flex-1 px-2 py-1 bg-green-500 hover:bg-green-600 text-white rounded text-xs font-semibold transition"
            >
              Book
            </button>
          )}
          {bed.status === 'Occupied' && onRelease && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onRelease(bed)
              }}
              className="flex-1 px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-semibold transition"
            >
              Release
            </button>
          )}
          {bed.status !== 'Maintenance' && onMaintenance && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onMaintenance(bed)
              }}
              className="flex-1 px-2 py-1 bg-gray-500 hover:bg-gray-600 text-white rounded text-xs font-semibold transition"
            >
              Maintain
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default BedCard
