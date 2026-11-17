import type { ReactNode } from 'react'
import { HistoryOutlined, PlayCircleOutlined, UserOutlined } from '@ant-design/icons'
import { Layout, Menu, Space, Typography, theme } from 'antd'
import type { MenuProps } from 'antd'
import { Link, useLocation } from 'react-router'
import { useCurrentUser } from '@/entities/session'
import { routes } from '@/shared/config'

const menuItems: MenuProps['items'] = [
  { key: routes.game, icon: <PlayCircleOutlined />, label: <Link to={routes.game}>Play</Link> },
  { key: routes.history, icon: <HistoryOutlined />, label: <Link to={routes.history}>History</Link> },
  { key: routes.profile, icon: <UserOutlined />, label: <Link to={routes.profile}>Profile</Link> },
]

interface AppLayoutProps {
  children: ReactNode
  headerActions?: ReactNode
}

export function AppLayout({ children, headerActions }: AppLayoutProps) {
  const { pathname } = useLocation()
  const { data: user } = useCurrentUser()
  const { token } = theme.useToken()

  // "/game/123" highlights "Play", "/history/123" highlights "History".
  const selectedKey = [routes.game, routes.history, routes.profile].find((key) => pathname.startsWith(key))

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header style={{ display: 'flex', alignItems: 'center', gap: 24, background: token.colorBgContainer }}>
        <Link to={routes.game}>
          <Typography.Text strong style={{ fontSize: 18, whiteSpace: 'nowrap' }}>
            Tic Tac Toe
          </Typography.Text>
        </Link>
        <Menu
          mode="horizontal"
          items={menuItems}
          selectedKeys={selectedKey ? [selectedKey] : []}
          style={{ flex: 1, minWidth: 0, borderBottom: 'none' }}
        />
        <Space>
          {user && <Typography.Text>{user.displayName}</Typography.Text>}
          {headerActions}
        </Space>
      </Layout.Header>
      <Layout.Content style={{ padding: 24, maxWidth: 960, width: '100%', margin: '0 auto' }}>{children}</Layout.Content>
    </Layout>
  )
}
