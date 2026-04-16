// authService: Alle Auth-API-Aufrufe
import api from './api'
export const authService = {
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  verify2FA: (userId, code) => api.post('/auth/2fa/verify', { userId, code }),
  getMe: (token) => api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
  refreshToken: () => api.post('/auth/refresh'),
  logout: () => api.post('/auth/logout'),
  updateProfile: (data) => api.put('/auth/profile', data),
  deleteAccount: (password) => api.delete('/auth/account', { data: { password } }),
  gdprConsent: () => api.post('/auth/gdpr-consent'),
}
