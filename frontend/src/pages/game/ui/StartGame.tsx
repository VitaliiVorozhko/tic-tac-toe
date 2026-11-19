import { useQuery } from '@tanstack/react-query'
import { Card, Col, Flex, Grid, Row, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Board, type Cell } from '@/entities/game'
import { profileQueries, StatsSummary } from '@/entities/user'
import { GameSetupPicker, NewGameButton, toGameSetup, useSetupChoice } from '@/features/create-game'
import { routes } from '@/shared/config'
import { PageTitle } from '@/shared/ui'

const EMPTY_BOARD: Cell[] = Array(9).fill(null)

export function StartGame() {
  const { t } = useTranslation()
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
              {t(`game.start.titles.${choice.mode}`)}
            </PageTitle>
            {/* A whole sentence per mode and side: glued fragments do not translate well. */}
            <Typography.Paragraph type="secondary" style={{ fontSize: 16, margin: 0 }}>
              {t(`game.start.intro.${choice.mode}.${choice.side}`)}
            </Typography.Paragraph>
          </div>
          <GameSetupPicker value={choice} onChange={setChoice} block={isMobile} />
          <div>
            <NewGameButton size="large" block={isMobile} setup={toGameSetup(choice)}>
              {t('game.startNewGame')}
            </NewGameButton>
          </div>
          {profile && profile.stats.gamesPlayed > 0 && (
            <Card
              size="small"
              title={t('game.start.yourRecord')}
              extra={<Link to={routes.history}>{t('nav.history')}</Link>}
            >
              <StatsSummary stats={profile.stats} />
            </Card>
          )}
        </Flex>
      </Col>
    </Row>
  )
}
