import React, { useState } from 'react'
import { useCreateBed, useBulkCreateBeds } from '../../hooks/useBeds'

const BedFormModal = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState('single') // 'single' or 'bulk'
  const [bedNumber, setBedNumber] = useState('')
  const [floor, setFloor] = useState('')
  const [roomNumber, setRoomNumber] = useState('')
  const [ward, setWard] = useState('General')
  const [type, setType] = useState('Standard')
  const [pricePerDay, setPricePerDay] = useState('')
  const [features, setFeatures] = useState({})
  const [bulkCount, setBulkCount] = useState(1)
  const [showPreview, setShowPreview] = useState(false)

  // Mutations
  const createBedMutation = useCreateBed()
  const bulkCreateBedsMutation = useBulkCreateBeds()

  const allFeatures = ['AC', 'TV', 'Attached Bathroom', 'WiFi', 'Oxygen Support', 'Cardiac Monitor']

  // Generate preview for bulk creation
  const generatePreview = () => {
    if (!ward || bulkCount < 1) return []
    const wardPrefix = ward.substring(0, 3).toUpperCase()
    const preview = []
    for (let i = 1; i <= Math.min(bulkCount, 10); i++) {
      preview.push(`${wardPrefix}-${String(i).padStart(3, '0')}`)
    }
    if (bulkCount > 10) preview.push(`... and ${bulkCount - 10} more`)
    return preview
  }

  const handleFeatureToggle = (feature) => {
    setFeatures((prev) => ({
      ...prev,
      [feature]: !prev[feature]
    }))
  }

  const getSelectedFeatures = () => {
    return Object.keys(features).filter((f) => features[f])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (mode === 'single') {
      if (!bedNumber || floor === '' || !ward || !pricePerDay) {
        alert('Please fill all required fields')
        return
      }

      try {
        await createBedMutation.mutateAsync({
          bedNumber,
          floor: parseInt(floor),
          roomNumber,
          ward,
          type,
          pricePerDay: parseFloat(pricePerDay),
          features: getSelectedFeatures()
        })
        alert('Bed created successfully!')
        resetForm()
        onClose()
      } catch (error) {
        alert('Error creating bed: ' + (error.response?.data?.message || error.message))
      }
    } else {
      if (!ward || floor === '' || bulkCount < 1 || !pricePerDay) {
        alert('Please fill all required fields')
        return
      }

      try {
        await bulkCreateBedsMutation.mutateAsync({
          ward,
          floor: parseInt(floor),
          count: parseInt(bulkCount),
          type,
          pricePerDay: parseFloat(pricePerDay)
        })
        alert(`${bulkCount} beds created successfully!`)
        resetForm()
        onClose()
      } catch (error) {
        alert('Error creating beds: ' + (error.response?.data?.message || error.message))
      }
    }
  }

  const resetForm = () => {
    setBedNumber('')
    setFloor('')
    setRoomNumber('')
    setWard('General')
    setType('Standard')
    setPricePerDay('')
    setFeatures({})
    setBulkCount(1)
    setShowPreview(false)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
        {/* Header */}
        <div className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold">Add Bed</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-blue-700 p-1 rounded"
          >
            ✕
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="px-6 py-4 border-b bg-gray-50 flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="single"
              checked={mode === 'single'}
              onChange={(e) => setMode(e.target.value)}
              className="w-4 h-4"
            />
            <span className="font-semibold text-gray-700">Single Bed</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="bulk"
              checked={mode === 'bulk'}
              onChange={(e) => setMode(e.target.value)}
              className="w-4 h-4"
            />
            <span className="font-semibold text-gray-700">Bulk Create</span>
          </label>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4 max-h-96 overflow-y-auto">
          {/* Common Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Floor <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Ward <span className="text-red-500">*</span>
              </label>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="General">General</option>
                <option value="ICU">ICU</option>
                <option value="Emergency">Emergency</option>
                <option value="Maternity">Maternity</option>
                <option value="Pediatric">Pediatric</option>
                <option value="Private">Private</option>
                <option value="Semi-Private">Semi-Private</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Standard">Standard</option>
                <option value="Deluxe">Deluxe</option>
                <option value="ICU">ICU</option>
                <option value="Ventilator">Ventilator</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Price Per Day <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={pricePerDay}
                onChange={(e) => setPricePerDay(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                step="0.01"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          {/* Single Bed Fields */}
          {mode === 'single' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Bed Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={bedNumber}
                    onChange={(e) => setBedNumber(e.target.value)}
                    placeholder="e.g., GEN-001"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Room Number
                  </label>
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="e.g., 101A"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Features
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {allFeatures.map((feature) => (
                    <label key={feature} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={features[feature] || false}
                        onChange={() => handleFeatureToggle(feature)}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Bulk Create Fields */}
          {mode === 'bulk' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Number of Beds <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={bulkCount}
                  onChange={(e) => setBulkCount(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                  required
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-semibold"
                >
                  {showPreview ? 'Hide Preview' : 'Show Preview'}
                </button>

                {showPreview && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Generated Bed Numbers:</p>
                    <div className="flex flex-wrap gap-2">
                      {generatePreview().map((bedNum, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-mono"
                        >
                          {bedNum}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </form>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100 transition"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={createBedMutation.isPending || bulkCreateBedsMutation.isPending}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {createBedMutation.isPending || bulkCreateBedsMutation.isPending
              ? 'Creating...'
              : 'Create'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default BedFormModal
