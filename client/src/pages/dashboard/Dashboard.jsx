import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export const Dashboard = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading user information...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary-600">🏥 HMS</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-medium"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          {/* Welcome Card */}
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h1 className="text-4xl font-bold text-primary-800 mb-2">
              Welcome, {user.name}! 👋
            </h1>
            <p className="text-gray-600">
              Role: <span className="font-semibold capitalize text-accent-600">{user.role}</span>
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <button
              onClick={() => navigate('/patients')}
              className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition text-left hover:scale-105 transform duration-200"
            >
              <div className="text-4xl mb-2">👥</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Patients</h3>
              <p className="text-gray-600 text-sm">Manage patient records</p>
              <p className="text-primary-600 font-semibold mt-3">Click to continue →</p>
            </button>

            <button
              onClick={() => alert('Coming soon!')}
              className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition text-left opacity-60"
            >
              <div className="text-4xl mb-2">📅</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Appointments</h3>
              <p className="text-gray-600 text-sm">Schedule & manage visits</p>
              <p className="text-gray-500 font-semibold mt-3">Coming soon</p>
            </button>

            <button
              onClick={() => alert('Coming soon!')}
              className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition text-left opacity-60"
            >
              <div className="text-4xl mb-2">🏥</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Beds</h3>
              <p className="text-gray-600 text-sm">Track available beds</p>
              <p className="text-gray-500 font-semibold mt-3">Coming soon</p>
            </button>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-primary-800 mb-4">Quick Stats</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-primary-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm font-medium">Total Patients</p>
                <p className="text-3xl font-bold text-primary-800 mt-2">—</p>
                <p className="text-xs text-gray-500 mt-1">(Available in Patients page)</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm font-medium">Currently Admitted</p>
                <p className="text-3xl font-bold text-green-600 mt-2">—</p>
                <p className="text-xs text-gray-500 mt-1">(Available in Patients page)</p>
              </div>
              <div className="bg-warning-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm font-medium">Discharged Today</p>
                <p className="text-3xl font-bold text-warning-600 mt-2">—</p>
                <p className="text-xs text-gray-500 mt-1">(Available in Patients page)</p>
              </div>
              <div className="bg-accent-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm font-medium">Admitted Today</p>
                <p className="text-3xl font-bold text-accent-600 mt-2">—</p>
                <p className="text-xs text-gray-500 mt-1">(Available in Patients page)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
