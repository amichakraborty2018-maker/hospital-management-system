import instance from './axios'

export const authAPI = {
  register: (data) => instance.post('/auth/register', data),
  login: (credentials) => instance.post('/auth/login', credentials),
  getMe: () => instance.get('/auth/me'),
  changePassword: (data) => instance.put('/auth/change-password', data),
  forgotPassword: (email) => instance.post('/auth/forgot-password', { email }),
  resetPassword: (token, password, confirmPassword) =>
    instance.put(`/auth/reset-password/${token}`, { password, confirmPassword })
}

export default authAPI
