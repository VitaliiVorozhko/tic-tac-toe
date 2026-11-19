import type { CSSProperties } from 'react'
import { theme } from 'antd'
import { useTranslation } from 'react-i18next'
import { getWinRate, type ProfileStats } from '@/entities/user'
import { useAppTheme } from '@/shared/theme'
import styles from './HistoryScore.module.css'

/** All finished games, regardless of the filters below it. */
export function HistoryScore({ stats }: { stats: ProfileStats }) {
  const { t } = useTranslation()
  const { token } = theme.useToken()
  const { displayFont, displayScale } = useAppTheme()

  const style = {
    '--score-bg': token.colorBgContainer,
    '--score-border': token.colorBorderSecondary,
    '--score-radius': `${token.borderRadiusLG}px`,
    '--score-muted': token.colorTextSecondary,
    '--score-win': token.colorSuccess,
    '--score-draw': token.colorTextTertiary,
    '--score-loss': token.colorError,
    '--score-display-font': displayFont,
    '--score-value-size': `${Math.round(36 * displayScale)}px`,
  } as CSSProperties

  const parts = [
    { key: 'win', value: stats.wins, label: t('stats.wins') },
    { key: 'draw', value: stats.draws, label: t('stats.draws') },
    { key: 'loss', value: stats.losses, label: t('stats.losses') },
  ] as const

  return (
    <section className={styles.score} style={style}>
      <div className={styles.numbers}>
        {parts.map(({ key, value, label }) => (
          <div key={key} className={styles.number}>
            <span className={`${styles.value} ${styles[key]}`}>{value}</span>
            <span className={styles.label}>{label}</span>
          </div>
        ))}
      </div>

      <div
        className={styles.bar}
        role="img"
        aria-label={t('history.score.bar', { wins: stats.wins, draws: stats.draws, losses: stats.losses })}
      >
        {parts
          .filter(({ value }) => value > 0)
          .map(({ key, value }) => (
            <span key={key} className={`${styles.segment} ${styles[key]}`} style={{ flexGrow: value }} />
          ))}
      </div>

      <p className={styles.summary}>
        {t('history.score.summary', { count: stats.gamesPlayed, rate: getWinRate(stats) })}
      </p>
    </section>
  )
}
