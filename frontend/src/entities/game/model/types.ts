// String unions instead of enums: they match the backend JSON and satisfy erasableSyntaxOnly.

export type PlayerSymbol = 'X' | 'O'
export type GameMode = 'Hotseat' | 'VsBot'
export type BotDifficulty = 'Easy' | 'Medium' | 'Hard'
export type GameStatus = 'InProgress' | 'XWon' | 'OWon' | 'Draw'
export type GameResult = 'Win' | 'Loss' | 'Draw'
/** The side asked for when starting a game; the server resolves 'Random'. */
export type SideChoice = PlayerSymbol | 'Random'

export type Cell = PlayerSymbol | null

export interface Move {
  order: number
  position: number
  symbol: PlayerSymbol
  createdAt: string
}

export interface Game {
  id: string
  mode: GameMode
  /** Set only for 'VsBot' games. */
  botDifficulty: BotDifficulty | null
  /** The user's side; the result is counted for it. X always moves first. */
  ownerSymbol: PlayerSymbol
  board: Cell[]
  currentTurn: PlayerSymbol
  status: GameStatus
  result: GameResult | null
  winningLine: number[] | null
  createdAt: string
  finishedAt: string | null
  moves: Move[]
}

export interface GameHistoryItem {
  id: string
  mode: GameMode
  /** Set only for 'VsBot' games. */
  botDifficulty: BotDifficulty | null
  /** The user's side; the result is counted for it. X always moves first. */
  ownerSymbol: PlayerSymbol
  status: GameStatus
  result: GameResult
  /** The final position, for the thumbnail. */
  board: Cell[]
  winningLine: number[] | null
  movesCount: number
  createdAt: string
  finishedAt: string
}

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
}

/** What the player picks before a game starts. */
export type GameSetup = ({ mode: 'Hotseat' } | { mode: 'VsBot'; difficulty: BotDifficulty }) & { side: SideChoice }

/** History filters; an omitted field means "all". */
export interface HistoryFilters {
  result?: GameResult
  mode?: GameMode
}
