import { TranslationOutlined } from '@ant-design/icons'
import { Button, Dropdown, type MenuProps } from 'antd'
import { useTranslation } from 'react-i18next'
import {
  LANGUAGES,
  LANGUAGE_NAMES,
  LANGUAGE_SHORT_NAMES,
  setLanguage,
  useLanguage,
  type Language,
} from '@/shared/i18n'

// Each language is listed in itself, so it can be found whatever language the screen is in now.
const items: MenuProps['items'] = LANGUAGES.map((language) => ({
  key: language,
  label: <span lang={language}>{LANGUAGE_NAMES[language]}</span>,
}))

/** compact: icon only, for narrow headers; otherwise the icon and a short code ("EN", "УК"). */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation()
  const language = useLanguage()
  const label = t('header.language', { name: LANGUAGE_NAMES[language] })

  return (
    <Dropdown
      trigger={['click']}
      menu={{
        items,
        selectable: true,
        selectedKeys: [language],
        onClick: ({ key }) => setLanguage(key as Language),
      }}
    >
      <Button
        type="text"
        shape={compact ? 'circle' : 'default'}
        icon={<TranslationOutlined />}
        aria-label={label}
        title={label}
      >
        {compact ? null : LANGUAGE_SHORT_NAMES[language]}
      </Button>
    </Dropdown>
  )
}
