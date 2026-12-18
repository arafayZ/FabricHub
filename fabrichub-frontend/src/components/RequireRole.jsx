import { Navigate, useLocation } from 'react-router-dom'
import { useAuth, HOME } from '../context/AuthContext.jsx'

export default function RequireRole({ roles, children }) {
  const { user } = useAuth()
  const loc = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  if (!roles.includes(user.role)) return <Navigate to={HOME[user.role]} replace />
  return children
}
