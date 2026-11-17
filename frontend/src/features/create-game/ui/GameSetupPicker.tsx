import { RobotOutlined, TeamOutlined } from '@ant-design/icons'
import { Flex, Segmented, Typography } from 'antd'
import { BOT_DIFFICULTIES, type BotDifficulty, type GameMode } from '@/entities/game'
import type { SetupChoice } from '../model/setup-choice'

const DIFFICULTY_HINTS: Record<BotDifficulty, string> = {
  Easy: 'Moves at random. Good for a warm-up.',
  Medium: 'Takes a win when it sees one and blocks your lines.',
  Hard: 'Plays perfectly. A draw is the best you can get.',
}

interface GameSetupPickerProps {
  value: SetupChoice
  onChange: (value: SetupChoice) => void
  block?: boolean
}

export function GameSetupPicker({ value, onChange, block = false }: GameSetupPickerProps) {
  return (
    <Flex vertical gap={12}>
      <Segmented<GameMode>
        block={block}
        size="large"
        aria-label="Game mode"
        value={value.mode}
        onChange={(mode) => onChange({ ...value, mode })}
        options={[
          { value: 'Hotseat', label: 'Two players', icon: <TeamOutlined /> },
          { value: 'VsBot', label: 'Vs bot', icon: <RobotOutlined /> },
        ]}
        style={block ? undefined : { alignSelf: 'flex-start' }}
      />

      {value.mode === 'VsBot' && (
        <Flex vertical gap={6}>
          <Segmented<BotDifficulty>
            block={block}
            aria-label="Bot difficulty"
            value={value.difficulty}
            onChange={(difficulty) => onChange({ ...value, difficulty })}
            options={BOT_DIFFICULTIES}
            style={block ? undefined : { alignSelf: 'flex-start' }}
          />
          <Typography.Text type="secondary">{DIFFICULTY_HINTS[value.difficulty]}</Typography.Text>
        </Flex>
      )}
    </Flex>
  )
}
