import type { CSSProperties } from 'react'
import { theme } from 'antd'
import { useAppTheme } from '@/shared/theme'
import type { Cell } from '../model/types'
import styles from './Board.module.css'

interface BoardProps {
  board: Cell[]
  /** Without it the board is read-only. */
  onCellClick?: (position: number) => void
  disabled?: boolean
  winningLine?: number[] | null
  highlightedCell?: number | null
  size?: 'large' | 'small'
}

const MAX_SIZE = { large: 440, small: 240 }

export function Board({
  board,
  onCellClick,
  disabled = false,
  winningLine,
  highlightedCell,
  size = 'large',
}: BoardProps) {
  const { token } = theme.useToken()
  const { board: look } = useAppTheme()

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

  return (
    <div
      className={`${styles.board} ${styles[look.variant]}`}
      style={cssVariables}
      role="grid"
      aria-label="Tic Tac Toe board"
    >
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
            {cell}
          </button>
        )
      })}
    </div>
  )
}
