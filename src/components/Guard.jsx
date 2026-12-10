import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { homeFor } from '../utils'
import { Loader } from './ui'

export default function Guard({ children, allow }) {
  const { user, loading } = useAuth()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  if (allow && !allow.includes(user.account_status)) return <Navigate to={homeFor(user)} replace />
  return children
}
