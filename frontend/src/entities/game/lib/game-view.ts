import type { Cell, Game, Move } from '../model/types'

export function getGameStatusText(game: Pick<Game, 'status' | 'currentTurn'>): string {
  switch (game.status) {
    case 'InProgress':
      return game.currentTurn === 'X' ? "X's turn (you)" : "O's turn (guest)"
    case 'XWon':
      return 'X wins. You won!'
    case 'OWon':
      return 'O wins. You lost.'
    case 'Draw':
      return "It's a draw."
  }
}

const CELL_NAMES = [
  'top left',
  'top middle',
  'top right',
  'middle left',
  'centre',
  'middle right',
  'bottom left',
  'bottom middle',
  'bottom right',
] as const

/** A short, human name of a cell (0–8, row by row): "top left", "centre"… */
function getCellName(position: number): string {
  return CELL_NAMES[position] ?? `cell ${position + 1}`
}

/** "X · top left": one move in a compact form for headings and move lists. */
export function describeMove(move: Pick<Move, 'symbol' | 'position'>): string {
  return `${move.symbol} · ${getCellName(move.position)}`
}

/** Replays moves the server already accepted; no rule checks here. */
export function getBoardAtStep(moves: Move[], step: number): Cell[] {
  const board: Cell[] = Array(9).fill(null)
  for (const move of moves.slice(0, step)) {
    board[move.position] = move.symbol
  }
  return board
}
