import axios from 'axios'

export const LIVE_API = 'https://zarsar.pythonanywhere.com/api'

const fromEnv = (import.meta.env.VITE_API_URL || '').trim()
const apiBase = (fromEnv || LIVE_API).replace(/\/$/, '')

export const API_ORIGIN = apiBase.replace(/\/api\/?$/, '')

export function mediaUrl(url) {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`
}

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
      const staffToken = localStorage.getItem('zarsar_admin_token')
      localStorage.removeItem('zarsar_token')
      if (staffToken) {
        localStorage.setItem('zarsar_token', staffToken)
        localStorage.removeItem('zarsar_admin_token')
        window.dispatchEvent(new Event('zarsar-restore-admin'))
      } else {
        window.dispatchEvent(new Event('zarsar-unauthorized'))
      }
    }
    return Promise.reject(error)
  },
)

export default api
