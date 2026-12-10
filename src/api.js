import axios from 'axios'

const apiBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

const api = axios.create({ baseURL: apiBase, timeout: 25000 })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('zarsar_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    if (error.response?.status === 401 && !url.includes('/auth/login')) {
      localStorage.removeItem('zarsar_token')
      window.dispatchEvent(new Event('zarsar-unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default api
