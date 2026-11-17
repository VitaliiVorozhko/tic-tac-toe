import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Card, Empty, Flex, Table, type TableColumnsType } from 'antd'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { GameResultTag, gameQueries, type GameHistoryItem } from '@/entities/game'
import { profileQueries, StatsSummary } from '@/entities/user'
import { NewGameButton } from '@/features/create-game'
import { getErrorMessage } from '@/shared/api'
import { routes } from '@/shared/config'
import { formatDateTime } from '@/shared/lib'
import { PageTitle } from '@/shared/ui'

const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 50

const columns: TableColumnsType<GameHistoryItem> = [
  {
    title: 'Finished',
    dataIndex: 'finishedAt',
    render: (value: string) => formatDateTime(value),
  },
  {
    title: 'Result',
    dataIndex: 'result',
    render: (_, game) => <GameResultTag result={game.result} />,
  },
  {
    title: 'Moves',
    dataIndex: 'movesCount',
    align: 'right',
    responsive: ['sm'],
  },
  {
    key: 'replay',
    align: 'right',
    render: (_, game) => (
      <Link to={routes.historyGame(game.id)} onClick={(event) => event.stopPropagation()}>
        Replay
      </Link>
    ),
  },
]

function readPositiveInt(value: string | null, fallback: number, max = Number.MAX_SAFE_INTEGER): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, max) : fallback
}

export function HistoryPage() {
  // Pagination in the URL survives reloads and works with the Back button.
  const [searchParams, setSearchParams] = useSearchParams()
  const page = readPositiveInt(searchParams.get('page'), 1)
  const pageSize = readPositiveInt(searchParams.get('pageSize'), DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE)
  const navigate = useNavigate()

  const { data, error, isPending, isFetching, refetch } = useQuery(gameQueries.history(page, pageSize))
  const { data: profile } = useQuery(profileQueries.detail())

  return (
    <Flex vertical gap={20}>
      <Flex wrap justify="space-between" align="center" gap={12}>
        <PageTitle level={2} style={{ margin: 0 }}>
          Games history
        </PageTitle>
        <NewGameButton>New game</NewGameButton>
      </Flex>

      {profile && profile.stats.gamesPlayed > 0 && (
        <Card size="small">
          <StatsSummary stats={profile.stats} showWinRate />
        </Card>
      )}

      {error && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(error)}
          action={<Button size="small" onClick={() => refetch()}>Retry</Button>}
        />
      )}

      <Card styles={{ body: { padding: 0 } }} style={{ overflow: 'hidden' }}>
        <Table<GameHistoryItem>
          rowKey="id"
          columns={columns}
          dataSource={data?.items}
          loading={isPending || isFetching}
          onRow={(game) => ({
            onClick: () => navigate(routes.historyGame(game.id)),
            style: { cursor: 'pointer' },
          })}
          pagination={{
            current: page,
            pageSize,
            total: data?.totalCount ?? 0,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50],
            hideOnSinglePage: true,
            style: { paddingInline: 16 },
            onChange: (nextPage, nextPageSize) =>
              setSearchParams({ page: String(nextPageSize === pageSize ? nextPage : 1), pageSize: String(nextPageSize) }),
          }}
          locale={{
            emptyText: (
              <Empty description="No finished games yet" style={{ padding: '24px 0' }}>
                <NewGameButton>Play your first game</NewGameButton>
              </Empty>
            ),
          }}
        />
      </Card>
    </Flex>
  )
}
