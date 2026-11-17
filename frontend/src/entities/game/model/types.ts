// String unions instead of enums: they match the backend JSON and satisfy erasableSyntaxOnly.

export type PlayerSymbol = 'X' | 'O'
export type GameMode = 'Hotseat' | 'VsBot'
export type GameStatus = 'InProgress' | 'XWon' | 'OWon' | 'Draw'
export type GameResult = 'Win' | 'Loss' | 'Draw'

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
  status: GameStatus
  result: GameResult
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
