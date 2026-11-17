import type { CSSProperties } from 'react'
import { theme } from 'antd'
import type { Cell } from '../model/types'
import styles from './Board.module.css'

interface BoardProps {
  board: Cell[]
  /** Without it the board is read-only. */
  onCellClick?: (position: number) => void
  disabled?: boolean
  winningLine?: number[] | null
  highlightedCell?: number | null
}

export function Board({ board, onCellClick, disabled = false, winningLine, highlightedCell }: BoardProps) {
  const { token } = theme.useToken()

  const cssVariables = {
    '--board-bg': token.colorBgContainer,
    '--board-border': token.colorBorderSecondary,
    '--board-hover': token.colorPrimaryBg,
    '--board-accent': token.colorPrimary,
    '--board-x': token.colorPrimary,
    '--board-o': token.colorError,
    '--board-win-bg': token.colorSuccessBg,
    '--board-win-border': token.colorSuccess,
  } as CSSProperties

  return (
    <div className={styles.board} style={cssVariables} role="grid" aria-label="Tic Tac Toe board">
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
