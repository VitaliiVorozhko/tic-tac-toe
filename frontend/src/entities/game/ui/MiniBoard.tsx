import type { CSSProperties } from 'react'
import { useAppTheme } from '@/shared/theme'
import type { Cell } from '../model/types'
import { Mark, useBoardCssVariables } from './Mark'
import styles from './MiniBoard.module.css'

interface MiniBoardProps {
  board: Cell[]
  winningLine?: number[] | null
  /** Width and height in px. */
  size?: number
}

/**
 * A thumbnail of a finished position. Purely decorative (aria-hidden): whatever contains it says the result in words.
 * Not the interactive Board with smaller numbers: that one is made of buttons, and a thumbnail sits inside a link.
 */
export function MiniBoard({ board, winningLine, size = 84 }: MiniBoardProps) {
  const { board: look } = useAppTheme()
  const winner = winningLine ? board[winningLine[0]] : null
  const style = { ...useBoardCssVariables(), '--mini-size': `${size}px` } as CSSProperties

  return (
    <div className={`${styles.mini} ${styles[look.variant]}`} style={style} aria-hidden="true">
      {board.map((cell, index) => (
        <span key={index} className={styles.cell}>
          {cell && <Mark symbol={cell} variant={look.variant} />}
        </span>
      ))}
      {winningLine && winner && <MiniWinLine line={winningLine} className={winner === 'X' ? styles.x : styles.o} />}
    </div>
  )
}

function center(position: number) {
  return { x: (position % 3) + 0.5, y: Math.floor(position / 3) + 0.5 }
}

function MiniWinLine({ line, className }: { line: number[]; className: string }) {
  const start = center(line[0])
  const end = center(line[line.length - 1])
  // A little past the outer marks, as if crossed out by hand.
  const length = Math.hypot(end.x - start.x, end.y - start.y)
  const dx = ((end.x - start.x) / length) * 0.3
  const dy = ((end.y - start.y) / length) * 0.3

  return (
    <svg className={`${styles.line} ${className}`} viewBox="0 0 3 3">
      <line x1={start.x - dx} y1={start.y - dy} x2={end.x + dx} y2={end.y + dy} />
    </svg>
  )
}
