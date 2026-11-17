import { Tag } from 'antd'
import type { GameResult } from '../model/types'

const resultView: Record<GameResult, { color: string; label: string }> = {
  Win: { color: 'success', label: 'Win' },
  Loss: { color: 'error', label: 'Loss' },
  Draw: { color: 'default', label: 'Draw' },
}

export function GameResultTag({ result }: { result: GameResult }) {
  const { color, label } = resultView[result]
  return <Tag color={color}>{label}</Tag>
}
