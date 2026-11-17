export const routes = {
  login: '/login',
  register: '/register',
  game: '/game',
  gameById: (gameId: string) => `/game/${gameId}`,
  history: '/history',
  historyGame: (gameId: string) => `/history/${gameId}`,
  profile: '/profile',
} as const
