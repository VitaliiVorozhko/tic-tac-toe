import { RobotOutlined, TeamOutlined } from '@ant-design/icons'
import { Flex, Segmented, Typography } from 'antd'
import { BOT_DIFFICULTIES, type BotDifficulty, type GameMode, type SideChoice } from '@/entities/game'
import { useAppTheme } from '@/shared/theme'
import { SIDE_CHOICES, type SetupChoice } from '../model/setup-choice'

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
  const { board } = useAppTheme()
  const alignStart = block ? undefined : ({ alignSelf: 'flex-start' } as const)

  const sideLabel = (side: SideChoice) =>
    side === 'Random' ? (
      'Random'
    ) : (
      <span style={{ fontFamily: board.symbolFont, fontWeight: 700, color: side === 'X' ? board.x : board.o }}>
        {side}
      </span>
    )

  return (
    <Flex vertical gap={12}>
      {/* Mode and side side by side on wide screens, one under the other on phones. */}
      <Flex wrap gap={12} vertical={block}>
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
        />
        <Segmented<SideChoice>
          block={block}
          size="large"
          aria-label="Your side"
          value={value.side}
          onChange={(side) => onChange({ ...value, side })}
          options={SIDE_CHOICES.map((side) => ({
            value: side,
            label: sideLabel(side),
            title: side === 'Random' ? 'A random side' : `Play ${side}`,
          }))}
        />
      </Flex>

      {value.mode === 'VsBot' && (
        <Flex vertical gap={6}>
          <Segmented<BotDifficulty>
            block={block}
            aria-label="Bot difficulty"
            value={value.difficulty}
            onChange={(difficulty) => onChange({ ...value, difficulty })}
            options={BOT_DIFFICULTIES}
            style={alignStart}
          />
          <Typography.Text type="secondary">{DIFFICULTY_HINTS[value.difficulty]}</Typography.Text>
        </Flex>
      )}
    </Flex>
  )
}
