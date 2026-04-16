// orderService: Bestellungen aufgeben und verfolgen
import api from './api'

export const orderService = {
  create: (data) => api.post('/orders', data),
  getMine: () => api.get('/orders/my-orders'),
  getById: (id) => api.get(`/orders/${id}`),
  getAll: (params = {}) => api.get('/orders', { params }),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
}
