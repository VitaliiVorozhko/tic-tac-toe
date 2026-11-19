import type { ReactNode } from 'react'
import { RobotOutlined, TeamOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import {
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Flex,
  Progress,
  Result,
  Row,
  Skeleton,
  Typography,
  theme,
} from 'antd'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { getWinRate, profileQueries, StatsSummary, type ProfileStats } from '@/entities/user'
import { EditDisplayNameForm } from '@/features/edit-profile'
import { getErrorMessage } from '@/shared/api'
import { routes } from '@/shared/config'
import { formatDate } from '@/shared/i18n'
import { useAppTheme } from '@/shared/theme'
import { PageTitle } from '@/shared/ui'

export function ProfilePage() {
  const { t } = useTranslation()
  const { token } = theme.useToken()
  const { displayFont } = useAppTheme()
  const { data: profile, error, isPending, refetch } = useQuery(profileQueries.detail())

  if (isPending) return <Skeleton active paragraph={{ rows: 6 }} />

  if (error) {
    return (
      <Result
        status="error"
        title={t('profile.loadFailed')}
        subTitle={getErrorMessage(error)}
        extra={<Button onClick={() => refetch()}>{t('common.tryAgain')}</Button>}
      />
    )
  }

  return (
    <Flex vertical gap={20}>
      <PageTitle level={2} style={{ margin: 0 }}>
        {t('profile.title')}
      </PageTitle>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={10}>
          <Card style={{ height: '100%' }}>
            <Flex align="center" gap={16} style={{ marginBottom: 20 }}>
              <Avatar
                size={64}
                style={{
                  flexShrink: 0,
                  fontFamily: displayFont,
                  fontSize: 28,
                  background: token.colorPrimaryBg,
                  color: token.colorPrimary,
                }}
              >
                {profile.displayName.charAt(0).toUpperCase()}
              </Avatar>
              <div style={{ minWidth: 0 }}>
                <Typography.Title level={4} ellipsis={{ tooltip: profile.displayName }} style={{ margin: 0 }}>
                  {profile.displayName}
                </Typography.Title>
                <Typography.Text type="secondary">@{profile.username}</Typography.Text>
              </div>
            </Flex>
            <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label={t('profile.memberSince')}>{formatDate(profile.createdAt)}</Descriptions.Item>
            </Descriptions>
            <EditDisplayNameForm displayName={profile.displayName} />
          </Card>
        </Col>

        <Col xs={24} lg={14}>
          <Card
            title={t('profile.statistics')}
            extra={<Link to={routes.history}>{t('profile.viewHistory')}</Link>}
            style={{ height: '100%' }}
          >
            <Flex wrap align="center" gap="24px 40px">
              <Progress
                type="circle"
                percent={getWinRate(profile.stats)}
                size={128}
                strokeColor={token.colorPrimary}
                format={(percent) => (
                  <Flex vertical align="center">
                    <span style={{ fontSize: 26, fontWeight: 700 }}>{percent}%</span>
                    <span style={{ fontSize: 13, color: token.colorTextSecondary }}>{t('stats.winRateShort')}</span>
                  </Flex>
                )}
              />
              <div style={{ flex: '1 1 220px' }}>
                <StatsSummary stats={profile.stats} />
              </div>
            </Flex>
            <Divider titlePlacement="start" plain>
              {t('profile.byMode')}
            </Divider>
            <Row gutter={[24, 20]}>
              <Col xs={24} sm={12}>
                <ModeStats icon={<TeamOutlined />} title={t('game.modes.Hotseat')} stats={profile.statsByMode.hotseat} />
              </Col>
              <Col xs={24} sm={12}>
                <ModeStats icon={<RobotOutlined />} title={t('game.modes.VsBot')} stats={profile.statsByMode.vsBot} />
              </Col>
            </Row>
            <Typography.Paragraph type="secondary" style={{ marginTop: 20, marginBottom: 0 }}>
              {t('profile.sideNote')}
            </Typography.Paragraph>
          </Card>
        </Col>
      </Row>
    </Flex>
  )
}

function ModeStats({ icon, title, stats }: { icon: ReactNode; title: string; stats: ProfileStats }) {
  const { t } = useTranslation()
  return (
    <Flex vertical gap={8}>
      <Typography.Text strong>
        {icon} {title}
        {stats.gamesPlayed > 0 && (
          <Typography.Text type="secondary" style={{ fontWeight: 'normal' }}>
            {' '}
            · {t('stats.modeWinRate', { rate: getWinRate(stats) })}
          </Typography.Text>
        )}
      </Typography.Text>
      <StatsSummary stats={stats} size="small" />
    </Flex>
  )
}
