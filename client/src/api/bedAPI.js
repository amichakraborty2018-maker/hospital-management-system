import axios from './axios'

const bedAPI = {
  // Get all beds with filters
  getBeds: (params = {}) => {
    return axios.get('/beds', { params })
  },

  // Get single bed
  getBed: (id) => {
    return axios.get(`/beds/${id}`)
  },

  // Create single bed
  createBed: (data) => {
    return axios.post('/beds', data)
  },

  // Bulk create beds
  bulkCreateBeds: (data) => {
    return axios.post('/beds/bulk', data)
  },

  // Update bed details
  updateBed: (id, data) => {
    return axios.put(`/beds/${id}`, data)
  },

  // Update bed status
  updateBedStatus: (id, status) => {
    return axios.patch(`/beds/${id}/status`, { status })
  },

  // Book a bed
  bookBed: (id, data) => {
    return axios.post(`/beds/${id}/book`, data)
  },

  // Release a bed
  releaseBed: (id) => {
    return axios.post(`/beds/${id}/release`)
  },

  // Get bed statistics
  getBedStats: () => {
    return axios.get('/beds/stats')
  },

  // Get available beds
  getAvailableBeds: (params = {}) => {
    return axios.get('/beds/available', { params })
  }
}

export default bedAPI
