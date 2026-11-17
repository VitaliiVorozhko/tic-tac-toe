import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Empty, Table, Typography, type TableColumnsType } from 'antd'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { GameResultTag, gameQueries, type GameHistoryItem } from '@/entities/game'
import { NewGameButton } from '@/features/create-game'
import { getErrorMessage } from '@/shared/api'
import { routes } from '@/shared/config'
import { formatDateTime } from '@/shared/lib'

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

  return (
    <>
      <Typography.Title level={2}>Games history</Typography.Title>

      {error && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(error)}
          action={<Button size="small" onClick={() => refetch()}>Retry</Button>}
          style={{ marginBottom: 16 }}
        />
      )}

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
          onChange: (nextPage, nextPageSize) =>
            setSearchParams({ page: String(nextPageSize === pageSize ? nextPage : 1), pageSize: String(nextPageSize) }),
        }}
        locale={{
          emptyText: (
            <Empty description="No finished games yet">
              <NewGameButton>Play your first game</NewGameButton>
            </Empty>
          ),
        }}
      />
    </>
  )
}
