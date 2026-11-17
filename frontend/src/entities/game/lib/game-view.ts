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

/** Replays moves the server already accepted; no rule checks here. */
export function getBoardAtStep(moves: Move[], step: number): Cell[] {
  const board: Cell[] = Array(9).fill(null)
  for (const move of moves.slice(0, step)) {
    board[move.position] = move.symbol
  }
  return board
}
