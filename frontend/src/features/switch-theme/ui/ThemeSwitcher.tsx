import { DesktopOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons'
import { Button, Dropdown, type MenuProps } from 'antd'
import {
  appThemes,
  setThemePreference,
  useResolvedThemeId,
  useThemePreference,
  type ThemePreference,
} from '@/shared/theme'

const items: MenuProps['items'] = [
  { key: 'system', icon: <DesktopOutlined />, label: 'Match system' },
  { key: 'notebook', icon: <SunOutlined />, label: 'Notebook (light)' },
  { key: 'evening', icon: <MoonOutlined />, label: 'Evening (dark)' },
]

export function ThemeSwitcher() {
  const preference = useThemePreference()
  const resolved = useResolvedThemeId()
  const current = appThemes[resolved].label + (preference === 'system' ? ', matching system' : '')

  return (
    <Dropdown
      trigger={['click']}
      menu={{
        items,
        selectable: true,
        selectedKeys: [preference],
        onClick: ({ key }) => setThemePreference(key as ThemePreference),
      }}
    >
      <Button
        type="text"
        shape="circle"
        icon={resolved === 'evening' ? <MoonOutlined /> : <SunOutlined />}
        aria-label={`Theme: ${current}`}
        title={`Theme: ${current}`}
      />
    </Dropdown>
  )
}
