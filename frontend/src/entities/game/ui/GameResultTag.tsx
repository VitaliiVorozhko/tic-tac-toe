import { Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import type { GameResult } from '../model/types'

const resultColor: Record<GameResult, string> = { Win: 'success', Loss: 'error', Draw: 'default' }

export function GameResultTag({ result }: { result: GameResult }) {
  const { t } = useTranslation()
  return <Tag color={resultColor[result]}>{t(`game.results.${result}`)}</Tag>
}
