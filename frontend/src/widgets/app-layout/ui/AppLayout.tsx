import type { ReactNode } from 'react'
import { HistoryOutlined, PlayCircleOutlined, UserOutlined } from '@ant-design/icons'
import { Grid, Layout, Menu, Space, Typography, theme } from 'antd'
import type { MenuProps } from 'antd'
import { Link, useLocation } from 'react-router'
import { useCurrentUser } from '@/entities/session'
import { LogoutButton } from '@/features/logout'
import { ThemeSwitcher } from '@/features/switch-theme'
import { SoundToggle } from '@/features/toggle-sound'
import { routes } from '@/shared/config'
import { Brand } from '@/shared/ui'
import styles from './AppLayout.module.css'
import { MobileTabBar, TAB_BAR_HEIGHT } from './MobileTabBar'

const navItems = [
  { path: routes.game, label: 'Play', icon: <PlayCircleOutlined /> },
  { path: routes.history, label: 'History', icon: <HistoryOutlined /> },
  { path: routes.profile, label: 'Profile', icon: <UserOutlined /> },
]

const menuItems: MenuProps['items'] = navItems.map(({ path, label, icon }) => ({
  key: path,
  icon,
  label: <Link to={path}>{label}</Link>,
}))

export function AppLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { data: user } = useCurrentUser()
  const { token } = theme.useToken()
  const isMobile = Grid.useBreakpoint().md === false

  // "/game/123" highlights "Play", "/history/123" highlights "History".
  const selectedPath = navItems.find((item) => pathname.startsWith(item.path))?.path

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? 8 : 32,
          paddingInline: isMobile ? 16 : 24,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <Link to={routes.game} aria-label="Tic Tac Toe home">
          <Brand size={isMobile ? 20 : 22} />
        </Link>
        {isMobile ? (
          <div style={{ flex: 1 }} />
        ) : (
          <Menu
            mode="horizontal"
            items={menuItems}
            selectedKeys={selectedPath ? [selectedPath] : []}
            style={{ flex: 1, minWidth: 0, borderBottom: 'none' }}
          />
        )}
        <Space size={isMobile ? 4 : 12}>
          {user && !isMobile && (
            <Link to={routes.profile}>
              <Typography.Text>{user.displayName}</Typography.Text>
            </Link>
          )}
          <SoundToggle />
          <ThemeSwitcher />
          <LogoutButton compact={isMobile} />
        </Space>
      </Layout.Header>

      <Layout.Content
        style={{
          width: '100%',
          maxWidth: 1080,
          margin: '0 auto',
          boxSizing: 'border-box',
          padding: isMobile ? `16px 16px calc(${TAB_BAR_HEIGHT + 24}px + env(safe-area-inset-bottom))` : '32px 24px',
        }}
      >
        {/* A new key on every route remounts the wrapper, which replays its CSS enter animation. */}
        <div key={pathname} className={styles.page}>
          {children}
        </div>
      </Layout.Content>

      {isMobile && <MobileTabBar items={navItems} selectedPath={selectedPath} />}
    </Layout>
  )
}
