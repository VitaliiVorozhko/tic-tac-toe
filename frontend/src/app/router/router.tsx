import { createBrowserRouter, Navigate, Outlet } from 'react-router'
import { GamePage } from '@/pages/game'
import { GameReplayPage } from '@/pages/game-replay'
import { HistoryPage } from '@/pages/history'
import { LoginPage } from '@/pages/login'
import { NotFoundPage } from '@/pages/not-found'
import { ProfilePage } from '@/pages/profile'
import { RegisterPage } from '@/pages/register'
import { AppLayout } from '@/widgets/app-layout'
import { routes } from '@/shared/config'
import { GuestOnly, RequireAuth } from './guards'

export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      { path: routes.login, element: <LoginPage /> },
      { path: routes.register, element: <RegisterPage /> },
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
          { path: routes.game, element: <GamePage /> },
          { path: `${routes.game}/:gameId`, element: <GamePage /> },
          { path: routes.history, element: <HistoryPage /> },
          { path: `${routes.history}/:gameId`, element: <GameReplayPage /> },
          { path: routes.profile, element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
