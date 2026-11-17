import { queryOptions } from '@tanstack/react-query'
import { apiRequest } from '@/shared/api'
import type { AuthResponse, LoginCredentials, RegisterData, SessionUser } from '../model/types'

export const sessionApi = {
  login: (credentials: LoginCredentials) =>
    apiRequest<AuthResponse>('/auth/login', { method: 'POST', body: credentials }),

  register: (data: RegisterData) =>
    apiRequest<AuthResponse>('/auth/register', { method: 'POST', body: data }),

  logout: () => apiRequest<void>('/auth/logout', { method: 'POST' }),

  getMe: (signal?: AbortSignal) => apiRequest<SessionUser>('/auth/me', { signal }),
}

export const sessionQueries = {
  all: () => ['session'] as const,
  me: () =>
    queryOptions({
      queryKey: [...sessionQueries.all(), 'me'],
      queryFn: ({ signal }) => sessionApi.getMe(signal),
      staleTime: 5 * 60 * 1000,
    }),
}
