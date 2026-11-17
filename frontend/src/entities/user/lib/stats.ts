import type { ProfileStats } from '../model/types'

export function getWinRate(stats: ProfileStats): number {
  return stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0
}
