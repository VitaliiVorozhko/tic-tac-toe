import type { CSSProperties } from 'react'
import { theme } from 'antd'
import { useAppTheme, type BoardStyle } from '@/shared/theme'
import type { PlayerSymbol } from '../model/types'
import styles from './Board.module.css'

/**
 * The theme's board colours and font as CSS variables. Anything that draws marks outside the board
 * (mini boards, the side picker) sets these on its root, so X and O look the same everywhere.
 */
export function useBoardCssVariables(): CSSProperties {
  const { token } = theme.useToken()
  const { board: look } = useAppTheme()

  return {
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
}

interface MarkProps {
  symbol: PlayerSymbol
  variant: BoardStyle['variant']
  /** Play the "appear" animation: a pen stroke in the notebook, a soft pop on the cushion. */
  fresh?: boolean
  ghost?: boolean
}

/** One X or O as the board draws it. Needs the board CSS variables (useBoardCssVariables) on an ancestor. */
export function Mark({ symbol, variant, fresh = false, ghost = false }: MarkProps) {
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
