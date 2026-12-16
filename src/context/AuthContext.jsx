import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pendingNotice, setPendingNotice] = useState(false)
  const [impersonating, setImpersonating] = useState(() => Boolean(localStorage.getItem('zarsar_admin_token')))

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
    const onUnauthorized = () => {
      setUser(null)
      setImpersonating(false)
    }
    const onRestoreAdmin = async () => {
      try {
        const { data } = await api.get('/auth/me/')
        if (live) {
          setUser(data)
          setImpersonating(false)
        }
      } catch {
        if (live) {
          setUser(null)
          setImpersonating(false)
        }
      }
    }
    window.addEventListener('zarsar-unauthorized', onUnauthorized)
    window.addEventListener('zarsar-restore-admin', onRestoreAdmin)
    return () => {
      live = false
      window.removeEventListener('zarsar-unauthorized', onUnauthorized)
      window.removeEventListener('zarsar-restore-admin', onRestoreAdmin)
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
      sessionStorage.removeItem('zarsar_gift_later')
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
    impersonating,
    enterMemberDesk(access, member) {
      const staffToken = localStorage.getItem('zarsar_token')
      if (staffToken) localStorage.setItem('zarsar_admin_token', staffToken)
      localStorage.setItem('zarsar_token', access)
      setUser(member)
      setImpersonating(true)
      return member
    },
    async leaveMemberDesk() {
      const staffToken = localStorage.getItem('zarsar_admin_token')
      localStorage.removeItem('zarsar_admin_token')
      setImpersonating(false)
      if (!staffToken) {
        localStorage.removeItem('zarsar_token')
        setUser(null)
        return null
      }
      localStorage.setItem('zarsar_token', staffToken)
      const { data } = await api.get('/auth/me/')
      setUser(data)
      return data
    },
    logout() {
      localStorage.removeItem('zarsar_token')
      localStorage.removeItem('zarsar_admin_token')
      setUser(null)
      setPendingNotice(false)
      setImpersonating(false)
    },
    pendingNotice,
    setPendingNotice,
    async refreshUser() {
      const { data } = await api.get('/auth/me/')
      setUser(data)
      if (data.account_status === 'approved') setPendingNotice(false)
      return data
    },
  }), [user, company, loading, pendingNotice, impersonating])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
