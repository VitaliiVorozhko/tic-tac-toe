import { useQuery } from '@tanstack/react-query'
import { Badge, Button, Card, Flex, Grid, Result, Skeleton, Space, Typography } from 'antd'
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
          title="Game not found"
          subTitle="It does not exist or belongs to another user."
          extra={
            <Link to={routes.game}>
              <Button type="primary">Start a new game</Button>
            </Link>
          }
        />
      )
    }
    return (
      <Result
        status="error"
        title="Could not load the game"
        subTitle={getErrorMessage(error)}
        extra={<Button onClick={() => refetch()}>Try again</Button>}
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
  const { data: user } = useCurrentUser()
  // "Play again" keeps the mode and difficulty of this game, and the side as picked on the start screen:
  // after "Random" the next game is random again rather than repeating the side the coin chose.
  const [{ side }] = useSetupChoice()
  const isFinished = game.status !== 'InProgress'
  const nameOf = (symbol: PlayerSymbol) =>
    symbol === game.ownerSymbol ? (user ? `${user.displayName} (you)` : 'You') : getOpponentName(game)

  return (
    <Card style={{ width, maxWidth: 440 }}>
      <Flex vertical gap={16}>
        <div>
          <Flex justify="space-between" align="center" gap={8}>
            <Typography.Text type="secondary">{isFinished ? 'Game over' : 'Now playing'}</Typography.Text>
            <GameModeTag mode={game.mode} difficulty={game.botDifficulty} />
          </Flex>
          {/* aria-live: screen readers hear "Bot is thinking…" and the result without moving focus. */}
          <div aria-live="polite">
            <PageTitle level={3} style={{ margin: 0 }}>
              {getGameStatusText(game)}
            </PageTitle>
          </div>
        </div>

        <Flex vertical gap={8}>
          {/* X first: it always moves first, whoever plays it. */}
          <PlayerRow symbol="X" name={nameOf('X')} game={game} />
          <PlayerRow symbol="O" name={nameOf('O')} game={game} />
        </Flex>

        <Typography.Text type="secondary">Moves made: {game.moves.length} of 9</Typography.Text>

        {isFinished && game.result && (
          <Flex vertical gap={12}>
            <Space>
              Result: <GameResultTag result={game.result} />
            </Space>
            <Space wrap>
              <NewGameButton setup={getGameSetup(game, side)}>Play again</NewGameButton>
              <Link to={routes.historyGame(game.id)}>
                <Button>Replay moves</Button>
              </Link>
            </Space>
          </Flex>
        )}
      </Flex>
    </Card>
  )
}

function PlayerRow({ symbol, name, game }: { symbol: PlayerSymbol; name: string; game: Game }) {
  const { board } = useAppTheme()
  const isTurn = game.status === 'InProgress' && game.currentTurn === symbol
  const isBot = game.mode === 'VsBot' && symbol !== game.ownerSymbol

  return (
    <Flex justify="space-between" align="center" gap={8}>
      <Space>
        <span
          style={{
            display: 'inline-block',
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
        <Typography.Text>{name}</Typography.Text>
      </Space>
      {isTurn && <Badge status="processing" text={isBot ? 'thinking…' : 'to move'} />}
    </Flex>
  )
}
