import { useQuery } from '@tanstack/react-query'
import { Badge, Button, Card, Flex, Grid, Result, Skeleton, Space, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import {
  GameModeTag,
  GameResultTag,
  gameQueries,
  getGameSetup,
  getGameStatusText,
  getOpponentName,
  type Game,
  type PlayerSymbol,
} from '@/entities/game'
import { useCurrentUser } from '@/entities/session'
import { NewGameButton, useSetupChoice } from '@/features/create-game'
import { PlayableBoard } from '@/features/make-move'
import { getErrorMessage, isApiError } from '@/shared/api'
import { routes } from '@/shared/config'
import { useAppTheme } from '@/shared/theme'
import { PageTitle } from '@/shared/ui'

export function ActiveGame({ gameId }: { gameId: string }) {
  const { t } = useTranslation()
  const { data: game, error, isPending, refetch } = useQuery(gameQueries.detail(gameId))
  const isMobile = Grid.useBreakpoint().md === false

  if (isPending) {
    return <Skeleton active paragraph={{ rows: 8 }} />
  }

  if (error) {
    if (isApiError(error) && error.status === 404) {
      return (
        <Result
          status="404"
          title={t('game.notFound.title')}
          subTitle={t('game.notFound.description')}
          extra={
            <Link to={routes.game}>
              <Button type="primary">{t('game.startNewGame')}</Button>
            </Link>
          }
        />
      )
    }
    return (
      <Result
        status="error"
        title={t('game.loadFailed')}
        subTitle={getErrorMessage(error)}
        extra={<Button onClick={() => refetch()}>{t('common.tryAgain')}</Button>}
      />
    )
  }

  return (
    <Flex wrap gap={24} align="flex-start" justify="center">
      <PlayableBoard game={game} />
      <GameInfo game={game} width={isMobile ? '100%' : 320} />
    </Flex>
  )
}

function GameInfo({ game, width }: { game: Game; width: number | string }) {
  const { t } = useTranslation()
  const { data: user } = useCurrentUser()
  // "Play again" keeps the mode and difficulty of this game, and the side as picked on the start screen:
  // after "Random" the next game is random again rather than repeating the side the coin chose.
  const [{ side }] = useSetupChoice()
  const isFinished = game.status !== 'InProgress'
  // The user's row: their name (which may be long and cut short) plus a "(you)" mark that is never cut.
  const playerOf = (symbol: PlayerSymbol): { name: string; mark?: string } =>
    symbol === game.ownerSymbol
      ? user
        ? { name: user.displayName, mark: t('game.youMark') }
        : { name: t('game.you') }
      : { name: getOpponentName(game, t) }

  return (
    <Card style={{ width, maxWidth: 440 }}>
      <Flex vertical gap={16}>
        <div>
          <Flex justify="space-between" align="center" gap={8}>
            <Typography.Text type="secondary">
              {isFinished ? t('game.panel.gameOver') : t('game.panel.nowPlaying')}
            </Typography.Text>
            <GameModeTag mode={game.mode} difficulty={game.botDifficulty} />
          </Flex>
          {/* aria-live: screen readers hear "Bot is thinking…" and the result without moving focus. */}
          <div aria-live="polite">
            <PageTitle level={3} style={{ margin: 0 }}>
              {getGameStatusText(game, t)}
            </PageTitle>
          </div>
        </div>

        <Flex vertical gap={8}>
          {/* X first: it always moves first, whoever plays it. */}
          <PlayerRow symbol="X" {...playerOf('X')} game={game} />
          <PlayerRow symbol="O" {...playerOf('O')} game={game} />
        </Flex>

        <Typography.Text type="secondary">{t('game.panel.movesMade', { count: game.moves.length })}</Typography.Text>

        {isFinished && game.result && (
          <Flex vertical gap={12}>
            <Space>
              {t('game.panel.result')} <GameResultTag result={game.result} />
            </Space>
            <Space wrap>
              <NewGameButton setup={getGameSetup(game, side)}>{t('game.playAgain')}</NewGameButton>
              <Link to={routes.historyGame(game.id)}>
                <Button>{t('game.replayMoves')}</Button>
              </Link>
            </Space>
          </Flex>
        )}
      </Flex>
    </Card>
  )
}

interface PlayerRowProps {
  symbol: PlayerSymbol
  name: string
  mark?: string
  game: Game
}

function PlayerRow({ symbol, name, mark, game }: PlayerRowProps) {
  const { t } = useTranslation()
  const { board } = useAppTheme()
  const isTurn = game.status === 'InProgress' && game.currentTurn === symbol
  const isBot = game.mode === 'VsBot' && symbol !== game.ownerSymbol

  return (
    <Flex justify="space-between" align="center" gap={8}>
      {/* minWidth 0 lets a long display name shrink into an ellipsis instead of pushing the badge out. */}
      <Flex align="center" gap={8} style={{ minWidth: 0 }}>
        <span
          style={{
            display: 'inline-block',
            flexShrink: 0,
            width: 24,
            fontFamily: board.symbolFont,
            fontSize: 24,
            fontWeight: 700,
            lineHeight: 1,
            color: symbol === 'X' ? board.x : board.o,
          }}
        >
          {symbol}
        </span>
        <Typography.Text ellipsis={{ tooltip: name }}>{name}</Typography.Text>
        {mark && (
          <Typography.Text type="secondary" style={{ flexShrink: 0 }}>
            {mark}
          </Typography.Text>
        )}
      </Flex>
      {isTurn && (
        <Badge
          status="processing"
          text={isBot ? t('game.panel.thinking') : t('game.panel.toMove')}
          style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
        />
      )}
    </Flex>
  )
}
