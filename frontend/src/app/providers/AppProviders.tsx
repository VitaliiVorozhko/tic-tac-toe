import { useEffect, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntApp, ConfigProvider } from 'antd'
import { queryClient, tokenStorage } from '@/shared/api'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  useClearCacheOnLogout()

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider theme={{ token: { colorPrimary: '#5b5bd6', borderRadius: 8 } }}>
        <AntApp>{children}</AntApp>
      </ConfigProvider>
    </QueryClientProvider>
  )
}

/** Drop cached server data on logout, so the next user never sees the previous user's games. */
function useClearCacheOnLogout() {
  useEffect(
    () =>
      tokenStorage.subscribe(() => {
        if (tokenStorage.getAccessToken() === null) queryClient.clear()
      }),
    [],
  )
}
