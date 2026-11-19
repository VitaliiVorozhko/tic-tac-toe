import type { ReactNode } from 'react'
import { theme } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

export const TAB_BAR_HEIGHT = 64

interface MobileTabBarProps {
  items: { path: string; label: string; icon: ReactNode }[]
  selectedPath?: string
}

/** Bottom navigation for phones, where a top menu would collapse into an overflow button. */
export function MobileTabBar({ items, selectedPath }: MobileTabBarProps) {
  const { t } = useTranslation()
  const { token } = theme.useToken()

  return (
    <nav
      aria-label={t('nav.label')}
      style={{
        position: 'fixed',
        insetInline: 0,
        bottom: 0,
        zIndex: 10,
        display: 'grid',
        gridTemplateColumns: `repeat(${items.length}, 1fr)`,
        // The iPhone home-indicator area is added on top of the bar, not taken out of it:
        // with border-box and a fixed height the padding would squeeze the labels.
        boxSizing: 'border-box',
        height: `calc(${TAB_BAR_HEIGHT}px + env(safe-area-inset-bottom))`,
        paddingBottom: 'env(safe-area-inset-bottom)',
        background: token.colorBgContainer,
        borderTop: `1px solid ${token.colorBorderSecondary}`,
      }}
    >
      {items.map(({ path, label, icon }) => {
        const active = path === selectedPath
        return (
          <Link
            key={path}
            to={path}
            aria-current={active ? 'page' : undefined}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              fontSize: 12,
              lineHeight: '16px',
              fontWeight: active ? 700 : 600,
              color: active ? token.colorPrimary : token.colorTextSecondary,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 56,
                height: 30,
                fontSize: 20,
                borderRadius: 15,
                background: active ? token.colorPrimaryBg : 'transparent',
              }}
            >
              {icon}
            </span>
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
