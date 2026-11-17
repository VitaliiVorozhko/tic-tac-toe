import { useState, type CSSProperties } from 'react'
import { theme } from 'antd'
import { useAppTheme, type BoardStyle } from '@/shared/theme'
import type { Cell, GameResult, PlayerSymbol } from '../model/types'
import styles from './Board.module.css'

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
  const { token } = theme.useToken()
  const { board: look } = useAppTheme()
  const freshCells = useFreshCells(board)

  const cssVariables = {
    '--board-max': `${MAX_SIZE[size]}px`,
    '--board-font': look.symbolFont,
    '--board-x': look.x,
    '--board-o': look.o,
    '--board-line': look.line,
    '--board-frame-bg': look.frameBg,
    '--board-frame-border': look.frameBorder,
    '--board-cell-bg': look.cellBg,
    '--board-cell-hover': look.cellHover,
    '--board-win-bg': look.winBg,
    '--board-win-border': look.winBorder,
    '--board-last': look.lastMove,
    '--board-focus': token.colorPrimary,
  } as CSSProperties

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
    <div className={boardClassName} style={cssVariables} role="grid" aria-label="Tic Tac Toe board">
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
            aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}: ${cell ?? 'empty'}`}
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

interface MarkProps {
  symbol: PlayerSymbol
  variant: BoardStyle['variant']
  fresh?: boolean
  ghost?: boolean
}

function Mark({ symbol, variant, fresh = false, ghost = false }: MarkProps) {
  const className = [styles.mark, symbol === 'X' ? styles.x : styles.o, fresh && styles.fresh, ghost && styles.ghost]
    .filter(Boolean)
    .join(' ')

  if (variant === 'cushion') {
    return (
      <span className={className} aria-hidden="true">
        {symbol}
      </span>
    )
  }

  // Notebook: strokes of a pen, slightly uneven like a real hand. pathLength="1" lets CSS animate any path from 0 to 1.
  return (
    <svg className={`${className} ${styles.pen}`} viewBox="0 0 100 100" aria-hidden="true">
      {symbol === 'X' ? (
        <>
          <path className={styles.stroke} pathLength={1} d="M25 22 C 40 38, 57 58, 77 80" />
          <path className={`${styles.stroke} ${styles.second}`} pathLength={1} d="M76 23 C 61 37, 43 57, 23 77" />
        </>
      ) : (
        <path
          className={`${styles.stroke} ${styles.circle}`}
          pathLength={1}
          d="M54 19 C 32 15, 18 33, 20 52 C 22 72, 40 84, 57 81 C 75 78, 84 61, 81 43 C 78 27, 65 18, 45 22"
        />
      )}
    </svg>
  )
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
