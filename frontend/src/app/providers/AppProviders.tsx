import { useEffect, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntApp, ConfigProvider } from 'antd'
import { queryClient, tokenStorage } from '@/shared/api'
import { useButtonClickSound } from '@/shared/sound'
import { AppThemeContext, appThemes, useResolvedThemeId, type AppTheme } from '@/shared/theme'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  useClearCacheOnLogout()
  useButtonClickSound()
  const theme = appThemes[useResolvedThemeId()]
  usePageBackground(theme)

  return (
    <QueryClientProvider client={queryClient}>
      <AppThemeContext.Provider value={theme}>
        <ConfigProvider theme={theme.antd}>
          <AntApp>{children}</AntApp>
        </ConfigProvider>
      </AppThemeContext.Provider>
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

/** The page background and native controls live outside Ant Design components. */
function usePageBackground(theme: AppTheme) {
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme.id
    root.style.colorScheme = theme.isDark ? 'dark' : 'light'
    document.body.style.background = theme.pageBackground
    document.body.style.backgroundAttachment = 'fixed'
  }, [theme])
}
