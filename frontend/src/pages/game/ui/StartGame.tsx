import { useQuery } from '@tanstack/react-query'
import { Card, Col, Flex, Grid, Row, Typography } from 'antd'
import { Link } from 'react-router'
import { Board, type Cell } from '@/entities/game'
import { profileQueries, StatsSummary } from '@/entities/user'
import { NewGameButton } from '@/features/create-game'
import { routes } from '@/shared/config'
import { PageTitle } from '@/shared/ui'

const EMPTY_BOARD: Cell[] = Array(9).fill(null)

export function StartGame() {
  const isMobile = Grid.useBreakpoint().md === false
  const { data: profile } = useQuery(profileQueries.detail())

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
              Two players, one screen
            </PageTitle>
            <Typography.Paragraph type="secondary" style={{ fontSize: 16, margin: 0 }}>
              You play X and move first. Pass the device to the second player for O. Get three in a row to win.
            </Typography.Paragraph>
          </div>
          <div>
            <NewGameButton size="large">Start a new game</NewGameButton>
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
