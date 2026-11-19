import { RobotOutlined, TeamOutlined } from '@ant-design/icons'
import { Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { getGameModeLabel } from '../lib/game-view'
import type { BotDifficulty, GameMode } from '../model/types'

const difficultyColor: Record<BotDifficulty, string> = { Easy: 'green', Medium: 'gold', Hard: 'volcano' }

export function GameModeTag({ mode, difficulty }: { mode: GameMode; difficulty: BotDifficulty | null }) {
  const { t } = useTranslation()
  const isBot = mode === 'VsBot'
  return (
    <Tag
      icon={isBot ? <RobotOutlined /> : <TeamOutlined />}
      color={isBot && difficulty ? difficultyColor[difficulty] : 'default'}
      style={{ marginInlineEnd: 0 }}
    >
      {getGameModeLabel(mode, difficulty, t)}
    </Tag>
  )
}
