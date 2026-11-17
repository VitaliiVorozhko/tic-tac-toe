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
  stats: ProfileStats
}

export interface UpdateProfileData {
  displayName: string
}
