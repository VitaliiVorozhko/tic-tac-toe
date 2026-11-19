import { RobotOutlined, TeamOutlined } from '@ant-design/icons'
import { Flex, Segmented, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { BOT_DIFFICULTIES, type BotDifficulty, type GameMode } from '@/entities/game'
import type { SetupChoice } from '../model/setup-choice'
import { SidePicker } from './SidePicker'

interface GameSetupPickerProps {
  value: SetupChoice
  onChange: (value: SetupChoice) => void
  block?: boolean
}

/** In the order the choices depend on each other: mode, then side, then (for the bot only) difficulty. */
export function GameSetupPicker({ value, onChange, block = false }: GameSetupPickerProps) {
  const { t } = useTranslation()
  const alignStart = block ? undefined : ({ alignSelf: 'flex-start' } as const)

  return (
    <Flex vertical gap={20}>
      <Segmented<GameMode>
        block={block}
        size="large"
        aria-label={t('game.start.modeLabel')}
        value={value.mode}
        onChange={(mode) => onChange({ ...value, mode })}
        options={[
          { value: 'Hotseat', label: t('game.modes.Hotseat'), icon: <TeamOutlined /> },
          { value: 'VsBot', label: t('game.modes.VsBot'), icon: <RobotOutlined /> },
        ]}
        style={alignStart}
      />

      <SidePicker value={value.side} onChange={(side) => onChange({ ...value, side })} />

      {value.mode === 'VsBot' && (
        <Flex vertical gap={6}>
          <Segmented<BotDifficulty>
            block={block}
            aria-label={t('game.start.difficultyLabel')}
            value={value.difficulty}
            onChange={(difficulty) => onChange({ ...value, difficulty })}
            options={BOT_DIFFICULTIES.map((difficulty) => ({
              value: difficulty,
              label: t(`game.difficultyOptions.${difficulty}`),
            }))}
            style={alignStart}
          />
          <Typography.Text type="secondary">{t(`game.difficultyHints.${value.difficulty}`)}</Typography.Text>
        </Flex>
      )}
    </Flex>
  )
}
