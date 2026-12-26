import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Unauthorized from '../pages/Unauthorized'
import useAuthStore from '../store/authStore'

function ProtectedRoute({ roles }) {
  const { user, isAuthenticated, isLoading } = useAuthStore()
  const location = useLocation()

  if (isLoading) {
    return <p className="p-10 text-center" role="status">Loading...</p>
  }

  if (!isAuthenticated) {
    // Remember where the user was going so login can send them back.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(user.role)) {
    return <Unauthorized />
  }

  return <Outlet />
}

export default ProtectedRoute
