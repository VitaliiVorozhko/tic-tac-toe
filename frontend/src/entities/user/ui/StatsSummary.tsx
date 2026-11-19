import { Statistic, theme } from 'antd'
import { useTranslation } from 'react-i18next'
import { getWinRate } from '../lib/stats'
import type { ProfileStats } from '../model/types'
import styles from './StatsSummary.module.css'

interface StatsSummaryProps {
  stats: ProfileStats
  showWinRate?: boolean
  /** Smaller numbers, for a breakdown next to the main statistics. */
  size?: 'default' | 'small'
}

export function StatsSummary({ stats, showWinRate = false, size = 'default' }: StatsSummaryProps) {
  const { t } = useTranslation()
  const { token } = theme.useToken()
  const fontSize = size === 'small' ? token.fontSizeHeading4 : undefined
  return (
    <div className={`${styles.root} ${styles[size]} ${showWinRate ? styles.count5 : styles.count4}`}>
      <div className={styles.grid}>
        <Statistic title={t('stats.games')} value={stats.gamesPlayed} styles={{ content: { fontSize } }} />
        <Statistic
          title={t('stats.wins')}
          value={stats.wins}
          styles={{ content: { fontSize, color: token.colorSuccess } }}
        />
        <Statistic
          title={t('stats.losses')}
          value={stats.losses}
          styles={{ content: { fontSize, color: token.colorError } }}
        />
        <Statistic title={t('stats.draws')} value={stats.draws} styles={{ content: { fontSize } }} />
        {showWinRate && (
          <Statistic title={t('stats.winRate')} value={getWinRate(stats)} suffix="%" styles={{ content: { fontSize } }} />
        )}
      </div>
    </div>
  )
}
