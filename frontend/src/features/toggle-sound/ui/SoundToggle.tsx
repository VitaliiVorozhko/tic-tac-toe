import { MutedOutlined, SoundOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { setSoundEnabled, useSoundEnabled } from '@/shared/sound'

export function SoundToggle() {
  const enabled = useSoundEnabled()
  const label = enabled ? 'Sound on' : 'Sound off'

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
