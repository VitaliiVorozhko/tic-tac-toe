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
import { useTranslation } from 'react-i18next'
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
import { formatDateTime } from '@/shared/i18n'
import { PageTitle } from '@/shared/ui'

export function GameReplayPage() {
  const { t } = useTranslation()
  const { gameId = '' } = useParams()
  const { data: game, error, isPending } = useQuery(gameQueries.detail(gameId))
  const notFound = isApiError(error) && error.status === 404

  return (
    <Flex vertical gap={16}>
      <Link to={routes.history}>
        <Button type="link" icon={<ArrowLeftOutlined />} style={{ paddingInline: 0 }}>
          {t('replay.backToHistory')}
        </Button>
      </Link>

      {isPending && <Skeleton active paragraph={{ rows: 8 }} />}

      {error && (
        <Result
          status={notFound ? '404' : 'error'}
          title={notFound ? t('game.notFound.title') : t('game.loadFailed')}
          subTitle={notFound ? t('game.notFound.description') : getErrorMessage(error)}
        />
      )}

      {game && <Replay key={game.id} game={game} />}
    </Flex>
  )
}

function Replay({ game }: { game: Game }) {
  const { t } = useTranslation()
  const totalSteps = game.moves.length
  const [step, setStep] = useState(totalSteps)

  const board = getBoardAtStep(game.moves, step)
  const lastMove = step > 0 ? game.moves[step - 1] : null
  const isFinalStep = step === totalSteps
  const isMobile = Grid.useBreakpoint().md === false

  const byWhom = (symbol: string) =>
    symbol === game.ownerSymbol ? t('replay.by.you') : game.mode === 'VsBot' ? t('replay.by.bot') : t('replay.by.guest')

  return (
    <Flex vertical gap={16}>
      <Space wrap align="center">
        <PageTitle level={2} style={{ margin: 0 }}>
          {t('replay.title')}
        </PageTitle>
        {game.result && <GameResultTag result={game.result} />}
        <GameModeTag mode={game.mode} difficulty={game.botDifficulty} />
        <SideTag symbol={game.ownerSymbol} />
        <Typography.Text type="secondary">{formatDateTime(game.finishedAt ?? game.createdAt)}</Typography.Text>
      </Space>

      {game.status === 'InProgress' && (
        <Alert
          type="info"
          showIcon
          title={t('replay.inProgress')}
          action={
            <Link to={routes.gameById(game.id)}>
              <Button size="small">{t('replay.continuePlaying')}</Button>
            </Link>
          }
        />
      )}

      <Flex wrap gap={24} align="flex-start" justify="center">
        <Board board={board} highlightedCell={lastMove?.position} winningLine={isFinalStep ? game.winningLine : null} />

        <Card style={{ width: isMobile ? '100%' : 320, maxWidth: 440 }}>
          <Flex vertical gap={16}>
            <div>
              <Typography.Text type="secondary">{t('replay.moveOf', { step, total: totalSteps })}</Typography.Text>
              {/* Long results wrap to a second line (they do in Ukrainian); the reserved second line
                  keeps the panel the same height while stepping through the moves. */}
              <PageTitle level={3} style={{ margin: 0, minHeight: '2.3em' }}>
                {step === 0
                  ? t('replay.emptyBoard')
                  : isFinalStep
                    ? getGameStatusText(game, t)
                    : describeMove(lastMove!, t)}
              </PageTitle>
            </div>

            <Slider min={0} max={totalSteps} value={step} onChange={setStep} tooltip={{ open: false }} />

            <Space.Compact block>
              <Button icon={<StepBackwardOutlined />} disabled={step === 0} onClick={() => setStep(0)} aria-label={t('replay.firstMove')} />
              <Button icon={<LeftOutlined />} disabled={step === 0} onClick={() => setStep(step - 1)} aria-label={t('replay.previousMove')} />
              <Button icon={<RightOutlined />} disabled={isFinalStep} onClick={() => setStep(step + 1)} aria-label={t('replay.nextMove')} />
              <Button icon={<StepForwardOutlined />} disabled={isFinalStep} onClick={() => setStep(totalSteps)} aria-label={t('replay.lastMove')} />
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
                  {move.order}. {describeMove(move, t)} <span style={{ opacity: 0.6 }}>{byWhom(move.symbol)}</span>
                </Button>
              ))}
            </Flex>
          </Flex>
        </Card>
      </Flex>
    </Flex>
  )
}
