import React, { createContext, useContext, useState, useEffect } from 'react'
import authAPI from '../api/authAPI'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token') || null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // On mount, restore session if token exists
  useEffect(() => {
    const restoreSession = async () => {
      if (token) {
        try {
          const response = await authAPI.getMe()
          setUser(response.data.user)
          setIsAuthenticated(true)
        } catch (error) {
          console.error('Session restore failed:', error)
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setToken(null)
          setIsAuthenticated(false)
        }
      }
      setLoading(false)
    }

    restoreSession()
  }, [token])

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials)
      const { token, user } = response.data

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      setToken(token)
      setUser(user)
      setIsAuthenticated(true)

      return { success: true, user }
    } catch (error) {
      console.error('Login error:', error)
      const message = error.response?.data?.message || error.message || 'Login failed'
      return { success: false, message }
    }
  }

  const register = async (data) => {
    try {
      const response = await authAPI.register(data)
      const { token, user } = response.data

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      setToken(token)
      setUser(user)
      setIsAuthenticated(true)

      return { success: true, user }
    } catch (error) {
      console.error('Registration error:', error)
      const message = error.response?.data?.message || error.message || 'Registration failed'
      return { success: false, message }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    setIsAuthenticated(false)
    window.location.href = '/login'
  }

  const changePassword = async (data) => {
    try {
      await authAPI.changePassword(data)
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password'
      return { success: false, message }
    }
  }

  const forgotPassword = async (email) => {
    try {
      await authAPI.forgotPassword(email)
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send reset email'
      return { success: false, message }
    }
  }

  const resetPassword = async (token, password, confirmPassword) => {
    try {
      await authAPI.resetPassword(token, password, confirmPassword)
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reset password'
      return { success: false, message }
    }
  }

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    changePassword,
    forgotPassword,
    resetPassword
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
