import type { TFunction } from 'i18next'
import type { BotDifficulty, Cell, Game, GameMode, GameSetup, Move, PlayerSymbol, SideChoice } from '../model/types'

export const BOT_DIFFICULTIES: BotDifficulty[] = ['Easy', 'Medium', 'Hard']

export function getOpponentSymbol(symbol: PlayerSymbol): PlayerSymbol {
  return symbol === 'X' ? 'O' : 'X'
}

/** A bot game waiting for the bot. Only seen on screen, during the short pause before its move appears. */
export function isBotTurn(game: Pick<Game, 'mode' | 'status' | 'currentTurn' | 'ownerSymbol'>): boolean {
  return game.mode === 'VsBot' && game.status === 'InProgress' && game.currentTurn !== game.ownerSymbol
}

/** True if the last move in this game was made by the bot. */
export function isLastMoveByBot(game: Pick<Game, 'mode' | 'moves' | 'ownerSymbol'>): boolean {
  const lastMove = game.moves.at(-1)
  return game.mode === 'VsBot' && lastMove !== undefined && lastMove.symbol !== game.ownerSymbol
}

// The text helpers below take `t` from the calling component's useTranslation(): they stay plain functions,
// and the component re-renders (and calls them again) when the language changes.

export function getGameStatusText(
  game: Pick<Game, 'status' | 'currentTurn' | 'mode' | 'ownerSymbol'>,
  t: TFunction,
): string {
  const vsBot = game.mode === 'VsBot'
  const you = game.ownerSymbol

  switch (game.status) {
    case 'InProgress':
      if (game.currentTurn === you) {
        return vsBot
          ? t('game.status.yourTurnVsBot', { symbol: you })
          : t('game.status.yourTurnHotseat', { symbol: you })
      }
      return vsBot ? t('game.status.botThinking') : t('game.status.guestTurn', { symbol: game.currentTurn })
    case 'XWon':
    case 'OWon': {
      const winner: PlayerSymbol = game.status === 'XWon' ? 'X' : 'O'
      if (winner === you) return t('game.status.youWon', { symbol: winner })
      return vsBot ? t('game.status.botWon', { symbol: winner }) : t('game.status.youLost', { symbol: winner })
    }
    case 'Draw':
      return t('game.status.draw')
  }
}

/** "Two players" or "Bot · Hard": the mode in a few words, for tags and headings. */
export function getGameModeLabel(mode: GameMode, difficulty: BotDifficulty | null, t: TFunction): string {
  return mode === 'VsBot' && difficulty
    ? t('game.modeTag.VsBot', { difficulty: t(`game.difficulty.${difficulty}`) })
    : t('game.modeTag.Hotseat')
}

/** Who plays against the user: the second player at this screen or the bot. */
export function getOpponentName(game: Pick<Game, 'mode' | 'botDifficulty'>, t: TFunction): string {
  return game.mode === 'VsBot' && game.botDifficulty
    ? t('game.botWithDifficulty', { difficulty: t(`game.difficulty.${game.botDifficulty}`) })
    : t('game.guest')
}

/** The same mode and difficulty as an existing game, with the given side: for "Play again". */
export function getGameSetup(game: Pick<Game, 'mode' | 'botDifficulty'>, side: SideChoice): GameSetup {
  return game.mode === 'VsBot' && game.botDifficulty
    ? { mode: 'VsBot', difficulty: game.botDifficulty, side }
    : { mode: 'Hotseat', side }
}

const CELL_KEYS = ['0', '1', '2', '3', '4', '5', '6', '7', '8'] as const

/** "X · top left": one move in a compact form for headings and move lists. Cells are 0–8, row by row. */
export function describeMove(move: Pick<Move, 'symbol' | 'position'>, t: TFunction): string {
  const cell = CELL_KEYS[move.position]
  return cell ? `${move.symbol} · ${t(`board.cells.${cell}`)}` : move.symbol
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
 * The game as the server had it one move earlier. Used to show a server answer that holds the bot's move
 * a moment later than the rest. No rules are checked: if a move came after,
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

/**
 * The server answers with the bot's move already made. Before showing it, the screen waits a little:
 * this pause is only for the eyes, an instant reply feels like the bot moved together with you.
 */
export const BOT_THINKING_MS = 500
