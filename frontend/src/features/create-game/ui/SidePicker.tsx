import { useId, useState, type CSSProperties } from 'react'
import { theme } from 'antd'
import { useTranslation } from 'react-i18next'
import { Mark, useBoardCssVariables, type PlayerSymbol, type SideChoice } from '@/entities/game'
import { useAppTheme } from '@/shared/theme'
import styles from './SidePicker.module.css'

interface SidePickerProps {
  value: SideChoice
  onChange: (value: SideChoice) => void
}

const SYMBOLS: PlayerSymbol[] = ['X', 'O']

/** Two board cells for X and O, and a coin for a random side. A radio group underneath. */
export function SidePicker({ value, onChange }: SidePickerProps) {
  const { t } = useTranslation()
  const { token } = theme.useToken()
  const { board: look, isDark } = useAppTheme()
  const name = useId()
  // Every click on the coin tosses it again, even when it is already chosen: the key restarts the animation.
  // Nothing is tossed or redrawn for a choice restored from the last visit: motion answers the user's own click.
  const [tosses, setTosses] = useState(0)
  const [touched, setTouched] = useState(false)
  const choose = (side: SideChoice) => {
    setTouched(true)
    onChange(side)
  }

  const style = {
    ...useBoardCssVariables(),
    '--picker-accent': token.colorPrimary,
    '--picker-glow': isDark ? 'rgba(244, 196, 106, 0.16)' : 'rgba(47, 95, 168, 0.12)',
    '--picker-text': token.colorText,
    '--picker-muted': token.colorTextSecondary,
    '--picker-shadow': isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(46, 52, 64, 0.14)',
  } as CSSProperties

  const optionClass = (side: SideChoice, extra?: string) =>
    [styles.option, extra, value === side && styles.selected].filter(Boolean).join(' ')

  return (
    <div
      role="radiogroup"
      aria-label={t('game.start.sideLabel')}
      className={`${styles.picker} ${styles[look.variant]}`}
      style={style}
    >
      <div className={styles.tiles}>
        {SYMBOLS.map((symbol) => {
          const selected = value === symbol
          return (
            <label key={symbol} className={optionClass(symbol)}>
              <input
                type="radio"
                name={name}
                value={symbol}
                checked={selected}
                onChange={() => choose(symbol)}
                className={styles.input}
                aria-label={t('game.sides.playAs', { symbol })}
              />
              <span className={styles.tile}>
                {/* A new key when chosen, so the pen draws the mark again. */}
                <Mark key={String(selected)} symbol={symbol} variant={look.variant} fresh={selected && touched} />
              </span>
              <span className={styles.caption}>{t(symbol === 'X' ? 'game.sides.xCaption' : 'game.sides.oCaption')}</span>
            </label>
          )
        })}
      </div>

      <label className={optionClass('Random', styles.coinOption)}>
        <input
          type="radio"
          name={name}
          value="Random"
          checked={value === 'Random'}
          onChange={() => choose('Random')}
          // Also fires when the coin is already chosen (no change event then), and for arrow-key selection.
          onClick={() => setTosses((count) => count + 1)}
          className={styles.input}
        />
        <span className={styles.stage} aria-hidden="true">
          <span key={tosses} className={`${styles.coin} ${tosses > 0 ? styles.tossed : ''}`}>
            <span className={`${styles.face} ${styles.front} ${styles.faceX}`}>X</span>
            <span className={`${styles.face} ${styles.back} ${styles.faceO}`}>O</span>
            <span className={`${styles.face} ${styles.split}`}>
              <span className={styles.faceX}>X</span>
              <span className={styles.faceO}>O</span>
            </span>
          </span>
        </span>
        <span className={styles.caption}>
          {t('game.sides.random')}
          <span className={styles.hint}>{t('game.sides.randomHint')}</span>
        </span>
      </label>
    </div>
  )
}
