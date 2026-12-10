import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { homeFor } from '../utils'
import { Loader } from './ui'

export default function AdminGuard({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  if (!user.is_staff) return <Navigate to={homeFor({ ...user, is_staff: false })} replace />
  return children
}
