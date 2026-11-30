import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuthStore } from '../store/auth'
import { useShallow } from 'zustand/shallow'
import type { User } from '../models/user'
import { ROUTES } from '../constants/routes'

interface PrivateRouteProps {
  children: ReactNode
  allowedRoles?: string[]
  extraGuard?: (user: User) => boolean
}

function PrivateRoute({ children, allowedRoles, extraGuard }: PrivateRouteProps) {
  const [logged, user] = useAuthStore(useShallow((state) => [state.logged, state.user]))
  /* The router's location, not window.location: the latter is not reactive, so
     a client-side navigation would leave this guard reading a stale path. */
  const { pathname } = useLocation()

  if (!logged) return <Navigate to={ROUTES.LOGIN} replace />

  if (user.mustChangePassword && pathname !== ROUTES.CHANGE_PASSWORD) {
    return <Navigate to={ROUTES.CHANGE_PASSWORD} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />
  }

  if (extraGuard && !extraGuard(user)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />
  }

  return children
}

export default PrivateRoute
