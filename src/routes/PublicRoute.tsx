import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuthStore } from '../store/auth'
import { useShallow } from 'zustand/shallow'
import { getFirstRoute } from '../constants/siteLinks'
import { ROUTES } from '../constants/routes'

interface PublicRouteProps {
  children: ReactNode
}

export const PublicRoute = ({ children }: PublicRouteProps) => {
  const [logged, user] = useAuthStore(useShallow((state) => [state.logged, state.user]))

  /* A role with no allowed route must not fall back to LOGIN: PublicRoute is
     mounted on that path, so it would redirect to itself forever. There is
     nothing this user may open, which is exactly what /403 says. */
  return !logged ? children : <Navigate to={getFirstRoute(user.role) ?? ROUTES.FORBIDDEN} replace />
}
