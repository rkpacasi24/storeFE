import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuthStore } from '../store/auth'
import { getFirstRoute } from '../constants/siteLinks'
import { ROUTES } from '../constants/routes'

interface PublicRouteProps {
  children: ReactNode
}

export const PublicRoute = ({ children }: PublicRouteProps) => {
  const logged = useAuthStore((state) => state.logged)

  /* With no route in the menu it must not fall back to LOGIN: PublicRoute is
     mounted on that path, so it would redirect to itself forever. */
  return !logged ? children : <Navigate to={getFirstRoute() ?? ROUTES.FORBIDDEN} replace />
}
