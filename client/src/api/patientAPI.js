import instance from './axios'

export const patientAPI = {
  // Get all patients with filters and pagination
  getPatients: (params = {}) =>
    instance.get('/patients', { params }),

  // Get single patient by ID
  getPatient: (id) =>
    instance.get(`/patients/${id}`),

  // Create new patient
  createPatient: (data) =>
    instance.post('/patients', data),

  // Update patient
  updatePatient: (id, data) =>
    instance.put(`/patients/${id}`, data),

  // Delete patient
  deletePatient: (id) =>
    instance.delete(`/patients/${id}`),

  // Admit patient
  admitPatient: (id, data) =>
    instance.post(`/patients/${id}/admit`, data),

  // Discharge patient
  dischargePatient: (id, data) =>
    instance.put(`/patients/${id}/discharge`, data),

  // Get patient history
  getPatientHistory: (id) =>
    instance.get(`/patients/${id}/history`),

  // Get patient statistics
  getPatientStats: () =>
    instance.get('/patients/stats')
}

export default patientAPI
