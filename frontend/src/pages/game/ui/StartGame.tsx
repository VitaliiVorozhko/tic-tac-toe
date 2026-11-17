import { Card, Typography } from 'antd'
import { NewGameButton } from '@/features/create-game'

export function StartGame() {
  return (
    <Card style={{ maxWidth: 520, margin: '40px auto', textAlign: 'center' }}>
      <Typography.Title level={2} style={{ marginTop: 0 }}>
        Two players, one screen
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        You play <Typography.Text strong>X</Typography.Text> and move first. The second player sits next to you and
        plays <Typography.Text strong>O</Typography.Text>. Get three in a row to win.
      </Typography.Paragraph>
      <NewGameButton size="large">Start a new game</NewGameButton>
    </Card>
  )
}
