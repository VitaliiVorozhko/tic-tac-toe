import { QueryClient } from '@tanstack/react-query'
import { isApiError } from './api-error'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 4xx errors will not fix themselves: retry only network and 5xx errors.
      retry: (failureCount, error) => {
        if (isApiError(error) && error.status < 500) return false
        return failureCount < 2
      },
      refetchOnWindowFocus: false,
    },
  },
})
