import { useState } from 'react'
import {
  ArrowLeftOutlined,
  LeftOutlined,
  RightOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Card, Flex, Grid, Result, Skeleton, Slider, Space, Typography } from 'antd'
import { Link, useParams } from 'react-router'
import {
  Board,
  GameModeTag,
  GameResultTag,
  SideTag,
  describeMove,
  gameQueries,
  getBoardAtStep,
  getGameStatusText,
  type Game,
} from '@/entities/game'
import { getErrorMessage, isApiError } from '@/shared/api'
import { routes } from '@/shared/config'
import { formatDateTime } from '@/shared/lib'
import { PageTitle } from '@/shared/ui'

export function GameReplayPage() {
  const { gameId = '' } = useParams()
  const { data: game, error, isPending } = useQuery(gameQueries.detail(gameId))

  return (
    <Flex vertical gap={16}>
      <Link to={routes.history}>
        <Button type="link" icon={<ArrowLeftOutlined />} style={{ paddingInline: 0 }}>
          Back to history
        </Button>
      </Link>

      {isPending && <Skeleton active paragraph={{ rows: 8 }} />}

      {error && (
        <Result
          status={isApiError(error) && error.status === 404 ? '404' : 'error'}
          title={isApiError(error) && error.status === 404 ? 'Game not found' : 'Could not load the game'}
          subTitle={getErrorMessage(error)}
        />
      )}

      {game && <Replay key={game.id} game={game} />}
    </Flex>
  )
}

function Replay({ game }: { game: Game }) {
  const totalSteps = game.moves.length
  const [step, setStep] = useState(totalSteps)

  const board = getBoardAtStep(game.moves, step)
  const lastMove = step > 0 ? game.moves[step - 1] : null
  const isFinalStep = step === totalSteps
  const isMobile = Grid.useBreakpoint().md === false

  return (
    <Flex vertical gap={16}>
      <Space wrap align="center">
        <PageTitle level={2} style={{ margin: 0 }}>
          Game replay
        </PageTitle>
        {game.result && <GameResultTag result={game.result} />}
        <GameModeTag mode={game.mode} difficulty={game.botDifficulty} />
        <SideTag symbol={game.ownerSymbol} />
        <Typography.Text type="secondary">
          {formatDateTime(game.finishedAt ?? game.createdAt)}
        </Typography.Text>
      </Space>

      {game.status === 'InProgress' && (
        <Alert
          type="info"
          showIcon
          title="This game is still in progress."
          action={
            <Link to={routes.gameById(game.id)}>
              <Button size="small">Continue playing</Button>
            </Link>
          }
        />
      )}

      <Flex wrap gap={24} align="flex-start" justify="center">
        <Board
          board={board}
          highlightedCell={lastMove?.position}
          winningLine={isFinalStep ? game.winningLine : null}
        />

        <Card style={{ width: isMobile ? '100%' : 320, maxWidth: 440 }}>
          <Flex vertical gap={16}>
            <div>
              <Typography.Text type="secondary">
                Move {step} of {totalSteps}
              </Typography.Text>
              {/* nowrap: every variant is short enough for one line, so the panel never changes height between moves. */}
              <PageTitle level={3} style={{ margin: 0, whiteSpace: 'nowrap' }}>
                {step === 0
                  ? 'Empty board'
                  : isFinalStep
                    ? getGameStatusText(game)
                    : describeMove(lastMove!)}
              </PageTitle>
            </div>

            <Slider min={0} max={totalSteps} value={step} onChange={setStep} tooltip={{ open: false }} />

            <Space.Compact block>
              <Button icon={<StepBackwardOutlined />} disabled={step === 0} onClick={() => setStep(0)} aria-label="First move" />
              <Button icon={<LeftOutlined />} disabled={step === 0} onClick={() => setStep(step - 1)} aria-label="Previous move" />
              <Button icon={<RightOutlined />} disabled={isFinalStep} onClick={() => setStep(step + 1)} aria-label="Next move" />
              <Button icon={<StepForwardOutlined />} disabled={isFinalStep} onClick={() => setStep(totalSteps)} aria-label="Last move" />
            </Space.Compact>

            <Flex vertical gap={2}>
              {game.moves.map((move) => (
                <Button
                  key={move.order}
                  type={move.order === step ? 'primary' : 'text'}
                  size="small"
                  style={{ justifyContent: 'flex-start' }}
                  onClick={() => setStep(move.order)}
                >
                  {move.order}. {describeMove(move)}{' '}
                  <span style={{ opacity: 0.6 }}>
                    {move.symbol === game.ownerSymbol ? '(you)' : game.mode === 'VsBot' ? '(bot)' : '(guest)'}
                  </span>
                </Button>
              ))}
            </Flex>
          </Flex>
        </Card>
      </Flex>
    </Flex>
  )
}
