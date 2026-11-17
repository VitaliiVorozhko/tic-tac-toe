import { Flex, Spin } from 'antd'
import { createBrowserRouter, Navigate, Outlet } from 'react-router'
import { AppLayout } from '@/widgets/app-layout'
import { routes } from '@/shared/config'
import { GuestOnly, RequireAuth } from './guards'

// Lazy pages: each page chunk carries only the Ant Design components it uses.
export const router = createBrowserRouter([
  {
    hydrateFallbackElement: (
      <Flex justify="center" align="center" style={{ minHeight: '100vh' }}>
        <Spin size="large" />
      </Flex>
    ),
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: routes.login, lazy: async () => ({ Component: (await import('@/pages/login')).LoginPage }) },
          {
            path: routes.register,
            lazy: async () => ({ Component: (await import('@/pages/register')).RegisterPage }),
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: (
              <AppLayout>
                <Outlet />
              </AppLayout>
            ),
            children: [
              { index: true, element: <Navigate to={routes.game} replace /> },
              { path: routes.game, lazy: async () => ({ Component: (await import('@/pages/game')).GamePage }) },
              {
                path: `${routes.game}/:gameId`,
                lazy: async () => ({ Component: (await import('@/pages/game')).GamePage }),
              },
              {
                path: routes.history,
                lazy: async () => ({ Component: (await import('@/pages/history')).HistoryPage }),
              },
              {
                path: `${routes.history}/:gameId`,
                lazy: async () => ({ Component: (await import('@/pages/game-replay')).GameReplayPage }),
              },
              {
                path: routes.profile,
                lazy: async () => ({ Component: (await import('@/pages/profile')).ProfilePage }),
              },
            ],
          },
        ],
      },
      { path: '*', lazy: async () => ({ Component: (await import('@/pages/not-found')).NotFoundPage }) },
    ],
  },
])
