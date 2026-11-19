import { useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppTheme } from '@/shared/theme'
import type { Cell, GameResult, PlayerSymbol } from '../model/types'
import styles from './Board.module.css'
import { Mark, useBoardCssVariables } from './Mark'

interface BoardProps {
  board: Cell[]
  /** Without it the board is read-only. */
  onCellClick?: (position: number) => void
  disabled?: boolean
  winningLine?: number[] | null
  highlightedCell?: number | null
  /** Symbol previewed faintly in an empty cell on hover: whose turn it is. */
  hoverSymbol?: PlayerSymbol
  /** A game that has just ended on this screen gets a small closing effect. */
  finale?: GameResult | null
  size?: 'large' | 'small'
}

const MAX_SIZE = { large: 440, small: 240 }

export function Board({
  board,
  onCellClick,
  disabled = false,
  winningLine,
  highlightedCell,
  hoverSymbol,
  finale,
  size = 'large',
}: BoardProps) {
  const { t } = useTranslation()
  const { board: look } = useAppTheme()
  const freshCells = useFreshCells(board)
  const cssVariables = { ...useBoardCssVariables(), '--board-max': `${MAX_SIZE[size]}px` } as CSSProperties

  const winner = winningLine ? board[winningLine[0]] : null
  const boardClassName = [
    styles.board,
    styles[look.variant],
    finale === 'Win' && styles.celebrate,
    finale === 'Draw' && styles.drawFinale,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={boardClassName} style={cssVariables} role="grid" aria-label={t('board.label')}>
      {board.map((cell, index) => {
        const clickable = !disabled && cell === null && onCellClick !== undefined
        const className = [
          styles.cell,
          clickable && styles.clickable,
          cell === 'X' && styles.x,
          cell === 'O' && styles.o,
          winningLine?.includes(index) && styles.winning,
          highlightedCell === index && styles.last,
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <button
            key={index}
            type="button"
            role="gridcell"
            className={className}
            disabled={!clickable}
            onClick={() => onCellClick?.(index)}
            aria-label={t('board.cell', {
              row: Math.floor(index / 3) + 1,
              column: (index % 3) + 1,
              value: cell ?? t('board.empty'),
            })}
          >
            {cell && <Mark symbol={cell} variant={look.variant} fresh={freshCells.has(index)} />}
            {clickable && hoverSymbol && <Mark symbol={hoverSymbol} variant={look.variant} ghost />}
          </button>
        )
      })}

      {winningLine && winner && <WinLine line={winningLine} winner={winner} />}
      {finale === 'Win' && winningLine && <Sparkles line={winningLine} />}
    </div>
  )
}

/**
 * Cells that got a symbol since the previous board: only they play the "appear" animation.
 * A finished game opened from history shows its symbols at once instead of redrawing all of them.
 * Uses React's "adjust state while rendering" pattern rather than an effect, to avoid a flash.
 */
function useFreshCells(board: Cell[]): Set<number> {
  const boardKey = board.map((cell) => cell ?? '-').join('')
  const [previous, setPrevious] = useState({ key: boardKey, board, fresh: new Set<number>() })

  if (previous.key !== boardKey) {
    const fresh = new Set<number>()
    board.forEach((cell, index) => {
      if (cell !== null && previous.board[index] === null) fresh.add(index)
    })
    setPrevious({ key: boardKey, board, fresh })
  }

  return previous.fresh
}

function cellCenter(position: number) {
  return { x: (position % 3) + 0.5, y: Math.floor(position / 3) + 0.5 }
}

/** A line through the three winning cells, drawn from the first to the last. */
function WinLine({ line, winner }: { line: number[]; winner: PlayerSymbol }) {
  const start = cellCenter(line[0])
  const end = cellCenter(line[line.length - 1])
  // Let the line stick out a little past the outer symbols, as if crossed out by hand.
  const length = Math.hypot(end.x - start.x, end.y - start.y)
  const overshoot = 0.32 / length
  const dx = (end.x - start.x) * overshoot
  const dy = (end.y - start.y) * overshoot

  return (
    <svg className={styles.overlay} viewBox="0 0 3 3" aria-hidden="true">
      <line
        className={`${styles.winLine} ${winner === 'X' ? styles.x : styles.o}`}
        pathLength={1}
        x1={start.x - dx}
        y1={start.y - dy}
        x2={end.x + dx}
        y2={end.y + dy}
      />
    </svg>
  )
}

// Fixed offsets (in % of a cell) instead of Math.random(): renders stay pure and predictable.
const SPARKLE_OFFSETS = [
  { dx: -30, dy: -28, delay: 0 },
  { dx: 32, dy: -18, delay: 120 },
  { dx: 6, dy: -40, delay: 240 },
]

/** A few small sparkles rising from the winning cells. */
function Sparkles({ line }: { line: number[] }) {
  return (
    <div className={styles.overlay} aria-hidden="true">
      {line.flatMap((position, cellIndex) => {
        const { x, y } = cellCenter(position)
        return SPARKLE_OFFSETS.map(({ dx, dy, delay }, i) => (
          <span
            key={`${position}-${i}`}
            className={styles.sparkle}
            style={
              {
                left: `${((x + dx / 100) / 3) * 100}%`,
                top: `${((y + dy / 100) / 3) * 100}%`,
                animationDelay: `${550 + cellIndex * 90 + delay}ms`,
              } as CSSProperties
            }
          >
            ✦
          </span>
        ))
      })}
    </div>
  )
}
