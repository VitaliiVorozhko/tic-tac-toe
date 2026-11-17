import { Flex, Statistic, theme } from 'antd'
import { getWinRate } from '../lib/stats'
import type { ProfileStats } from '../model/types'

interface StatsSummaryProps {
  stats: ProfileStats
  showWinRate?: boolean
  /** Smaller numbers, for a breakdown next to the main statistics. */
  size?: 'default' | 'small'
}

export function StatsSummary({ stats, showWinRate = false, size = 'default' }: StatsSummaryProps) {
  const { token } = theme.useToken()
  const fontSize = size === 'small' ? token.fontSizeHeading4 : undefined
  const gap = size === 'small' ? '8px 24px' : '16px 40px'

  return (
    <Flex wrap gap={gap}>
      <Statistic title="Games" value={stats.gamesPlayed} styles={{ content: { fontSize } }} />
      <Statistic title="Wins" value={stats.wins} styles={{ content: { fontSize, color: token.colorSuccess } }} />
      <Statistic title="Losses" value={stats.losses} styles={{ content: { fontSize, color: token.colorError } }} />
      <Statistic title="Draws" value={stats.draws} styles={{ content: { fontSize } }} />
      {showWinRate && (
        <Statistic title="Win rate" value={getWinRate(stats)} suffix="%" styles={{ content: { fontSize } }} />
      )}
    </Flex>
  )
}
