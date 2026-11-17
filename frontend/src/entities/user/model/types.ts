export interface ProfileStats {
  gamesPlayed: number
  wins: number
  losses: number
  draws: number
}

export interface Profile {
  id: string
  username: string
  displayName: string
  createdAt: string
  /** All finished games together. */
  stats: ProfileStats
  /** The same numbers split by game mode. */
  statsByMode: { hotseat: ProfileStats; vsBot: ProfileStats }
}

export interface UpdateProfileData {
  displayName: string
}
