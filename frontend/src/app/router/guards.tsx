import { Navigate, Outlet, useLocation } from 'react-router'
import { useIsAuthenticated } from '@/entities/session'
import { routes } from '@/shared/config'

export interface RedirectState {
  from?: string
}

export function RequireAuth() {
  const isAuthenticated = useIsAuthenticated()
  const location = useLocation()

  if (!isAuthenticated) {
    const state: RedirectState = { from: location.pathname + location.search }
    return <Navigate to={routes.login} replace state={state} />
  }

  return <Outlet />
}

export function GuestOnly() {
  const isAuthenticated = useIsAuthenticated()
  const location = useLocation()

  if (isAuthenticated) {
    const from = (location.state as RedirectState | null)?.from
    return <Navigate to={from ?? routes.game} replace />
  }

  return <Outlet />
}
