import { Flex, Statistic, theme } from 'antd'
import { getWinRate } from '../lib/stats'
import type { ProfileStats } from '../model/types'

interface StatsSummaryProps {
  stats: ProfileStats
  showWinRate?: boolean
}

export function StatsSummary({ stats, showWinRate = false }: StatsSummaryProps) {
  const { token } = theme.useToken()

  return (
    <Flex wrap gap="16px 40px">
      <Statistic title="Games" value={stats.gamesPlayed} />
      <Statistic title="Wins" value={stats.wins} styles={{ content: { color: token.colorSuccess } }} />
      <Statistic title="Losses" value={stats.losses} styles={{ content: { color: token.colorError } }} />
      <Statistic title="Draws" value={stats.draws} />
      {showWinRate && <Statistic title="Win rate" value={getWinRate(stats)} suffix="%" />}
    </Flex>
  )
}
