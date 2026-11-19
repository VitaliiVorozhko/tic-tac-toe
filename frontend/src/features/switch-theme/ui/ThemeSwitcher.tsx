import type { ReactNode } from 'react'
import { DesktopOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons'
import { Button, Dropdown } from 'antd'
import { useTranslation } from 'react-i18next'
import { setThemePreference, useResolvedThemeId, useThemePreference, type ThemePreference } from '@/shared/theme'

const OPTIONS: { key: ThemePreference; icon: ReactNode }[] = [
  { key: 'system', icon: <DesktopOutlined /> },
  { key: 'notebook', icon: <SunOutlined /> },
  { key: 'evening', icon: <MoonOutlined /> },
]

export function ThemeSwitcher() {
  const { t } = useTranslation()
  const preference = useThemePreference()
  const resolved = useResolvedThemeId()
  const name = t(`header.themeNames.${resolved}`)
  const label = preference === 'system' ? t('header.themeSystem', { name }) : t('header.theme', { name })

  return (
    <Dropdown
      trigger={['click']}
      menu={{
        items: OPTIONS.map(({ key, icon }) => ({ key, icon, label: t(`header.themeOptions.${key}`) })),
        selectable: true,
        selectedKeys: [preference],
        onClick: ({ key }) => setThemePreference(key as ThemePreference),
      }}
    >
      <Button
        type="text"
        shape="circle"
        icon={resolved === 'evening' ? <MoonOutlined /> : <SunOutlined />}
        aria-label={label}
        title={label}
      />
    </Dropdown>
  )
}
