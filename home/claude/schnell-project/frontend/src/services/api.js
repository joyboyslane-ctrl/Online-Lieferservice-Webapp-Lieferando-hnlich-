// API-Service: Axios mit Auth-Token-Interceptor und Silent-Refresh
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
}, err => Promise.reject(err))

let isRefreshing = false
let failedQueue = []
const processQueue = (err, token = null) => {
  failedQueue.forEach(p => err ? p.reject(err) : p.resolve(token))
  failedQueue = []
}

api.interceptors.response.use(
  res => res.data,
  async err => {
    const orig = err.config
    if (err.response?.status === 401 && !orig._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => failedQueue.push({ resolve, reject }))
          .then(token => { orig.headers.Authorization = `Bearer ${token}`; return api(orig) })
      }
      orig._retry = true; isRefreshing = true
      try {
        const { token } = await axios.post('/api/auth/refresh', {}, { withCredentials: true })
        localStorage.setItem('accessToken', token)
        api.defaults.headers.common.Authorization = `Bearer ${token}`
        processQueue(null, token)
        return api(orig)
      } catch (refreshErr) {
        processQueue(refreshErr, null)
        localStorage.removeItem('accessToken')
        window.location.href = '/login'
        return Promise.reject(refreshErr)
      } finally { isRefreshing = false }
    }
    const message = err.response?.data?.message || err.message || 'Fehler aufgetreten'
    return Promise.reject(new Error(message))
  }
)

export default api
