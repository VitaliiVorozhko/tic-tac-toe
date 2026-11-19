import { MutedOutlined, SoundOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { setSoundEnabled, useSoundEnabled } from '@/shared/sound'

export function SoundToggle() {
  const { t } = useTranslation()
  const enabled = useSoundEnabled()
  const label = enabled ? t('header.soundOn') : t('header.soundOff')

  return (
    <Button
      type="text"
      shape="circle"
      icon={enabled ? <SoundOutlined /> : <MutedOutlined />}
      aria-label={label}
      aria-pressed={enabled}
      title={label}
      onClick={() => setSoundEnabled(!enabled)}
    />
  )
}
