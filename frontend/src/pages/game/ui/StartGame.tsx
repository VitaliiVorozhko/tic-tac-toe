import { useQuery } from '@tanstack/react-query'
import { Card, Col, Flex, Grid, Row, Typography } from 'antd'
import { Link } from 'react-router'
import { Board, type Cell, type GameMode, type SideChoice } from '@/entities/game'
import { profileQueries, StatsSummary } from '@/entities/user'
import { GameSetupPicker, NewGameButton, toGameSetup, useSetupChoice } from '@/features/create-game'
import { routes } from '@/shared/config'
import { PageTitle } from '@/shared/ui'

const EMPTY_BOARD: Cell[] = Array(9).fill(null)

const TITLES: Record<GameMode, string> = {
  Hotseat: 'Two players, one screen',
  VsBot: 'You against the bot',
}

function getIntroText(mode: GameMode, side: SideChoice): string {
  const opponent = mode === 'VsBot' ? 'the bot' : 'the second player'
  const yourSide =
    side === 'X'
      ? `You play X and move first, ${opponent} plays O.`
      : side === 'O'
        ? `You play O, ${opponent} plays X and moves first.`
        : 'A coin decides whether you play X or O. X always moves first.'
  const passDevice = mode === 'Hotseat' ? ' Pass the device to each other between moves.' : ''
  return `${yourSide}${passDevice} Get three in a row to win.`
}

export function StartGame() {
  const isMobile = Grid.useBreakpoint().md === false
  const { data: profile } = useQuery(profileQueries.detail())
  const [choice, setChoice] = useSetupChoice()

  return (
    // A Row pulls itself out by half the horizontal gutter on each side. On phones there is one column,
    // so no horizontal gutter: otherwise the row is wider than the screen and the browser zooms the page out.
    <Row gutter={[isMobile ? 0 : 48, 24]} align="middle" justify="center">
      {!isMobile && (
        <Col md={11} style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Board board={EMPTY_BOARD} />
        </Col>
      )}
      <Col xs={24} md={13} style={{ maxWidth: 480 }}>
        <Flex vertical gap={20}>
          <div>
            <PageTitle level={1} style={{ marginTop: 0, marginBottom: 12 }}>
              {TITLES[choice.mode]}
            </PageTitle>
            <Typography.Paragraph type="secondary" style={{ fontSize: 16, margin: 0 }}>
              {getIntroText(choice.mode, choice.side)}
            </Typography.Paragraph>
          </div>
          <GameSetupPicker value={choice} onChange={setChoice} block={isMobile} />
          <div>
            <NewGameButton size="large" block={isMobile} setup={toGameSetup(choice)}>
              Start a new game
            </NewGameButton>
          </div>
          {profile && profile.stats.gamesPlayed > 0 && (
            <Card size="small" title="Your record" extra={<Link to={routes.history}>History</Link>}>
              <StatsSummary stats={profile.stats} />
            </Card>
          )}
        </Flex>
      </Col>
    </Row>
  )
}
