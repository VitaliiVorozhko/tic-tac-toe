import type { CSSProperties } from 'react'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { Alert, Button, Flex, Grid, Segmented, Skeleton, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import {
  MiniBoard,
  gameQueries,
  type Cell,
  type GameHistoryItem,
  type GameMode,
  type GameResult,
  type HistoryFilters,
} from '@/entities/game'
import { profileQueries } from '@/entities/user'
import { getErrorMessage } from '@/shared/api'
import { routes } from '@/shared/config'
import { formatDayMonth, getLocalDayKey } from '@/shared/i18n'
import { useAppTheme } from '@/shared/theme'
import { PageTitle } from '@/shared/ui'
import { HistoryGameCard } from './HistoryGameCard'
import styles from './HistoryPage.module.css'
import { HistoryScore } from './HistoryScore'

const RESULTS: GameResult[] = ['Win', 'Loss', 'Draw']
const MODES: GameMode[] = ['Hotseat', 'VsBot']
const ALL = 'all'
const EMPTY_BOARD: Cell[] = Array(9).fill(null)

/** Filters live in the URL: they survive a reload and the Back button. Unknown values are ignored. */
function useHistoryFilters(): [HistoryFilters, (next: HistoryFilters) => void] {
  const [params, setParams] = useSearchParams()
  const result = RESULTS.find((r) => r === params.get('result'))
  const mode = MODES.find((m) => m === params.get('mode'))

  const update = (next: HistoryFilters) => {
    const search = new URLSearchParams()
    if (next.result) search.set('result', next.result)
    if (next.mode) search.set('mode', next.mode)
    // replace: switching filters should not fill the Back button with every click.
    setParams(search, { replace: true })
  }

  return [{ result, mode }, update]
}

interface DayGroup {
  key: string
  games: GameHistoryItem[]
}

/** The server sends games newest first, so consecutive games of one local day form one group. */
function groupByDay(games: GameHistoryItem[]): DayGroup[] {
  const groups: DayGroup[] = []
  for (const game of games) {
    const key = getLocalDayKey(game.finishedAt)
    const last = groups.at(-1)
    if (last?.key === key) last.games.push(game)
    else groups.push({ key, games: [game] })
  }
  return groups
}

export function HistoryPage() {
  const { t } = useTranslation()
  const { displayFont, displayScale } = useAppTheme()
  const isMobile = Grid.useBreakpoint().md === false
  const [filters, setFilters] = useHistoryFilters()
  const hasFilters = filters.result !== undefined || filters.mode !== undefined

  const { data: profile } = useQuery(profileQueries.detail())
  const history = useInfiniteQuery(gameQueries.history(filters))
  const games = history.data?.pages.flatMap((page) => page.items) ?? []

  const todayKey = getLocalDayKey(new Date())
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayKey = getLocalDayKey(yesterday)
  const dayTitle = (group: DayGroup) =>
    group.key === todayKey
      ? t('history.today')
      : group.key === yesterdayKey
        ? t('history.yesterday')
        : formatDayMonth(group.games[0].finishedAt)

  const style = {
    '--day-font': displayFont,
    '--day-size': `${Math.round(20 * displayScale)}px`,
  } as CSSProperties

  return (
    <Flex vertical gap={20} style={style}>
      <PageTitle level={2} style={{ margin: 0 }}>
        {t('history.title')}
      </PageTitle>

      {profile && profile.stats.gamesPlayed > 0 && <HistoryScore stats={profile.stats} />}

      {(games.length > 0 || hasFilters) && (
        <div className={styles.filters}>
          <Segmented<GameResult | typeof ALL>
            block={isMobile}
            aria-label={t('history.filters.resultLabel')}
            value={filters.result ?? ALL}
            onChange={(value) => setFilters({ ...filters, result: value === ALL ? undefined : value })}
            options={[
              { value: ALL, label: t('history.filters.result.all') },
              ...RESULTS.map((result) => ({ value: result, label: t(`history.filters.result.${result}`) })),
            ]}
            style={isMobile ? { width: '100%' } : undefined}
          />
          <Segmented<GameMode | typeof ALL>
            block={isMobile}
            aria-label={t('history.filters.modeLabel')}
            value={filters.mode ?? ALL}
            onChange={(value) => setFilters({ ...filters, mode: value === ALL ? undefined : value })}
            options={[
              { value: ALL, label: t('history.filters.mode.all') },
              ...MODES.map((mode) => ({ value: mode, label: t(`history.filters.mode.${mode}`) })),
            ]}
            style={isMobile ? { width: '100%' } : undefined}
          />
        </div>
      )}

      {history.error && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(history.error)}
          action={
            <Button size="small" onClick={() => history.refetch()}>
              {t('common.retry')}
            </Button>
          }
        />
      )}

      {history.isPending ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : games.length === 0 && !history.error ? (
        <div className={styles.empty}>
          {hasFilters ? (
            <>
              <Typography.Text type="secondary">{t('history.filteredEmpty')}</Typography.Text>
              <Button onClick={() => setFilters({})}>{t('history.resetFilters')}</Button>
            </>
          ) : (
            <>
              <MiniBoard board={EMPTY_BOARD} size={96} />
              <h3 className={styles.emptyTitle}>{t('history.emptyTitle')}</h3>
              <Typography.Text type="secondary">{t('history.emptyText')}</Typography.Text>
              <Link to={routes.game}>
                <Button type="primary">{t('history.startGame')}</Button>
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className={`${styles.list} ${history.isPlaceholderData ? styles.stale : ''}`}>
          {groupByDay(games).map((group) => (
            <section key={group.key} className={styles.day} aria-label={dayTitle(group)}>
              <h3 className={styles.dayTitle}>{dayTitle(group)}</h3>
              <div className={styles.cards}>
                {group.games.map((game) => (
                  <HistoryGameCard key={game.id} game={game} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {history.hasNextPage && (
        <Flex justify="center">
          <Button size="large" loading={history.isFetchingNextPage} onClick={() => history.fetchNextPage()}>
            {t('history.showMore')}
          </Button>
        </Flex>
      )}
    </Flex>
  )
}
