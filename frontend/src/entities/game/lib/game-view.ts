import type { BotDifficulty, Cell, Game, GameMode, GameSetup, Move } from '../model/types'

export const BOT_DIFFICULTIES: BotDifficulty[] = ['Easy', 'Medium', 'Hard']

export function getGameStatusText(game: Pick<Game, 'status' | 'currentTurn' | 'mode'>): string {
  const vsBot = game.mode === 'VsBot'
  switch (game.status) {
    case 'InProgress':
      if (game.currentTurn === 'X') return vsBot ? 'Your turn (X)' : "X's turn (you)"
      return vsBot ? 'Bot is thinking…' : "O's turn (guest)"
    case 'XWon':
      return 'X wins. You won!'
    case 'OWon':
      return vsBot ? 'O wins. The bot won.' : 'O wins. You lost.'
    case 'Draw':
      return "It's a draw."
  }
}

/** "Two players" or "Bot · Hard": the mode in a few words, for tags and headings. */
export function getGameModeLabel(mode: GameMode, difficulty: BotDifficulty | null): string {
  return mode === 'VsBot' ? `Bot · ${difficulty ?? '?'}` : 'Two players'
}

/** Who plays O: the second player at this screen or the bot. */
export function getOpponentName(game: Pick<Game, 'mode' | 'botDifficulty'>): string {
  return game.mode === 'VsBot' ? `Bot (${game.botDifficulty})` : 'Guest'
}

/** The same mode and difficulty as an existing game: for "Play again". */
export function getGameSetup(game: Pick<Game, 'mode' | 'botDifficulty'>): GameSetup {
  return game.mode === 'VsBot' && game.botDifficulty
    ? { mode: 'VsBot', difficulty: game.botDifficulty }
    : { mode: 'Hotseat' }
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

/**
 * The game as the server had it one move earlier. Used to show a server answer that holds two moves
 * (the player's and the bot's) one move at a time. No rules are checked: if a move came after,
 * the game was still going and it was the turn of whoever made that move.
 */
export function getGameBeforeLastMove(game: Game): Game {
  const lastMove = game.moves.at(-1)
  if (!lastMove) return game

  const moves = game.moves.slice(0, -1)
  return {
    ...game,
    board: getBoardAtStep(moves, moves.length),
    moves,
    currentTurn: lastMove.symbol,
    status: 'InProgress',
    result: null,
    winningLine: null,
    finishedAt: null,
  }
}
