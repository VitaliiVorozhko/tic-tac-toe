import { useEffect, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntApp, ConfigProvider } from 'antd'
import enUS from 'antd/locale/en_US'
import ukUA from 'antd/locale/uk_UA'
import { queryClient, tokenStorage } from '@/shared/api'
import { useLanguage, type Language } from '@/shared/i18n'
import { useButtonClickSound } from '@/shared/sound'
import { AppThemeContext, appThemes, useResolvedThemeId, type AppTheme } from '@/shared/theme'

interface AppProvidersProps {
  children: ReactNode
}

/** Texts inside Ant Design itself: pagination, empty tables, "Cancel" in popups and so on. */
const ANTD_LOCALES = { en: enUS, uk: ukUA } satisfies Record<Language, unknown>

export function AppProviders({ children }: AppProvidersProps) {
  useClearCacheOnLogout()
  useButtonClickSound()
  const theme = appThemes[useResolvedThemeId()]
  usePageBackground(theme)
  const language = useLanguage()

  return (
    <QueryClientProvider client={queryClient}>
      <AppThemeContext.Provider value={theme}>
        <ConfigProvider theme={theme.antd} locale={ANTD_LOCALES[language]}>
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
