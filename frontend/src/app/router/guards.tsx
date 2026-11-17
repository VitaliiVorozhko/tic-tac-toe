import { Navigate, Outlet, useLocation } from 'react-router'
import { useCurrentUser, useIsAuthenticated } from '@/entities/session'
import { routes } from '@/shared/config'
import { FullPageSpinner } from '@/shared/ui'

export interface RedirectState {
  from?: string
}

export function RequireAuth() {
  const isAuthenticated = useIsAuthenticated()
  // Runs only with a token (the query is disabled otherwise). Hooks must be called before any early return.
  const currentUser = useCurrentUser()
  const location = useLocation()

  if (!isAuthenticated) {
    const state: RedirectState = { from: location.pathname + location.search }
    return <Navigate to={routes.login} replace state={state} />
  }

  // A saved token may be stale (revoked, user deleted, database recreated). Check it with one /auth/me
  // before rendering pages: otherwise every page query hits 401 in parallel and the app flashes before
  // the redirect to login. A 401 clears the token in the API client, so isAuthenticated turns false above.
  // After login or registration the user is already in the cache, so there is no spinner then.
  if (currentUser.isPending) {
    return <FullPageSpinner />
  }

  // Any other error (server down, 5xx) is not a reason to log out: pages show their own error states.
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
