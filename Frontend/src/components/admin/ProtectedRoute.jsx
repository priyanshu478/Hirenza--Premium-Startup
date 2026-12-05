import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

export default function ProtectedRoute({ recruiterOnly = false, studentOnly = false, children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (recruiterOnly && user.role !== 'recruiter') return <Navigate to="/" replace />
  if (studentOnly && user.role !== 'student') return <Navigate to="/" replace />
  return children || <Outlet />
}
