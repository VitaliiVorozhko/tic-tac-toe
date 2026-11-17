import { useQuery } from '@tanstack/react-query'
import { Card, Col, Flex, Grid, Row, Typography } from 'antd'
import { Link } from 'react-router'
import { Board, type Cell } from '@/entities/game'
import { profileQueries, StatsSummary } from '@/entities/user'
import { GameSetupPicker, NewGameButton, toGameSetup, useSetupChoice } from '@/features/create-game'
import { routes } from '@/shared/config'
import { PageTitle } from '@/shared/ui'

const EMPTY_BOARD: Cell[] = Array(9).fill(null)

const INTRO = {
  Hotseat: {
    title: 'Two players, one screen',
    text: 'You play X and move first. Pass the device to the second player for O. Get three in a row to win.',
  },
  VsBot: {
    title: 'You against the bot',
    text: 'You play X and move first, the bot answers as O. Get three in a row before it does.',
  },
} as const

export function StartGame() {
  const isMobile = Grid.useBreakpoint().md === false
  const { data: profile } = useQuery(profileQueries.detail())
  const [choice, setChoice] = useSetupChoice()
  const intro = INTRO[choice.mode]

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
              {intro.title}
            </PageTitle>
            <Typography.Paragraph type="secondary" style={{ fontSize: 16, margin: 0 }}>
              {intro.text}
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
