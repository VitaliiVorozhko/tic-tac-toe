import type { CSSProperties } from 'react'
import { theme } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { GameModeTag, MiniBoard, SideTag, type GameHistoryItem } from '@/entities/game'
import { routes } from '@/shared/config'
import { formatTime } from '@/shared/i18n'
import { useAppTheme } from '@/shared/theme'
import styles from './HistoryGameCard.module.css'

export function HistoryGameCard({ game }: { game: GameHistoryItem }) {
  const { t } = useTranslation()
  const { token } = theme.useToken()
  const { displayFont, displayScale } = useAppTheme()

  const style = {
    '--card-bg': token.colorBgContainer,
    '--card-border': token.colorBorderSecondary,
    '--card-radius': `${token.borderRadiusLG}px`,
    '--card-accent': token.colorPrimary,
    '--card-muted': token.colorTextSecondary,
    '--card-win': token.colorSuccess,
    '--card-loss': token.colorError,
    '--card-draw': token.colorTextSecondary,
    '--card-display-font': displayFont,
    '--card-result-size': `${Math.round(22 * displayScale)}px`,
  } as CSSProperties

  return (
    <Link to={routes.historyGame(game.id)} className={styles.card} style={style}>
      <MiniBoard board={game.board} winningLine={game.winningLine} />
      <div className={styles.body}>
        <div className={styles.top}>
          <span className={`${styles.result} ${styles[game.result]}`}>{t(`game.results.${game.result}`)}</span>
          <time className={styles.time} dateTime={game.finishedAt}>
            {formatTime(game.finishedAt)}
          </time>
        </div>
        <div className={styles.tags}>
          <GameModeTag mode={game.mode} difficulty={game.botDifficulty} />
          <SideTag symbol={game.ownerSymbol} />
        </div>
        <span className={styles.moves}>{t('history.moves', { count: game.movesCount })}</span>
      </div>
    </Link>
  )
}
