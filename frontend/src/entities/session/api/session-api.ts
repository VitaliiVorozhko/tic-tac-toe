import { queryOptions } from '@tanstack/react-query'
import { apiRequest, isApiError, tokenStorage } from '@/shared/api'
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
  /**
   * Who the saved token belongs to. Also the startup check of that token (see RequireAuth):
   * any 4xx means the token is no good here (revoked, expired, its user deleted), so it is dropped
   * and the guard sends the user to the login page. The API client already does this for 401;
   * this covers any other 4xx as well, e.g. from an older backend.
   * 5xx and network errors keep the token: the server being down is not a reason to log out.
   */
  me: () =>
    queryOptions({
      queryKey: [...sessionQueries.all(), 'me'],
      queryFn: async ({ signal }) => {
        try {
          return await sessionApi.getMe(signal)
        } catch (error) {
          if (isApiError(error) && error.status >= 400 && error.status < 500) tokenStorage.clear()
          throw error
        }
      },
      staleTime: 5 * 60 * 1000,
      // Exactly one request: a rejected token will not become valid on a second try,
      // and a retry would keep the user on a spinner for nothing.
      retry: false,
    }),
}
