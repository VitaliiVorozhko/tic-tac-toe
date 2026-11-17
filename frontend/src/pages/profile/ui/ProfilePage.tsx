import { useQuery } from '@tanstack/react-query'
import { Button, Card, Descriptions, Flex, Result, Skeleton, Statistic, Typography } from 'antd'
import { Link } from 'react-router'
import { profileQueries, type ProfileStats } from '@/entities/user'
import { EditDisplayNameForm } from '@/features/edit-profile'
import { getErrorMessage } from '@/shared/api'
import { routes } from '@/shared/config'
import { formatDate } from '@/shared/lib'

export function ProfilePage() {
  const { data: profile, error, isPending, refetch } = useQuery(profileQueries.detail())

  if (isPending) return <Skeleton active paragraph={{ rows: 6 }} />

  if (error) {
    return (
      <Result
        status="error"
        title="Could not load the profile"
        subTitle={getErrorMessage(error)}
        extra={<Button onClick={() => refetch()}>Try again</Button>}
      />
    )
  }

  return (
    <Flex vertical gap={24}>
      <Typography.Title level={2} style={{ margin: 0 }}>
        Profile
      </Typography.Title>

      <Card title="Account">
        <Descriptions column={1} style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Username">{profile.username}</Descriptions.Item>
          <Descriptions.Item label="Member since">{formatDate(profile.createdAt)}</Descriptions.Item>
        </Descriptions>
        <EditDisplayNameForm displayName={profile.displayName} />
      </Card>

      <Card title="Statistics" extra={<Link to={routes.history}>View history</Link>}>
        <StatsView stats={profile.stats} />
        <Typography.Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0 }}>
          Results are counted for your side (X) in finished games.
        </Typography.Paragraph>
      </Card>
    </Flex>
  )
}

function StatsView({ stats }: { stats: ProfileStats }) {
  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0

  return (
    <Flex wrap gap={32}>
      <Statistic title="Games played" value={stats.gamesPlayed} />
      <Statistic title="Wins" value={stats.wins} styles={{ content: { color: '#3f8600' } }} />
      <Statistic title="Losses" value={stats.losses} styles={{ content: { color: '#cf1322' } }} />
      <Statistic title="Draws" value={stats.draws} />
      <Statistic title="Win rate" value={winRate} suffix="%" />
    </Flex>
  )
}
