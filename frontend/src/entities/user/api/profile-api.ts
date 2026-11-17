import { queryOptions } from '@tanstack/react-query'
import { apiRequest } from '@/shared/api'
import type { Profile, UpdateProfileData } from '../model/types'

export const profileApi = {
  getProfile: (signal?: AbortSignal) => apiRequest<Profile>('/profile', { signal }),

  updateProfile: (data: UpdateProfileData) =>
    apiRequest<Profile>('/profile', { method: 'PUT', body: data }),
}

export const profileQueries = {
  all: () => ['profile'] as const,
  detail: () =>
    queryOptions({
      queryKey: [...profileQueries.all(), 'detail'],
      queryFn: ({ signal }) => profileApi.getProfile(signal),
    }),
}
