// restaurantService: API-Aufrufe für Restaurants und Menüs
import api from './api'

export const restaurantService = {
  // Alle Restaurants (mit Filter)
  getAll: (params = {}) => api.get('/restaurants', { params }),
  // Einzelnes Restaurant mit Menü
  getById: (id) => api.get(`/restaurants/${id}`),
  // Featured Restaurants für Startseite
  getFeatured: () => api.get('/restaurants/featured'),
  // Alle Küchen-Kategorien
  getCuisines: () => api.get('/restaurants/cuisines'),
  // Admin: Restaurant erstellen
  create: (data) => api.post('/restaurants', data),
  // Admin: Restaurant bearbeiten
  update: (id, data) => api.put(`/restaurants/${id}`, data),
  // Admin: Restaurant löschen
  delete: (id) => api.delete(`/restaurants/${id}`),
}
