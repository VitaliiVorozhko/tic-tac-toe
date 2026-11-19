import type { ReactNode } from 'react'
import { HistoryOutlined, PlayCircleOutlined, UserOutlined } from '@ant-design/icons'
import { Grid, Layout, Menu, Space, theme } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { LogoutButton } from '@/features/logout'
import { LanguageSwitcher } from '@/features/switch-language'
import { ThemeSwitcher } from '@/features/switch-theme'
import { SoundToggle } from '@/features/toggle-sound'
import { routes } from '@/shared/config'
import { Brand } from '@/shared/ui'
import styles from './AppLayout.module.css'
import { MobileTabBar, TAB_BAR_HEIGHT } from './MobileTabBar'

const NAV = [
  { path: routes.game, labelKey: 'nav.play', icon: <PlayCircleOutlined /> },
  { path: routes.history, labelKey: 'nav.history', icon: <HistoryOutlined /> },
  { path: routes.profile, labelKey: 'nav.profile', icon: <UserOutlined /> },
] as const

export function AppLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isMobile = screens.md === false
  // Below 992px the top menu does not fit next to the controls (measured with the Ukrainian texts, where the brand
  // and labels are longer than in English): phones and tablets get the bottom tab bar, and the header buttons
  // show icons only.
  const showTabBar = screens.lg === false

  const navItems = NAV.map(({ path, labelKey, icon }) => ({ path, label: t(labelKey), icon }))
  // "/game/123" highlights "Play", "/history/123" highlights "History".
  const selectedPath = navItems.find((item) => pathname.startsWith(item.path))?.path

  return (
    <Layout className={styles.layout}>
      <Layout.Header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? 8 : 32,
          paddingInline: isMobile ? 16 : 24,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <Link to={routes.game} aria-label={t('brand.homeLink')}>
          <Brand size={isMobile ? 20 : 22} />
        </Link>
        {showTabBar ? (
          <div style={{ flex: 1 }} />
        ) : (
          <Menu
            mode="horizontal"
            items={navItems.map(({ path, label, icon }) => ({
              key: path,
              icon,
              label: <Link to={path}>{label}</Link>,
            }))}
            selectedKeys={selectedPath ? [selectedPath] : []}
            // Three items must always be visible: hiding "Profile" behind "…" saves little and hides a page.
            disabledOverflow
            style={{ flex: 1, minWidth: 0, borderBottom: 'none' }}
          />
        )}
        {/* No name link here: the "Profile" tab already leads to the profile. */}
        <Space size={isMobile ? 4 : 12}>
          <SoundToggle />
          <LanguageSwitcher compact={showTabBar} />
          <ThemeSwitcher />
          <LogoutButton compact={showTabBar} />
        </Space>
      </Layout.Header>

      <Layout.Content
        style={{
          width: '100%',
          maxWidth: 1080,
          margin: '0 auto',
          boxSizing: 'border-box',
          // Room at the bottom for the tab bar, so it never covers the end of the page.
          padding: showTabBar
            ? `${isMobile ? 16 : 24}px ${isMobile ? 16 : 24}px calc(${TAB_BAR_HEIGHT + 24}px + env(safe-area-inset-bottom))`
            : '32px 24px',
        }}
      >
        {/* A new key on every route remounts the wrapper, which replays its CSS enter animation. */}
        <div key={pathname} className={styles.page}>
          {children}
        </div>
      </Layout.Content>

      {showTabBar && <MobileTabBar items={navItems} selectedPath={selectedPath} />}
    </Layout>
  )
}
