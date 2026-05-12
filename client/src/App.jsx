import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import PrivateRoute from './components/PrivateRoute'
import Home from './pages/Home'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/dashboard/Dashboard'
import PatientList from './pages/patients/PatientList'
import PatientForm from './pages/patients/PatientForm'
import PatientDetail from './pages/patients/PatientDetail'
import BedDashboard from './pages/beds/BedDashboard'

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />

            {/* Patient Management Routes */}
            <Route
              path="/patients"
              element={
                <PrivateRoute>
                  <PatientList />
                </PrivateRoute>
              }
            />
            <Route
              path="/patients/new"
              element={
                <PrivateRoute>
                  <PatientForm />
                </PrivateRoute>
              }
            />
            <Route
              path="/patients/:id"
              element={
                <PrivateRoute>
                  <PatientDetail />
                </PrivateRoute>
              }
            />
            <Route
              path="/patients/:id/edit"
              element={
                <PrivateRoute>
                  <PatientForm />
                </PrivateRoute>
              }
            />

            {/* Bed Management Routes */}
            <Route
              path="/beds"
              element={
                <PrivateRoute>
                  <BedDashboard />
                </PrivateRoute>
              }
            />

            {/* Redirect to dashboard by default */}
            <Route path="/home" element={<Navigate to="/dashboard" replace />} />

            {/* 404 - Not found */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
  )
}

export default App

