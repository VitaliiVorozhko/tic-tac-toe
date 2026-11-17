import { useQuery } from '@tanstack/react-query'
import { tokenStorage, useAccessToken } from '@/shared/api'
import { sessionQueries } from '../api/session-api'
import type { AuthResponse } from './types'

export function startSession(response: AuthResponse) {
  tokenStorage.set(response.accessToken, response.expiresAt)
}

export function endSession() {
  tokenStorage.clear()
}

export function useIsAuthenticated(): boolean {
  return useAccessToken() !== null
}

export function useCurrentUser() {
  const isAuthenticated = useIsAuthenticated()
  return useQuery({ ...sessionQueries.me(), enabled: isAuthenticated })
}
