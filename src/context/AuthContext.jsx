import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pendingNotice, setPendingNotice] = useState(false)

  useEffect(() => {
    let live = true
    async function boot() {
      try {
        const { data } = await api.get('/company/')
        if (live) setCompany(data)
      } catch {
        /* the house card falls back to placeholders */
      }
      try {
        if (localStorage.getItem('zarsar_token')) {
          const { data } = await api.get('/auth/me/')
          if (live) setUser(data)
        }
      } catch {
        localStorage.removeItem('zarsar_token')
        if (live) setUser(null)
      } finally {
        if (live) setLoading(false)
      }
    }
    boot()
    const onUnauthorized = () => setUser(null)
    window.addEventListener('zarsar-unauthorized', onUnauthorized)
    return () => {
      live = false
      window.removeEventListener('zarsar-unauthorized', onUnauthorized)
    }
  }, [])

  const value = useMemo(() => ({
    user,
    company,
    loading,
    setUser,
    setCompany,
    async login(email, password) {
      const { data } = await api.post('/auth/login/', { email, password })
      localStorage.setItem('zarsar_token', data.access)
      setUser(data.user)
      return data.user
    },
    async register(payload) {
      const { data } = await api.post('/auth/register/', payload)
      localStorage.setItem('zarsar_token', data.access)
      setUser(data.user)
      return data.user
    },
    logout() {
      localStorage.removeItem('zarsar_token')
      setUser(null)
      setPendingNotice(false)
    },
    pendingNotice,
    setPendingNotice,
    async refreshUser() {
      const { data } = await api.get('/auth/me/')
      setUser(data)
      if (data.account_status === 'approved') setPendingNotice(false)
      return data
    },
  }), [user, company, loading, pendingNotice])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
